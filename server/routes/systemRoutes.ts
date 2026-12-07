import { createHash } from 'node:crypto';
import { Router, Request, Response } from 'express';
import { store } from '../store';
import { sanitizeUser } from '../security';
import { isUserSuperAdmin } from '../../src/utils/permissions';
import {
  AuthenticatedRequest,
  requireProjectRead,
  requireSuperAdmin,
} from '../middleware/authMiddleware';

const router = Router();

function emptySummary() {
  return {
    totalEvents: 0,
    totalAttendees: 0,
    confirmedAttendees: 0,
    totalBudget: 0,
    totalLodgingCapacity: 0,
    assignedGuestsCount: 0,
    vehiclesCount: 0,
    totalVehicleCapacity: 0,
    assignedPassengersCount: 0,
    vehiclesCost: 0,
    venuesCount: 0,
    vendorsCount: 0,
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    totalDocuments: 0,
    sentDocuments: 0,
    pendingDocuments: 0,
    totalBudgetIncome: 0,
    totalBudgetExpense: 0,
    currentBudgetBalance: 0,
    totalBudgetEntries: 0,
  };
}

function computeDashboardSummary(projectId?: string) {
  if (!projectId) return emptySummary();
  const dataset = store.getDataset(projectId);
  const totalEvents = dataset.events.length;
  const totalAttendees = dataset.attendees.length;
  const confirmedAttendees = dataset.attendees.filter(
    (a) => a.status === '참여확정' || a.status === '현지합류'
  ).length;
  const totalBudget =
    dataset.vendors.reduce((sum, v) => sum + v.contractAmount, 0) +
    dataset.venues.reduce((sum, v) => sum + v.rentalFee, 0);
  const totalLodgingCapacity = dataset.accommodations.reduce((sum, a) => sum + a.capacity, 0);
  const assignedGuestsCount = dataset.accommodations.reduce((sum, a) => sum + a.assignedAttendeeIds.length, 0);

  const vehiclesCount = dataset.vehicles.length;
  const totalVehicleCapacity = dataset.vehicles.reduce((sum, v) => sum + v.capacity, 0);
  const assignedPassengersCount = dataset.vehicles.reduce(
    (sum, v) => sum + (v.assignedAttendeeIds?.length || 0),
    0
  );
  const vehiclesCost = dataset.vehicles.reduce((sum, v) => sum + (v.cost || 0), 0);

  const totalTasks = dataset.tasks.length;
  const pendingTasks = dataset.tasks.filter((t) => t.status !== '완료').length;
  const completedTasks = dataset.tasks.filter((t) => t.status === '완료').length;

  const totalDocuments = dataset.documents.length;
  const sentDocuments = dataset.documents.filter(
    (d) => d.status === '발송완료' || d.status === '회신완료'
  ).length;
  const pendingDocuments = dataset.documents.filter(
    (d) => d.status === '초안' || d.status === '결재완료'
  ).length;

  const totalBudgetIncome = dataset.budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
  const totalBudgetExpense = dataset.budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
  const currentBudgetBalance = totalBudgetIncome - totalBudgetExpense;
  const totalBudgetEntries = dataset.budget.length;

  return {
    totalEvents,
    totalAttendees,
    confirmedAttendees,
    totalBudget,
    totalLodgingCapacity,
    assignedGuestsCount,
    vehiclesCount,
    totalVehicleCapacity,
    assignedPassengersCount,
    vehiclesCost,
    venuesCount: dataset.venues.length,
    vendorsCount: dataset.vendors.length,
    totalTasks,
    pendingTasks,
    completedTasks,
    totalDocuments,
    sentDocuments,
    pendingDocuments,
    totalBudgetIncome,
    totalBudgetExpense,
    currentBudgetBalance,
    totalBudgetEntries,
  };
}

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Single Bootstrap & Conditional Delta Sync endpoint scoped strictly by authenticated caller
router.get('/bootstrap', (req: AuthenticatedRequest, res: Response) => {
  const mode = req.query.mode === 'mobile' ? 'mobile' : 'desktop';

  if (!req.user) {
    const emptyPayload = {
      mode,
      activeProjectId: '',
      projects: [],
      ...(mode === 'desktop' ? { allProjectsCalendar: [] } : {}),
      projectMemberships: [],
      events: [],
      summary: emptySummary(),
      currentUser: null,
      users: [],
      tasks: [],
      attendees: [],
      accommodations: [],
      vehicles: [],
      venues: [],
      vendors: [],
      ...(mode === 'desktop' ? { documents: [], budget: [] } : {}),
    };
    return res.json(emptyPayload);
  }

  const visibleProjects = store.getVisibleProjectsForUser(req.user);
  const requestedPid = req.projectId || store.activeProjectId;
  const currentProjectId = visibleProjects.some((p) => p.id === requestedPid)
    ? requestedPid
    : visibleProjects[0]?.id || '';

  const activeDataset = currentProjectId ? store.getDataset(currentProjectId) : null;
  const visibleMemberships = store.getMembershipsForVisibleProjects(req.user);

  const projectsWithStats = visibleProjects.map((project) => {
    const ds = store.getDataset(project.id);
    const totalEvents = ds.events.length;
    const totalAttendees = ds.attendees.length;
    const confirmedAttendees = ds.attendees.filter(
      (a) => a.status === '참여확정' || a.status === '현지합류'
    ).length;
    const totalTasks = ds.tasks.length;
    const completedTasks = ds.tasks.filter((t) => t.status === '완료').length;
    const totalBudgetIncome = ds.budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
    const totalBudgetExpense = ds.budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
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
        currentBudgetBalance: totalBudgetIncome - totalBudgetExpense,
      },
    };
  });

  const allProjectsCalendar =
    mode === 'mobile'
      ? undefined
      : projectsWithStats.map((proj) => ({
          project: proj,
          events: store.getDataset(proj.id).events,
        }));

  const callerIsSuper = isUserSuperAdmin(req.user);
  const visibleUserIds = callerIsSuper
    ? null
    : new Set([req.user.id, ...visibleMemberships.map((m) => m.userId)]);

  const usersWithMeta = store.users
    .filter((u) => !visibleUserIds || visibleUserIds.has(u.id))
    .map((user) => {
      const attendee =
        activeDataset && user.attendeeId
          ? activeDataset.attendees.find((a) => a.id === user.attendeeId) || null
          : null;
      const assignedEventsCount = activeDataset
        ? activeDataset.events.filter((e) => e.assignedStaff && e.assignedStaff.includes(user.name)).length
        : 0;
      const assignedTasksCount = activeDataset
        ? activeDataset.tasks.filter(
            (t) => t.assignee && (t.assignee === user.name || t.assignee.includes(user.name))
          ).length
        : 0;

      return {
        ...sanitizeUser(user),
        attendee,
        assignedEventsCount,
        assignedTasksCount,
      };
    });

  const payload = {
    mode,
    activeProjectId: currentProjectId,
    projects: projectsWithStats,
    ...(allProjectsCalendar ? { allProjectsCalendar } : {}),
    projectMemberships: visibleMemberships,
    events: activeDataset ? activeDataset.events : [],
    summary: computeDashboardSummary(currentProjectId),
    currentUser: sanitizeUser(req.user),
    users: usersWithMeta,
    tasks: activeDataset ? activeDataset.tasks : [],
    attendees: activeDataset ? activeDataset.attendees : [],
    accommodations: activeDataset ? activeDataset.accommodations : [],
    vehicles: activeDataset ? activeDataset.vehicles : [],
    venues: activeDataset ? activeDataset.venues : [],
    vendors: activeDataset ? activeDataset.vendors : [],
    ...(mode === 'desktop'
      ? {
          documents: activeDataset ? activeDataset.documents : [],
          budget: activeDataset ? activeDataset.budget : [],
        }
      : {}),
  };

  const jsonBody = JSON.stringify(payload);
  const etag = `"${createHash('sha1').update(jsonBody).digest('base64url')}"`;

  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', 'private, no-cache');

  const clientTag = req.headers['if-none-match'];
  if (typeof clientTag === 'string' && clientTag.replace(/^W\//, '') === etag) {
    return res.status(304).end();
  }

  res.type('application/json').send(jsonBody);
});

// Overview / Dashboard summary
router.get('/summary', requireProjectRead, (req: AuthenticatedRequest, res: Response) => {
  const currentProjectId = req.projectId || store.activeProjectId;
  res.json(computeDashboardSummary(currentProjectId));
});

// Reset database to initial seed (Super Admin only)
router.post('/reset-data', requireSuperAdmin, (_req: Request, res: Response) => {
  store.resetAll();
  res.json({ success: true, message: '기본 행사 데이터로 초기화되었습니다.' });
});

export default router;
