import { Router, Request, Response } from 'express';
import { store } from '../store';

const router = Router();

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Overview / Dashboard summary
router.get('/summary', (_req: Request, res: Response) => {
  const totalEvents = store.events.length;
  const totalAttendees = store.attendees.length;
  const confirmedAttendees = store.attendees.filter(
    (a) => a.status === '참여확정' || a.status === '현지합류'
  ).length;
  const totalBudget =
    store.vendors.reduce((sum, v) => sum + v.contractAmount, 0) +
    store.venues.reduce((sum, v) => sum + v.rentalFee, 0);
  const totalLodgingCapacity = store.accommodations.reduce((sum, a) => sum + a.capacity, 0);
  const assignedGuestsCount = store.accommodations.reduce((sum, a) => sum + a.assignedAttendeeIds.length, 0);

  const vehiclesCount = store.vehicles.length;
  const totalVehicleCapacity = store.vehicles.reduce((sum, v) => sum + v.capacity, 0);
  const assignedPassengersCount = store.vehicles.reduce(
    (sum, v) => sum + (v.assignedAttendeeIds?.length || 0),
    0
  );
  const vehiclesCost = store.vehicles.reduce((sum, v) => sum + (v.cost || 0), 0);

  const totalTasks = store.tasks.length;
  const pendingTasks = store.tasks.filter((t) => t.status !== '완료').length;
  const completedTasks = store.tasks.filter((t) => t.status === '완료').length;

  const totalDocuments = store.documents.length;
  const sentDocuments = store.documents.filter(
    (d) => d.status === '발송완료' || d.status === '회신완료'
  ).length;
  const pendingDocuments = store.documents.filter(
    (d) => d.status === '초안' || d.status === '결재완료'
  ).length;

  // Budget summary
  const totalBudgetIncome = store.budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0);
  const totalBudgetExpense = store.budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0);
  const currentBudgetBalance = totalBudgetIncome - totalBudgetExpense;
  const totalBudgetEntries = store.budget.length;

  res.json({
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
    venuesCount: store.venues.length,
    vendorsCount: store.vendors.length,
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
  });
});

import { requireSuperAdmin } from '../middleware/authMiddleware';

// Reset database to initial seed (Super Admin only)
router.post('/reset-data', requireSuperAdmin, (_req: Request, res: Response) => {
  store.resetAll();
  res.json({ success: true, message: '기본 행사 데이터로 초기화되었습니다.' });
});

export default router;
