import { createHash } from 'node:crypto';
import { Router, Request, Response } from 'express';
import { store } from '../store';
import { sanitizeUser } from '../security';
import { AuthenticatedRequest, requireSuperAdmin } from '../middleware/authMiddleware';

const router = Router();

function computeDashboardSummary(projectId?: string) {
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

// Single Bootstrap & Conditional Delta Sync endpoint (cuts 12-14 HTTP calls to 1, returns 304 when unchanged)
router.get('/bootstrap', (req: AuthenticatedRequest, res: Response) => {
  const mode = req.query.mode === 'mobile' ? 'mobile' : 'desktop';
  const currentProjectId = req.projectId || store.activeProjectId;
  const activeDataset = store.getDataset(currentProjectId);

  const projectsWithStats = store.projects.map((project) => {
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

  const usersWithMeta = store.users.map((user) => {
    const attendee = user.attendeeId
      ? activeDataset.attendees.find((a) => a.id === user.attendeeId) || null
      : null;
    const assignedEventsCount = activeDataset.events.filter(
      (e) => e.assignedStaff && e.assignedStaff.includes(user.name)
    ).length;
    const assignedTasksCount = activeDataset.tasks.filter(
      (t) => t.assignee && (t.assignee === user.name || t.assignee.includes(user.name))
    ).length;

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
    events: activeDataset.events,
    summary: computeDashboardSummary(currentProjectId),
    currentUser: req.user ? sanitizeUser(req.user) : null,
    users: usersWithMeta,
    tasks: activeDataset.tasks,
    attendees: activeDataset.attendees,
    accommodations: activeDataset.accommodations,
    vehicles: activeDataset.vehicles,
    venues: activeDataset.venues,
    vendors: activeDataset.vendors,
    ...(mode === 'desktop'
      ? {
          documents: activeDataset.documents,
          budget: activeDataset.budget,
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
router.get('/summary', (req: AuthenticatedRequest, res: Response) => {
  const currentProjectId = req.projectId || store.activeProjectId;
  res.json(computeDashboardSummary(currentProjectId));
});

// Reset database to initial seed (Super Admin only)
router.post('/reset-data', requireSuperAdmin, (_req: Request, res: Response) => {
  store.resetAll();
  res.json({ success: true, message: '기본 행사 데이터로 초기화되었습니다.' });
});

export default router;
