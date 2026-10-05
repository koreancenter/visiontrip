import { Router, Request, Response } from 'express';
import { store } from '../store';
import { UserRole, UserPermissions } from '../../src/types';

const router = Router();

// 1. GET Super Admin info & status
router.get('/auth/super-admin', (_req: Request, res: Response) => {
  const superAdmin = store.getSuperAdmin();
  res.json({
    exists: Boolean(superAdmin),
    superAdmin: superAdmin
      ? {
          id: superAdmin.id,
          name: superAdmin.name,
          email: superAdmin.email,
          organization: superAdmin.organization,
          phone: superAdmin.phone,
          isSuperAdmin: true,
          createdAt: superAdmin.createdAt,
        }
      : null,
  });
});

// 2. POST Register or Setup Super Admin
router.post('/auth/register-super-admin', (req: Request, res: Response) => {
  const { name, email, password, organization, phone } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: '관리자 성명과 이메일은 필수입니다.' });
  }

  const superAdmin = store.registerSuperAdmin({
    name: name.trim(),
    email: email.trim(),
    password: password ? String(password).trim() : 'admin',
    organization: organization ? organization.trim() : '비전트립 선교본부',
    phone: phone ? phone.trim() : '',
  });

  res.status(201).json({
    success: true,
    message: `'${superAdmin.name}'님이 최고 관리자로 등록되었습니다.`,
    user: superAdmin,
  });
});

// 3. POST Login
router.post('/auth/login', (req: Request, res: Response) => {
  const { identifier, password } = req.body;

  if (!identifier) {
    return res.status(400).json({ error: '이메일, 성명 또는 연락처를 입력해 주세요.' });
  }

  const user = store.authenticate(identifier, password);

  if (!user) {
    return res.status(401).json({ error: '일치하는 사용자 정보를 찾을 수 없거나 비밀번호가 일치하지 않습니다.' });
  }

  // Set as current user in session store
  store.currentUserId = user.id;

  // Find linked attendee info if any
  let linkedAttendee = null;
  if (user.attendeeId) {
    linkedAttendee = store.attendees.find((a) => a.id === user.attendeeId) || null;
  }

  res.json({
    success: true,
    message: `'${user.name}'님으로 로그인되었습니다.`,
    user,
    linkedAttendee,
  });
});

// 4. GET Current User Session (Me)
router.get('/auth/me', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || store.currentUserId;
  const user = store.users.find((u) => u.id === userId) || store.getSuperAdmin() || store.users[0];

  if (!user) {
    return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
  }

  let linkedAttendee = null;
  if (user.attendeeId) {
    linkedAttendee = store.attendees.find((a) => a.id === user.attendeeId) || null;
  }

  res.json({
    user,
    linkedAttendee,
  });
});

// 5. GET All Users (for Super Admin Permission Management)
router.get('/auth/users', (_req: Request, res: Response) => {
  // Return users with their linked attendee details and assignment summaries
  const usersWithMeta = store.users.map((user) => {
    const attendee = user.attendeeId
      ? store.attendees.find((a) => a.id === user.attendeeId)
      : null;

    // Count assigned events and tasks
    const assignedEventsCount = store.events.filter((e) =>
      e.assignedStaff && e.assignedStaff.includes(user.name)
    ).length;

    const assignedTasksCount = store.tasks.filter((t) =>
      t.assignee && (t.assignee === user.name || t.assignee.includes(user.name))
    ).length;

    return {
      ...user,
      attendee,
      assignedEventsCount,
      assignedTasksCount,
    };
  });

  res.json({
    users: usersWithMeta,
    superAdminId: store.getSuperAdmin()?.id,
  });
});

// 6. PUT Update User Permissions (Super Admin only)
router.put('/auth/users/:id/permissions', (req: Request, res: Response) => {
  const { id } = req.params;
  const { role, permissions }: { role: UserRole; permissions?: Partial<UserPermissions> } = req.body;

  if (!role) {
    return res.status(400).json({ error: '부여할 역할을 선택해 주세요.' });
  }

  try {
    const updated = store.updateUserPermissions(id, role, permissions);
    res.json({
      success: true,
      message: `'${updated.name}' 팀원의 권한이 성공적으로 수정되었습니다.`,
      user: updated,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || '권한 수정에 실패했습니다.' });
  }
});

// 7. PUT Update User Profile (My Page / Self edit or Admin edit)
router.put('/auth/users/:id/profile', (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const updated = store.updateUserProfile(id, req.body);
    res.json({
      success: true,
      message: '프로필 정보가 수정되었습니다.',
      user: updated,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || '프로필 수정 실패' });
  }
});

// 8. POST Reset PIN
router.post('/auth/users/:id/reset-pin', (req: Request, res: Response) => {
  const { id } = req.params;
  const user = store.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
  }

  user.password = '1234';
  res.json({
    success: true,
    message: `'${user.name}'님의 비밀번호(PIN)가 1234로 초기화되었습니다.`,
  });
});

// 9. POST Fast Switch User (for dev/demo convenience)
router.post('/auth/switch-user', (req: Request, res: Response) => {
  const { userId } = req.body;
  const target = store.users.find((u) => u.id === userId);
  if (!target) {
    return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
  }

  store.currentUserId = target.id;
  const linkedAttendee = target.attendeeId
    ? store.attendees.find((a) => a.id === target.attendeeId) || null
    : null;

  res.json({
    success: true,
    message: `'${target.name}' (${target.role}) 계정으로 전환되었습니다.`,
    user: target,
    linkedAttendee,
  });
});

// 10. POST Logout
router.post('/auth/logout', (_req: Request, res: Response) => {
  store.currentUserId = '';
  res.json({
    success: true,
    message: '로그아웃되었습니다.',
  });
});

export default router;
