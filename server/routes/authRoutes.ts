import { Router, Response } from 'express';
import { store } from '../store';
import { UserRole, UserPermissions } from '../../src/types';
import {
  generateAuthToken,
  generateTemporaryPin,
  sanitizeUser,
  verifyPassword,
  hashPassword,
} from '../security';
import { asOptionalString, asTrimmedString, isValidEmail, pickAllowedFields } from '../validation';
import { AuthenticatedRequest, requireAuth, requireSuperAdmin } from '../middleware/authMiddleware';

const router = Router();

// 1. GET Super Admin info & status
router.get('/auth/super-admin', (_req: AuthenticatedRequest, res: Response) => {
  const superAdmin = store.getSuperAdmin();
  res.json({
    exists: Boolean(superAdmin),
    superAdmin: superAdmin ? sanitizeUser(superAdmin) : null,
  });
});

// 2. POST Register or Setup Super Admin (Protected against hijacking)
router.post('/auth/register-super-admin', (req: AuthenticatedRequest, res: Response) => {
  const { name, email, password, organization, phone, currentPassword } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: '관리자 성명과 이메일은 필수입니다.' });
  }

  const existingSuperAdmin = store.getSuperAdmin();
  if (existingSuperAdmin) {
    // If a super admin already exists, the requester MUST be authenticated as super admin OR provide currentPassword
    const isCallerSuperAdmin = req.user && (req.user.isSuperAdmin || req.user.role === 'SUPER_ADMIN');
    const isCurrentPasswordValid = currentPassword && verifyPassword(currentPassword, existingSuperAdmin.password);

    if (!isCallerSuperAdmin && !isCurrentPasswordValid) {
      return res.status(403).json({
        error: '이미 최고 관리자가 등록되어 있습니다. 기존 최고 관리자로 로그인하거나 현재 비밀번호를 입력해야 변경할 수 있습니다.',
        code: 'SUPER_ADMIN_EXISTS',
      });
    }
  }

  const cleanName = asTrimmedString(name, '', 120);
  const cleanEmail = asTrimmedString(email, '', 200).toLowerCase();
  const cleanPassword = asOptionalString(password, 200);

  if (!cleanName || !cleanEmail || !isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: '유효한 관리자 성명과 이메일을 입력해 주세요.' });
  }
  if (!existingSuperAdmin && (!cleanPassword || cleanPassword.length < 4)) {
    return res.status(400).json({ error: '최고 관리자 비밀번호는 4자리 이상 입력해야 합니다.' });
  }
  if (cleanPassword && cleanPassword.length < 4) {
    return res.status(400).json({ error: '비밀번호는 4자리 이상 입력해야 합니다.' });
  }

  const superAdmin = store.registerSuperAdmin({
    name: cleanName,
    email: cleanEmail,
    ...(cleanPassword ? { password: cleanPassword } : {}),
    organization: asTrimmedString(organization, '비전트립 선교본부', 200),
    phone: asTrimmedString(phone, '', 60),
  });

  const token = generateAuthToken(superAdmin);

  res.status(201).json({
    success: true,
    message: `'${superAdmin.name}'님이 최고 관리자로 등록되었습니다.`,
    token,
    user: sanitizeUser(superAdmin),
  });
});

// 2B. POST Register Local Account (always creates USER unless bootstrapping first SUPER_ADMIN)
router.post('/auth/register-local', (req: AuthenticatedRequest, res: Response) => {
  const { name, email, password, organization, phone, role } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ error: '성명과 이메일은 필수 입력 항목입니다.' });
  }
  if (!password || String(password).trim().length < 4) {
    return res.status(400).json({ error: '비밀번호 또는 PIN은 4자리 이상 입력해 주세요.' });
  }

  try {
    const created = store.registerLocalAccount({
      name: String(name).trim(),
      email: String(email).trim(),
      password: String(password).trim(),
      organization: organization ? String(organization).trim() : undefined,
      phone: phone ? String(phone).trim() : undefined,
      role,
    });

    const token = generateAuthToken(created);

    res.status(201).json({
      success: true,
      message: `'${created.name}' 계정이 생성되었습니다. 참여 코드로 프로젝트에 합류해 주세요.`,
      token,
      user: sanitizeUser(created),
    });
  } catch (err: any) {
    res.status(409).json({ error: err.message || '로컬 계정 생성에 실패했습니다.' });
  }
});

// 3. POST Login
router.post('/auth/login', (req: AuthenticatedRequest, res: Response) => {
  const { identifier, password } = req.body;

  if (!identifier) {
    return res.status(400).json({ error: '이메일, 성명 또는 연락처를 입력해 주세요.' });
  }

  const user = store.authenticate(identifier, password);

  if (!user) {
    return res.status(401).json({ error: '일치하는 사용자 정보를 찾을 수 없거나 비밀번호가 일치하지 않습니다.' });
  }

  // Issue cryptographic session token
  const token = generateAuthToken(user);

  // Find linked attendee info if any
  let linkedAttendee = null;
  if (user.attendeeId) {
    linkedAttendee = store.attendees.find((a) => a.id === user.attendeeId) || null;
  }

  res.json({
    success: true,
    message: `'${user.name}'님으로 로그인되었습니다.`,
    token,
    user: sanitizeUser(user),
    linkedAttendee,
  });
});

