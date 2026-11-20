import { Router, Response } from 'express';
import { store } from '../store';
import { VisionTripProject } from '../../src/types';
import { AuthenticatedRequest, requirePermission, requireAuth } from '../middleware/authMiddleware';

const router = Router();

// GET all projects with summary stats
router.get('/projects', (req: AuthenticatedRequest, res: Response) => {
  const currentProjectId = req.projectId || store.activeProjectId;
  const projectsWithStats = store.projects.map((project) => {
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

// GET aggregated calendar view across ALL projects simultaneously
router.get('/projects/calendar', (req: AuthenticatedRequest, res: Response) => {
  const currentProjectId = req.projectId || store.activeProjectId;
  const calendarEntries = store.projects.map((project) => {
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

// GET active project
router.get('/projects/active', (req: AuthenticatedRequest, res: Response) => {
  const currentProjectId = req.projectId || store.activeProjectId;
  const active = store.getActiveProject(currentProjectId);
  res.json({
    activeProjectId: active.id,
    project: active,
  });
});

// POST create new project (requires canManageProjects)
router.post('/projects', requirePermission('canManageProjects'), (req: AuthenticatedRequest, res: Response) => {
  const { projectData, copyFromActive, activateNow } = req.body;
  if (!projectData?.name) {
    return res.status(400).json({ error: '프로젝트 명칭은 필수 입력값입니다.' });
  }

  const created = store.addProject(projectData as Partial<VisionTripProject>, Boolean(copyFromActive));
  if (activateNow) {
    store.setActiveProject(created.id);
  }

  res.status(201).json({
    success: true,
    message: '새로운 비전트립 프로젝트가 등록되었습니다.',
    project: created,
    activeProjectId: activateNow ? created.id : (req.projectId || store.activeProjectId),
  });
});

// POST activate project (resolves target project for caller; avoids leaking to other concurrent users via X-Project-Id)
router.post('/projects/:id/activate', requireAuth, (req: AuthenticatedRequest, res: Response) => {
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
