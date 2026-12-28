import { Router, Request, Response } from 'express';
import { store } from '../store';
import { Venue, Vendor } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';
import { pickAllowedFields } from '../validation';

const router = Router();

// --- VENUES (장소 관리) ---
router.get('/venues', requireProjectRead, (_req: Request, res: Response) => {
  res.json(store.venues);
});

router.post('/venues', requirePermission('canManageVenues'), (req: Request, res: Response) => {
  const body = req.body;
  const newVenue: Venue = {
    id: 'ven-' + Date.now(),
    name: body.name || '신규 선교지/사역지',
    facilityType: body.facilityType || '현지협력교회',
    capacity: Number(body.capacity) || 50,
    address: body.address || '',
    managerName: body.managerName || '',
    managerContact: body.managerContact || '',
    equipment: Array.isArray(body.equipment) ? body.equipment : body.equipment ? [body.equipment] : [],
    rentalFee: Number(body.rentalFee) || 0,
    status: body.status || '사역확정',
    notes: body.notes || '',
  };
  store.venues.push(newVenue);
  res.status(201).json(newVenue);
});

router.put('/venues/:id', requirePermission('canManageVenues'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.venues.findIndex((v) => v.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '선교지/사역지 정보를 찾을 수 없습니다.' });
  }
  const allowed = pickAllowedFields(req.body, [
    'name',
    'facilityType',
    'capacity',
    'address',
    'managerName',
    'managerContact',
    'equipment',
    'rentalFee',
    'status',
    'notes',
  ]);
  store.venues[idx] = {
    ...store.venues[idx],
    ...allowed,
    ...(allowed.capacity !== undefined ? { capacity: Math.max(0, Number(allowed.capacity) || 0) } : {}),
    ...(allowed.rentalFee !== undefined ? { rentalFee: Math.max(0, Number(allowed.rentalFee) || 0) } : {}),
    id,
  };
  res.json(store.venues[idx]);
});

router.delete('/venues/:id', requirePermission('canManageVenues'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.venues = store.venues.filter((v) => v.id !== id);
  res.json({ success: true, id });
});

// --- VENDORS (협력 선교사 / 현지 동역자 관리) ---
router.get('/vendors', requireProjectRead, (_req: Request, res: Response) => {
  res.json(store.vendors);
});

router.post('/vendors', requirePermission('canManageVendors'), (req: Request, res: Response) => {
  const body = req.body;
  const newVendor: Vendor = {
    id: 'vnd-' + Date.now(),
    name: body.name || '신규 협력 선교사/동역자',
    category: body.category || '파송선교사',
    contactPerson: body.contactPerson || '',
    phone: body.phone || '',
    email: body.email || '',
    contractStatus: body.contractStatus || '사역협력확정',
    contractAmount: Number(body.contractAmount) || 0,
    deliverables: body.deliverables || '',
    memo: body.memo || '',
  };
  store.vendors.push(newVendor);
  res.status(201).json(newVendor);
});

router.put('/vendors/:id', requirePermission('canManageVendors'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.vendors.findIndex((v) => v.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '거래처 정보를 찾을 수 없습니다.' });
  }
  const allowed = pickAllowedFields(req.body, [
    'name',
    'category',
    'contactPerson',
    'phone',
    'email',
    'contractStatus',
    'contractAmount',
    'deliverables',
    'memo',
  ]);
  store.vendors[idx] = {
    ...store.vendors[idx],
    ...allowed,
    ...(allowed.contractAmount !== undefined ? { contractAmount: Math.max(0, Number(allowed.contractAmount) || 0) } : {}),
    id,
  };
  res.json(store.vendors[idx]);
});

router.delete('/vendors/:id', requirePermission('canManageVendors'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.vendors = store.vendors.filter((v) => v.id !== id);
  res.json({ success: true, id });
});

export default router;
