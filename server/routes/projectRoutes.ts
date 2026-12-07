import { Router, Response } from 'express';
import { store } from '../store';
import { ProjectRole, VisionTripProject } from '../../src/types';
import { isUserSuperAdmin, resolveEffectiveProjectAccess } from '../../src/utils/permissions';
import { sanitizeUser } from '../security';
import {
  AuthenticatedRequest,
  requirePermission,
  requireAuth,
  requireProjectRead,
  requireSuperAdmin,
} from '../middleware/authMiddleware';

const router = Router();

// GET visible projects with summary stats
router.get('/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const visibleProjects = store.getVisibleProjectsForUser(req.user);
  const candidateId = req.projectId || store.activeProjectId;
  const currentProjectId = visibleProjects.some((p) => p.id === candidateId)
    ? candidateId
    : visibleProjects[0]?.id || '';

  const projectsWithStats = visibleProjects.map((project) => {
    const dataset = store.getDataset(project.id);
    const totalEvents = dataset.events.length;
    const totalAttendees = dataset.attendees.length;
    const confirmedAttendees = dataset.attendees.filter(
      (a) => a.status === '참여확정' || a.status === '현지합류'
    ).length;
    const totalTasks = dataset.tasks.length;
    const completedTasks = dataset.tasks.filter((t) => t.status === '완료').length;
    const totalBudgetIncome = dataset.budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
    const totalBudgetExpense = dataset.budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
    const currentBudgetBalance = totalBudgetIncome - totalBudgetExpense;

    return {
      ...project,
      isActive: project.id === currentProjectId,
      stats: {
        totalEvents,
        totalAttendees,
        confirmedAttendees,
        totalTasks,
        completedTasks,
        totalBudgetIncome,
        totalBudgetExpense,
        currentBudgetBalance,
      },
    };
  });

  res.json({
    activeProjectId: currentProjectId,
    projects: projectsWithStats,
  });
});

// GET aggregated calendar view across visible projects
router.get('/projects/calendar', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const visibleProjects = store.getVisibleProjectsForUser(req.user);
  const candidateId = req.projectId || store.activeProjectId;
  const currentProjectId = visibleProjects.some((p) => p.id === candidateId)
    ? candidateId
    : visibleProjects[0]?.id || '';

  const calendarEntries = visibleProjects.map((project) => {
    const dataset = store.getDataset(project.id);
    const totalEvents = dataset.events.length;
    const totalAttendees = dataset.attendees.length;
    const confirmedAttendees = dataset.attendees.filter(
      (a) => a.status === '참여확정' || a.status === '현지합류'
    ).length;
    const totalTasks = dataset.tasks.length;
    const completedTasks = dataset.tasks.filter((t) => t.status === '완료').length;
    const totalBudgetIncome = dataset.budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
    const totalBudgetExpense = dataset.budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
    const currentBudgetBalance = totalBudgetIncome - totalBudgetExpense;

    return {
      project: {
        ...project,
        isActive: project.id === currentProjectId,
        stats: {
          totalEvents,
          totalAttendees,
          confirmedAttendees,
          totalTasks,
          completedTasks,
          totalBudgetIncome,
          totalBudgetExpense,
          currentBudgetBalance,
        },
      },
      events: dataset.events,
    };
  });

  res.json({
    activeProjectId: currentProjectId,
    projects: calendarEntries,
  });
});

// GET active project (membership verified)
router.get('/projects/active', requireProjectRead, (req: AuthenticatedRequest, res: Response) => {
  const currentProjectId = req.projectId || store.activeProjectId;
  const active = store.getActiveProject(currentProjectId);
  res.json({
    activeProjectId: active.id,
    project: active,
  });
});

// POST join project via 6-character invite code (derives userId strictly from authenticated req.user)
router.post('/projects/join', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { inviteCode } = req.body || {};
  if (!inviteCode || typeof inviteCode !== 'string') {
    return res.status(400).json({ error: '6자리 참여 초대 코드를 입력해 주세요.' });
  }

  try {
    const result = store.joinProjectByInviteCode(req.user!.id, inviteCode);
    res.status(result.alreadyJoined ? 200 : 201).json({
      success: true,
      alreadyJoined: result.alreadyJoined,
      message: result.alreadyJoined
        ? `'${result.project.name}' 프로젝트에 이미 참여 중입니다.`
        : `'${result.project.name}' 프로젝트에 참여 멤버로 합류했습니다.`,
      project: result.project,
      membership: result.membership,
      activeProjectId: result.project.id,
      user: sanitizeUser(req.user!),
    });
  } catch (err: any) {
    const status = String(err?.message || '').includes('유효하지 않은') ? 404 : 400;
    res.status(status).json({ error: err?.message || '프로젝트 합류에 실패했습니다.' });
  }
});

