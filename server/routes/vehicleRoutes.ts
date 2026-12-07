import { Router, Request, Response } from 'express';
import { store } from '../store';
import { Vehicle } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';

const router = Router();

// GET all vehicles
router.get('/vehicles', requireProjectRead, (_req: Request, res: Response) => {
  res.json(store.vehicles);
});

// POST create vehicle
router.post('/vehicles', requirePermission('canManageVehicles'), (req: Request, res: Response) => {
  const body = req.body;
  const newVehicle: Vehicle = {
    id: 'veh-' + Date.now(),
    name: body.name || '신규 차량',
    model: body.model || '승합/버스',
    licensePlate: body.licensePlate || '',
    capacity: Number(body.capacity) || 4,
    type: body.type || '팀 전용밴(11~15인승)',
    driverName: body.driverName || '',
    driverContact: body.driverContact || '',
    rentalCompany: body.rentalCompany || '',
    departureLocation: body.departureLocation || '',
    destination: body.destination || '',
    operationDate: body.operationDate || '',
    departureTime: body.departureTime || '',
    returnTime: body.returnTime || '',
    assignedAttendeeIds: Array.isArray(body.assignedAttendeeIds) ? body.assignedAttendeeIds : [],
    cost: Number(body.cost) || 0,
    status: body.status || '대기중',
    notes: body.notes || '',
  };
  store.vehicles.push(newVehicle);
  res.status(201).json(newVehicle);
});

// PUT update vehicle
router.put('/vehicles/:id', requirePermission('canManageVehicles'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.vehicles.findIndex((v) => v.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '차량 정보를 찾을 수 없습니다.' });
  }

  const updated: Vehicle = {
    ...store.vehicles[idx],
    ...req.body,
    id,
    capacity: req.body.capacity !== undefined ? Number(req.body.capacity) : store.vehicles[idx].capacity,
    cost: req.body.cost !== undefined ? Number(req.body.cost) : store.vehicles[idx].cost,
    assignedAttendeeIds: Array.isArray(req.body.assignedAttendeeIds)
      ? req.body.assignedAttendeeIds
      : store.vehicles[idx].assignedAttendeeIds,
  };

  store.vehicles[idx] = updated;
  res.json(updated);
});

// DELETE vehicle
router.delete('/vehicles/:id', requirePermission('canManageVehicles'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.vehicles = store.vehicles.filter((v) => v.id !== id);
  res.json({ success: true, id });
});

// POST assign passenger to vehicle
router.post('/vehicles/:id/assign-passenger', requirePermission('canManageVehicles'), (req: Request, res: Response) => {
  const { id } = req.params;
  const { attendeeId } = req.body;
  const vehicle = store.vehicles.find((v) => v.id === id);
  if (!vehicle) {
    return res.status(404).json({ error: '차량 정보를 찾을 수 없습니다.' });
  }
  if (!vehicle.assignedAttendeeIds) {
    vehicle.assignedAttendeeIds = [];
  }
  if (attendeeId && !vehicle.assignedAttendeeIds.includes(attendeeId)) {
    vehicle.assignedAttendeeIds.push(attendeeId);
  }
  res.json(vehicle);
});

// POST remove passenger from vehicle
router.post('/vehicles/:id/remove-passenger', requirePermission('canManageVehicles'), (req: Request, res: Response) => {
  const { id } = req.params;
  const { attendeeId } = req.body;
  const vehicle = store.vehicles.find((v) => v.id === id);
  if (!vehicle) {
    return res.status(404).json({ error: '차량 정보를 찾을 수 없습니다.' });
  }
  if (vehicle.assignedAttendeeIds && attendeeId) {
    vehicle.assignedAttendeeIds = vehicle.assignedAttendeeIds.filter((attId) => attId !== attendeeId);
  }
  res.json(vehicle);
});

export default router;