// 4. GET Current User Session (Me)
router.get('/auth/me', (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: '인증되지 않은 세션입니다. 로그인해 주세요.', code: 'UNAUTHORIZED' });
  }

  const user = req.user;
  let linkedAttendee = null;
  if (user.attendeeId) {
    linkedAttendee = store.attendees.find((a) => a.id === user.attendeeId) || null;
  }

  const token = req.userToken || generateAuthToken(user);

  res.json({
    token,
    user: sanitizeUser(user),
    linkedAttendee,
  });
});

// 5. GET Visible Users (Sanitized: Passwords completely stripped, requires auth)
router.get('/auth/users', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const caller = req.user!;
  const isSuper = Boolean(caller.isSuperAdmin || caller.role === 'SUPER_ADMIN');
  const visibleMemberships = store.getMembershipsForVisibleProjects(caller);
  const allowedIds = isSuper
    ? null
    : new Set([caller.id, ...visibleMemberships.map((m) => m.userId)]);

  const usersWithMeta = store.users
    .filter((u) => !allowedIds || allowedIds.has(u.id))
    .map((user) => {
      const attendee = user.attendeeId
        ? store.attendees.find((a) => a.id === user.attendeeId)
        : null;

      const assignedEventsCount = store.events.filter(
        (e) => e.assignedStaff && e.assignedStaff.includes(user.name)
      ).length;

      const assignedTasksCount = store.tasks.filter(
        (t) => t.assignee && (t.assignee === user.name || t.assignee.includes(user.name))
      ).length;

      return {
        ...sanitizeUser(user),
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
router.put('/auth/users/:id/permissions', requireSuperAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const {
    role,
    permissions,
    projectRoles,
    managedProjectIds,
  }: {
    role: UserRole;
    permissions?: Partial<UserPermissions>;
    projectRoles?: Record<string, UserRole>;
    managedProjectIds?: string[];
  } = req.body;

  if (!role) {
    return res.status(400).json({ error: '부여할 역할을 선택해 주세요.' });
  }

  try {
    const updated = store.updateUserPermissions(
      id,
      role,
      permissions,
      projectRoles,
      managedProjectIds
    );
    res.json({
      success: true,
      message: `'${updated.name}' 팀원의 권한 및 프로젝트 범위가 성공적으로 수정되었습니다.`,
      user: sanitizeUser(updated),
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || '권한 수정에 실패했습니다.' });
  }
});

// 7. PUT Update User Profile (Self edit or Super Admin edit)
router.put('/auth/users/:id/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  // Authorization: Only self or Super Admin can edit
  const isSelf = req.user?.id === id;
  const isSuperAdmin = req.user?.isSuperAdmin || req.user?.role === 'SUPER_ADMIN';

  if (!isSelf && !isSuperAdmin) {
    return res.status(403).json({ error: '본인의 프로필 또는 최고 관리자만 수정할 수 있습니다.' });
  }

  const allowedUpdates = pickAllowedFields(req.body, [
    'name',
    'phone',
    'email',
    'organization',
    'password',
  ]);
  const cleanEmail = allowedUpdates.email !== undefined ? asTrimmedString(allowedUpdates.email, '', 200).toLowerCase() : undefined;
  if (cleanEmail !== undefined && !isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: '유효한 이메일 주소를 입력해 주세요.' });
  }
  const cleanPassword = allowedUpdates.password !== undefined ? asTrimmedString(allowedUpdates.password, '', 200) : undefined;
  if (cleanPassword !== undefined && cleanPassword.length > 0 && cleanPassword.length < 4) {
    return res.status(400).json({ error: '비밀번호는 4자리 이상이어야 합니다.' });
  }

  try {
    const updated = store.updateUserProfile(id, {
      ...(allowedUpdates.name !== undefined ? { name: asTrimmedString(allowedUpdates.name, '', 120) } : {}),
      ...(allowedUpdates.phone !== undefined ? { phone: asTrimmedString(allowedUpdates.phone, '', 60) } : {}),
      ...(cleanEmail !== undefined ? { email: cleanEmail } : {}),
      ...(allowedUpdates.organization !== undefined ? { organization: asTrimmedString(allowedUpdates.organization, '', 200) } : {}),
      ...(cleanPassword ? { password: cleanPassword } : {}),
    });
    res.json({
      success: true,
      message: '프로필 정보가 수정되었습니다.',
      user: sanitizeUser(updated),
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || '프로필 수정 실패' });
  }
});

// 8. POST Reset PIN (Super Admin only)
router.post('/auth/users/:id/reset-pin', requireSuperAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = store.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
  }

  const temporaryPin = generateTemporaryPin();
  user.password = hashPassword(temporaryPin);
  res.json({
    success: true,
    temporaryPin,
    message: `'${user.name}'님의 임시 비밀번호(PIN)가 ${temporaryPin}로 재발급되었습니다. 로그인 후 즉시 변경하도록 안내해 주세요.`,
  });
});

// 9. POST Fast Switch User (Generates authentic token for chosen user, Super Admin only)
router.post('/auth/switch-user', requireSuperAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: '전환할 사용자 ID를 지정해야 합니다.' });
  }

  const target = store.users.find((u) => u.id === userId);
  if (!target) {
    return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
  }

  const token = generateAuthToken(target);
  const linkedAttendee = target.attendeeId
    ? store.attendees.find((a) => a.id === target.attendeeId) || null
    : null;

  res.json({
    success: true,
    message: `'${target.name}' (${target.role}) 계정으로 전환되었습니다.`,
    token,
    user: sanitizeUser(target),
    linkedAttendee,
  });
});

// 10. POST Logout
router.post('/auth/logout', (_req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    message: '로그아웃되었습니다.',
  });
});

export default router;
