import { Router, Request, Response } from 'express';
import { store } from '../store';
import { Attendee, Accommodation } from '../../src/types';
import { requirePermission, requireProjectRead } from '../middleware/authMiddleware';
import { pickAllowedFields } from '../validation';

const router = Router();

// --- ATTENDEES (참석자 관리) ---
router.get('/attendees', requireProjectRead, (_req: Request, res: Response) => {
  res.json(store.attendees);
});

router.post('/attendees', requirePermission('canManageMembers'), (req: Request, res: Response) => {
  const body = req.body;
  const newAttendee: Attendee = {
    id: 'att-' + Date.now(),
    name: body.name || '팀원',
    englishName: body.englishName,
    dateOfBirth: body.dateOfBirth,
    organization: body.organization || '',
    position: body.position || '',
    role: body.role || '팀원/청년',
    phone: body.phone || '',
    email: body.email || '',
    status: body.status || '참여확정',
    accommodationId: body.accommodationId,
    roomNumber: body.roomNumber,
    vehicleId: body.vehicleId,
    dietaryReq: body.dietaryReq,
    passportNumber: body.passportNumber,
    passportExpiry: body.passportExpiry,
    visaStatus: body.visaStatus,
    emergencyContact: body.emergencyContact,
    trainingStatus: body.trainingStatus || '훈련이수',
    notes: body.notes,
  };
  store.attendees.push(newAttendee);

  // If assigned to accommodation, sync
  if (newAttendee.accommodationId) {
    const acc = store.accommodations.find((a) => a.id === newAttendee.accommodationId);
    if (acc && !acc.assignedAttendeeIds.includes(newAttendee.id)) {
      acc.assignedAttendeeIds.push(newAttendee.id);
    }
  }

  // If assigned to vehicle, sync
  if (newAttendee.vehicleId) {
    const veh = store.vehicles.find((v) => v.id === newAttendee.vehicleId);
    if (veh && !veh.assignedAttendeeIds.includes(newAttendee.id)) {
      veh.assignedAttendeeIds.push(newAttendee.id);
    }
  }

  res.status(201).json(newAttendee);
});

router.put('/attendees/:id', requirePermission('canManageMembers'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.attendees.findIndex((a) => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '참석자를 찾을 수 없습니다.' });
  }

  const prevAccId = store.attendees[idx].accommodationId;
  const prevVehId = store.attendees[idx].vehicleId;
  const allowed = pickAllowedFields(req.body, [
    'name',
    'englishName',
    'dateOfBirth',
    'organization',
    'position',
    'role',
    'phone',
    'email',
    'status',
    'accommodationId',
    'roomNumber',
    'vehicleId',
    'dietaryReq',
    'passportNumber',
    'passportExpiry',
    'visaStatus',
    'emergencyContact',
    'trainingStatus',
    'notes',
  ]);
  const updated = { ...store.attendees[idx], ...allowed, id };
  store.attendees[idx] = updated;

  // Sync accommodation change
  if (prevAccId !== updated.accommodationId) {
    if (prevAccId) {
      const oldAcc = store.accommodations.find((a) => a.id === prevAccId);
      if (oldAcc) oldAcc.assignedAttendeeIds = oldAcc.assignedAttendeeIds.filter((attId) => attId !== id);
    }
    if (updated.accommodationId) {
      const newAcc = store.accommodations.find((a) => a.id === updated.accommodationId);
      if (newAcc && !newAcc.assignedAttendeeIds.includes(id)) {
        newAcc.assignedAttendeeIds.push(id);
      }
    }
  }

  // Sync vehicle change
  if (prevVehId !== updated.vehicleId) {
    if (prevVehId) {
      const oldVeh = store.vehicles.find((v) => v.id === prevVehId);
      if (oldVeh) oldVeh.assignedAttendeeIds = oldVeh.assignedAttendeeIds.filter((attId) => attId !== id);
    }
    if (updated.vehicleId) {
      const newVeh = store.vehicles.find((v) => v.id === updated.vehicleId);
      if (newVeh && !newVeh.assignedAttendeeIds.includes(id)) {
        newVeh.assignedAttendeeIds.push(id);
      }
    }
  }

  res.json(updated);
});

router.delete('/attendees/:id', requirePermission('canManageMembers'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.attendees = store.attendees.filter((a) => a.id !== id);
  store.accommodations.forEach((acc) => {
    acc.assignedAttendeeIds = acc.assignedAttendeeIds.filter((attId) => attId !== id);
  });
  store.vehicles.forEach((veh) => {
    veh.assignedAttendeeIds = veh.assignedAttendeeIds.filter((attId) => attId !== id);
  });
  res.json({ success: true, id });
});

// --- ACCOMMODATIONS (숙소 관리) ---
router.get('/accommodations', requireProjectRead, (_req: Request, res: Response) => {
  res.json(store.accommodations);
});

router.post('/accommodations', requirePermission('canManageAccommodations'), (req: Request, res: Response) => {
  const body = req.body;
  const newAcc: Accommodation = {
    id: 'acc-' + Date.now(),
    name: body.name || '신규 숙소',
    roomType: body.roomType || '스탠다드',
    roomNumber: body.roomNumber || '',
    capacity: Number(body.capacity) || 2,
    checkIn: body.checkIn || '2026-09-15',
    checkOut: body.checkOut || '2026-09-18',
    contact: body.contact || '',
    address: body.address || '',
    assignedAttendeeIds: body.assignedAttendeeIds || [],
    costPerNight: Number(body.costPerNight) || 0,
    status: body.status || '배정여유',
  };
  store.accommodations.push(newAcc);
  res.status(201).json(newAcc);
});

router.put('/accommodations/:id', requirePermission('canManageAccommodations'), (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.accommodations.findIndex((a) => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: '숙소 정보를 찾을 수 없습니다.' });
  }
  const allowed = pickAllowedFields(req.body, [
    'name',
    'roomType',
    'roomNumber',
    'capacity',
    'checkIn',
    'checkOut',
    'contact',
    'address',
    'assignedAttendeeIds',
    'costPerNight',
    'status',
  ]);
  store.accommodations[idx] = {
    ...store.accommodations[idx],
    ...allowed,
    ...(allowed.capacity !== undefined ? { capacity: Math.max(0, Number(allowed.capacity) || 0) } : {}),
    ...(allowed.costPerNight !== undefined ? { costPerNight: Math.max(0, Number(allowed.costPerNight) || 0) } : {}),
    ...(allowed.assignedAttendeeIds !== undefined
      ? {
          assignedAttendeeIds: Array.isArray(allowed.assignedAttendeeIds)
            ? allowed.assignedAttendeeIds.filter((x): x is string => typeof x === 'string')
            : store.accommodations[idx].assignedAttendeeIds,
        }
      : {}),
    id,
  };
  res.json(store.accommodations[idx]);
});

router.delete('/accommodations/:id', requirePermission('canManageAccommodations'), (req: Request, res: Response) => {
  const { id } = req.params;
  store.accommodations = store.accommodations.filter((a) => a.id !== id);
  store.attendees.forEach((att) => {
    if (att.accommodationId === id) {
      att.accommodationId = undefined;
      att.roomNumber = undefined;
    }
  });
  res.json({ success: true, id });
});

export default router;
