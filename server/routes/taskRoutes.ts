import { Router, Request, Response } from 'express';
import { store } from '../store';
import { Task } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';
import { pickAllowedFields } from '../validation';

const router = Router();

// --- TASKS (할 일 관리) ---
router.get('/tasks', requireProjectRead, (_req: Request, res: Response) => {
  res.json(store.tasks);
});

router.post('/tasks', requirePermission('canManageTasks'), (req: Request, res: Response) => {
  const body = req.body;
  const newTask: Task = {
    id: 'tsk-' + Date.now(),
    title: body.title || '새 준비 과제',
    dueDate: body.dueDate || new Date().toISOString().slice(0, 10),
    dueTime: body.dueTime || '18:00',
    priority: body.priority || '보통',
    status: body.status || '대기',
    category: body.category || '영적훈련/기도',
    assignee: body.assignee || '',
    relatedEventId: body.relatedEventId || undefined,
    description: body.description || '',
    createdAt: new Date().toISOString(),
    completedAt: body.status === '완료' ? new Date().toISOString() : undefined,
  };
  store.tasks.unshift(newTask);
  res.status(201).json(newTask);
});

router.put('/tasks/:id', requirePermission('canManageTasks'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });
  }
  const current = store.tasks[idx];
  const updatedStatus = req.body.status !== undefined ? req.body.status : current.status;
  let completedAt = current.completedAt;
  if (updatedStatus === '완료' && current.status !== '완료') {
    completedAt = new Date().toISOString();
  } else if (updatedStatus !== '완료') {
    completedAt = undefined;
  }

  const allowed = pickAllowedFields(req.body, [
    'title',
    'dueDate',
    'dueTime',
    'priority',
    'status',
    'category',
    'assignee',
    'relatedEventId',
    'description',
  ]);
  store.tasks[idx] = {
    ...current,
    ...allowed,
    id,
    completedAt,
  };
  res.json(store.tasks[idx]);
});

// Only users with canManageTasks permission can toggle a task
router.put('/tasks/:id/toggle', requirePermission('canManageTasks'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '할 일을 찾을 수 없습니다.' });
  }
  const current = store.tasks[idx];
  const isNowDone = current.status !== '완료';
  store.tasks[idx] = {
    ...current,
    status: isNowDone ? '완료' : '진행중',
    completedAt: isNowDone ? new Date().toISOString() : undefined,
  };
  res.json(store.tasks[idx]);
});

router.delete('/tasks/:id', requirePermission('canManageTasks'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.tasks = store.tasks.filter((t) => t.id !== id);
  res.json({ success: true, id });
});

export default router;
