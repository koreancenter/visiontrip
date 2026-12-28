import { Router, Request, Response } from 'express';
import { store, computeRunningBalances } from '../store';
import { BudgetItem } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';
import { pickAllowedFields } from '../validation';

const router = Router();

// --- BUDGET (예산 관리) ---
router.get('/budget', requireProjectRead, (req: Request, res: Response) => {
  const { search, type, startDate, endDate } = req.query;
  let items = computeRunningBalances(store.budget);

  if (typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.description.toLowerCase().includes(q) ||
        (item.remarks && item.remarks.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q))
    );
  }

  if (type === 'income') {
    items = items.filter((item) => (Number(item.income) || 0) > 0);
  } else if (type === 'expense') {
    items = items.filter((item) => (Number(item.expense) || 0) > 0);
  }

  if (typeof startDate === 'string' && startDate) {
    items = items.filter((item) => item.date >= startDate);
  }
  if (typeof endDate === 'string' && endDate) {
    items = items.filter((item) => item.date <= endDate);
  }

  res.json(items);
});

router.post('/budget', requirePermission('canManageFinances'), (req: Request, res: Response) => {
  const body = req.body;
  const incomeVal = Math.max(0, Number(body.income) || 0);
  const expenseVal = Math.max(0, Number(body.expense) || 0);

  const newItem: BudgetItem = {
    id: 'bgt-' + Date.now(),
    date: body.date || new Date().toISOString().slice(0, 10),
    description: body.description || '신규 예산 내역',
    income: incomeVal,
    expense: expenseVal,
    remarks: body.remarks || '',
    category: body.category || (incomeVal > 0 ? '수입' : '지출'),
    createdAt: new Date().toISOString(),
  };

  store.budget.push(newItem);
  const calculated = computeRunningBalances(store.budget);
  const createdWithBalance = calculated.find((b) => b.id === newItem.id) || newItem;

  res.status(201).json(createdWithBalance);
});

router.put('/budget/:id', requirePermission('canManageFinances'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.budget.findIndex((b) => b.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '해당 예산 내역을 찾을 수 없습니다.' });
  }

  const current = store.budget[idx];
  const updatedIncome = req.body.income !== undefined ? Math.max(0, Number(req.body.income) || 0) : current.income;
  const updatedExpense = req.body.expense !== undefined ? Math.max(0, Number(req.body.expense) || 0) : current.expense;

  const allowed = pickAllowedFields(req.body, [
    'date',
    'description',
    'income',
    'expense',
    'remarks',
    'category',
  ]);
  store.budget[idx] = {
    ...current,
    ...allowed,
    income: updatedIncome,
    expense: updatedExpense,
    id,
  };

  const calculated = computeRunningBalances(store.budget);
  const updatedWithBalance = calculated.find((b) => b.id === id) || store.budget[idx];
  res.json(updatedWithBalance);
});

router.delete('/budget/:id', requirePermission('canManageFinances'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.budget = store.budget.filter((b) => b.id !== id);
  res.json({ success: true, id });
});

// Batch update or import multiple budget items
router.post('/budget/batch-import', requirePermission('canManageFinances'), (req: Request, res: Response) => {
  const { items, replaceAll }: { items: Partial<BudgetItem>[]; replaceAll?: boolean } = req.body;
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: '올바른 항목 목록 배열이 아닙니다.' });
  }

  const newEntries: BudgetItem[] = items.map((item, i) => ({
    id: 'bgt-' + (Date.now() + i),
    date: item.date || new Date().toISOString().slice(0, 10),
    description: item.description || '내역 없음',
    income: Math.max(0, Number(item.income) || 0),
    expense: Math.max(0, Number(item.expense) || 0),
    remarks: item.remarks || '',
    category: item.category || ((Number(item.income) || 0) > 0 ? '수입' : '지출'),
    createdAt: new Date(Date.now() + i * 10).toISOString(),
  }));

  if (replaceAll) {
    store.budget = newEntries;
  } else {
    store.budget.push(...newEntries);
  }

  const calculated = computeRunningBalances(store.budget);
  res.json({ success: true, count: newEntries.length, items: calculated });
});

export default router;
