import { Router, Request, Response } from 'express';
import { store } from '../store';
import { ScheduleEvent } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';
import { pickAllowedFields } from '../validation';

const router = Router();

// GET all events with optional filters (date, month)
router.get('/events', requireProjectRead, (req: Request, res: Response) => {
  const { date, month } = req.query;
  let filtered = [...store.events];
  if (typeof date === 'string' && date) {
    filtered = filtered.filter((e) => e.date === date);
  } else if (typeof month === 'string' && month) {
    filtered = filtered.filter((e) => e.date.startsWith(month));
  }
  // Sort by date, then custom order (if set), then startTime
  filtered.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    const orderA = typeof a.order === 'number' ? a.order : 9999;
    const orderB = typeof b.order === 'number' ? b.order : 9999;
    if (orderA !== orderB) return orderA - orderB;
    return a.startTime.localeCompare(b.startTime);
  });
  res.json(filtered);
});

// Reorder events for a specific day
router.put('/events-reorder', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const { orderedIds }: { orderedIds: string[]; date?: string } = req.body;
  if (Array.isArray(orderedIds)) {
    orderedIds.forEach((id, index) => {
      const item = store.events.find((e) => e.id === id);
      if (item) {
        item.order = index;
      }
    });
  }
  res.json({ success: true, message: '일정 순서가 저장되었습니다.' });
});

// Reset custom order for a day to chronological (time) order
router.put('/events-reset-order', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const { date }: { date: string } = req.body;
  if (date) {
    const dayEvts = store.events.filter((e) => e.date === date);
    dayEvts.sort((a, b) => a.startTime.localeCompare(b.startTime));
    dayEvts.forEach((e, idx) => {
      e.order = idx;
    });
  }
  res.json({ success: true, message: '시간순으로 재정렬되었습니다.' });
});

// Auto-complete past events
router.post('/events/auto-complete-past', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const targetDate = typeof req.body?.targetDate === 'string' ? req.body.targetDate : '2026-09-07';
  const targetTime = typeof req.body?.targetTime === 'string' ? req.body.targetTime : '23:59';

  const updatedEvents: ScheduleEvent[] = [];
  store.events.forEach((e) => {
    const isPast = e.date < targetDate || (e.date === targetDate && e.endTime <= targetTime);
    if (isPast && e.status !== '완료' && !e.isArchived) {
      e.status = '완료';
      updatedEvents.push(e);
    }
  });

  res.json({
    success: true,
    count: updatedEvents.length,
    updatedEvents,
    message: `${updatedEvents.length}건의 지난 일정을 '완료' 상태로 변경했습니다.`,
  });
});

// Archive past events
router.post('/events/archive-past', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const targetDate = typeof req.body?.targetDate === 'string' ? req.body.targetDate : '2026-09-07';
  const targetTime = typeof req.body?.targetTime === 'string' ? req.body.targetTime : '23:59';
  const onlyCompleted = req.body?.onlyCompleted !== false; // default true

  const updatedEvents: ScheduleEvent[] = [];
  const nowIso = new Date().toISOString();

  store.events.forEach((e) => {
    const isPast = e.date < targetDate || (e.date === targetDate && e.endTime <= targetTime);
    const matchesStatus = onlyCompleted ? e.status === '완료' : true;
    if (isPast && matchesStatus && !e.isArchived) {
      e.isArchived = true;
      e.archivedAt = nowIso;
      updatedEvents.push(e);
    }
  });

  res.json({
    success: true,
    count: updatedEvents.length,
    updatedEvents,
    message: `${updatedEvents.length}건의 지난 일정을 보관 처리했습니다.`,
  });
});

// Toggle archive status for an event
router.put('/events/:id/archive', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const { id } = req.params;
  const { isArchived } = req.body;
  const evt = store.events.find((e) => e.id === id);
  if (!evt) {
    return res.status(404).json({ error: '일정을 찾을 수 없습니다.' });
  }
  evt.isArchived = Boolean(isArchived);
  evt.archivedAt = evt.isArchived ? new Date().toISOString() : undefined;
  res.json(evt);
});

// Batch update events
router.put('/events-batch-update', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const { updates }: { updates: ScheduleEvent[] } = req.body;
  const EVENT_ALLOWED_KEYS = [
    'title',
    'date',
    'startTime',
    'endTime',
    'location',
    'contact',
    'memo',
    'category',
    'status',
    'order',
    'assignedStaff',
    'venueId',
    'vendorId',
    'isArchived',
    'archivedAt',
    'qtPassage',
    'prayerTopic',
  ] as const;
  if (Array.isArray(updates)) {
    updates.forEach((u) => {
      if (!u || typeof u.id !== 'string') return;
      const idx = store.events.findIndex((e) => e.id === u.id);
      if (idx !== -1) {
        const allowed = pickAllowedFields(u, EVENT_ALLOWED_KEYS);
        store.events[idx] = { ...store.events[idx], ...allowed, id: store.events[idx].id };
      }
    });
  }
  res.json({ success: true, count: updates?.length || 0 });
});

// Create new event
router.post('/events', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const body = req.body;
  const targetDate = body.date || new Date().toISOString().slice(0, 10);
  const existingForDay = store.events.filter((e) => e.date === targetDate);
  const newEvent: ScheduleEvent = {
    id: 'evt-' + Date.now(),
    title: body.title || '새 사역 일정',
    date: targetDate,
    startTime: body.startTime || '09:00',
    endTime: body.endTime || '10:00',
    location: body.location || '',
    contact: body.contact || '',
    memo: body.memo || '',
    category: body.category || '사전훈련/기도',
    status: body.status || '준비중',
    order: typeof body.order === 'number' ? body.order : existingForDay.length,
    assignedStaff: body.assignedStaff,
    venueId: body.venueId,
    vendorId: body.vendorId,
    isArchived: Boolean(body.isArchived),
    archivedAt: body.archivedAt,
    qtPassage: body.qtPassage,
    prayerTopic: body.prayerTopic,
  };
  store.events.push(newEvent);
  res.status(201).json(newEvent);
});

// Update event
router.put('/events/:id', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '일정을 찾을 수 없습니다.' });
  }
  const allowed = pickAllowedFields(req.body, [
    'title',
    'date',
    'startTime',
    'endTime',
    'location',
    'contact',
    'memo',
    'category',
    'status',
    'order',
    'assignedStaff',
    'venueId',
    'vendorId',
    'isArchived',
    'archivedAt',
    'qtPassage',
    'prayerTopic',
  ]);
  store.events[idx] = { ...store.events[idx], ...allowed, id };
  res.json(store.events[idx]);
});

// Delete event
router.delete('/events/:id', requirePermission('canManageSchedules'), (req: Request, res: Response) => {
  const { id } = req.params;
  const initialLen = store.events.length;
  store.events = store.events.filter((e) => e.id !== id);
  if (store.events.length === initialLen) {
    return res.status(404).json({ error: '일정을 찾을 수 없습니다.' });
  }
  res.json({ success: true, id });
});

export default router;