// POST create new project (requires canManageProjects)
router.post('/projects', requirePermission('canManageProjects'), (req: AuthenticatedRequest, res: Response) => {
  const { projectData, copyFromActive, activateNow } = req.body;
  if (!projectData?.name) {
    return res.status(400).json({ error: '프로젝트 명칭은 필수 입력값입니다.' });
  }

  const created = store.addProject(
    projectData as Partial<VisionTripProject>,
    Boolean(copyFromActive),
    req.user?.id
  );
  if (activateNow) {
    store.setActiveProject(created.id);
  }

  res.status(201).json({
    success: true,
    message: `새로운 비전트립 프로젝트가 등록되었습니다. (참여 코드: ${created.inviteCode})`,
    project: created,
    activeProjectId: activateNow ? created.id : (req.projectId || store.activeProjectId),
  });
});

// POST activate project (membership verified)
router.post('/projects/:id/activate', requireProjectRead, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const target = store.projects.find((p) => p.id === id);
  if (!target) {
    return res.status(404).json({ error: '프로젝트를 찾을 수 없습니다.' });
  }
  store.getDataset(id);
  res.json({
    success: true,
    message: `'${target.name}' 프로젝트가 활성화되었습니다.`,
    activeProjectId: target.id,
    project: target,
  });
});

// GET memberships of a specific project (joined with sanitized user info)
router.get('/projects/:id/memberships', requireProjectRead, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const memberships = store.projectMemberships
    .filter((m) => m.projectId === id)
    .map((m) => {
      const user = store.users.find((u) => u.id === m.userId);
      return {
        ...m,
        user: user ? sanitizeUser(user) : null,
      };
    });
  res.json({ projectId: id, memberships });
});

// PUT update a project membership (role promotion/demotion = SUPER_ADMIN only; duty update = SUPER_ADMIN or PROJECT_ADMIN of that project)
router.put('/projects/:id/memberships/:userId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id, userId } = req.params;
  const { projectRole, duty }: { projectRole?: ProjectRole; duty?: string } = req.body || {};

  const targetProject = store.projects.find((p) => p.id === id);
  if (!targetProject) {
    return res.status(404).json({ error: '프로젝트를 찾을 수 없습니다.' });
  }

  const callerIsSuper = isUserSuperAdmin(req.user);
  const access = resolveEffectiveProjectAccess(req.user, id, store.projectMemberships);
  const callerIsProjectAdmin = access.effectiveRole === 'PROJECT_ADMIN';

  if (!callerIsSuper && !callerIsProjectAdmin) {
    return res.status(403).json({
      error: '프로젝트 관리자 또는 최고 관리자만 팀원 정보를 수정할 수 있습니다.',
      code: 'FORBIDDEN',
    });
  }

  const targetUser = store.users.find((u) => u.id === userId);
  if (targetUser && isUserSuperAdmin(targetUser)) {
    if (projectRole !== undefined) {
      return res.status(403).json({
        error: '최고 관리자의 권한은 변경하거나 강등할 수 없습니다.',
        code: 'FORBIDDEN',
      });
    }
    if (!callerIsSuper) {
      return res.status(403).json({
        error: '최고 관리자의 직책/권한은 최고 관리자 본인만 수정할 수 있습니다.',
        code: 'FORBIDDEN',
      });
    }
  }

  if (projectRole !== undefined && !callerIsSuper) {
    return res.status(403).json({
      error: '프로젝트 관리자 승격 및 참여 멤버 강등은 최고 관리자(SUPER_ADMIN)만 수행할 수 있습니다.',
      code: 'FORBIDDEN',
    });
  }

  try {
    const updated = store.updateProjectMembership(id, userId, {
      ...(projectRole !== undefined ? { projectRole } : {}),
      ...(duty !== undefined ? { duty } : {}),
    });
    res.json({
      success: true,
      message: '프로젝트 멤버 정보가 업데이트되었습니다.',
      membership: updated,
    });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || '멤버십 수정에 실패했습니다.' });
  }
});

// DELETE remove member from project (SUPER_ADMIN only)
router.delete('/projects/:id/memberships/:userId', requireSuperAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { id, userId } = req.params;
  try {
    store.removeProjectMembership(id, userId);
    res.json({ success: true, projectId: id, userId });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || '멤버 제외에 실패했습니다.' });
  }
});

// PUT update project (requires canManageProjects)
router.put('/projects/:id', requirePermission('canManageProjects'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const updated = store.updateProject(id, req.body);
    res.json({
      success: true,
      message: '프로젝트 정보가 수정되었습니다.',
      project: updated,
    });
  } catch (err: any) {
    res.status(404).json({ error: err.message || '프로젝트를 찾을 수 없습니다.' });
  }
});

// DELETE project (requires canManageProjects)
router.delete('/projects/:id', requirePermission('canManageProjects'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const result = store.deleteProject(id);
    res.json({
      success: true,
      message: '프로젝트가 삭제되었습니다.',
      newActiveId: result.newActiveId,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || '프로젝트 삭제에 실패했습니다.' });
  }
});

// POST duplicate project (requires canManageProjects)
router.post('/projects/:id/duplicate', requirePermission('canManageProjects'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { customName } = req.body;
  try {
    const duplicated = store.duplicateProject(id, customName);
    res.status(201).json({
      success: true,
      message: `'${duplicated.name}' 프로젝트가 복제되었습니다.`,
      project: duplicated,
    });
  } catch (err: any) {
    res.status(404).json({ error: err.message || '프로젝트 복제 실패' });
  }
});

export default router;
