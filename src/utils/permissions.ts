import {
  DemoPersonaRole,
  EffectiveProjectRole,
  ProjectMembership,
  ProjectRole,
  UserAccount,
  UserPermissions,
  UserRole,
  VisionTripProject,
} from '../types';

export const DEFAULT_ROLE_PERMISSIONS: Record<EffectiveProjectRole, UserPermissions> = {
  SUPER_ADMIN: {
    canManageProjects: true,
    canManageSchedules: true,
    canManageMembers: true,
    canManageAccommodations: true,
    canManageVehicles: true,
    canManageVenues: true,
    canManageVendors: true,
    canManageTasks: true,
    canManageDocuments: true,
    canManageFinances: true,
  },
  PROJECT_ADMIN: {
    canManageProjects: false,
    canManageSchedules: true,
    canManageMembers: true,
    canManageAccommodations: true,
    canManageVehicles: true,
    canManageVenues: true,
    canManageVendors: true,
    canManageTasks: true,
    canManageDocuments: true,
    canManageFinances: true,
  },
  MEMBER: {
    canManageProjects: false,
    canManageSchedules: false,
    canManageMembers: false,
    canManageAccommodations: false,
    canManageVehicles: false,
    canManageVenues: false,
    canManageVendors: false,
    canManageTasks: false,
    canManageDocuments: false,
    canManageFinances: false,
  },
  GUEST: {
    canManageProjects: false,
    canManageSchedules: false,
    canManageMembers: false,
    canManageAccommodations: false,
    canManageVehicles: false,
    canManageVenues: false,
    canManageVendors: false,
    canManageTasks: false,
    canManageDocuments: false,
    canManageFinances: false,
  },
};

export const ROLE_LABELS: Record<EffectiveProjectRole | UserRole, string> = {
  SUPER_ADMIN: '최고 관리자',
  USER: '일반 사용자',
  PROJECT_ADMIN: '프로젝트 관리자',
  MEMBER: '참여 멤버',
  GUEST: '게스트',
};

export const SHORT_ROLE_LABELS: Record<EffectiveProjectRole | UserRole, string> = {
  SUPER_ADMIN: '최고 관리자',
  USER: '일반 사용자',
  PROJECT_ADMIN: '프로젝트 관리자',
  MEMBER: '참여 멤버',
  GUEST: '게스트',
};

export const PROJECT_ROLE_LABELS: Record<ProjectRole, string> = {
  PROJECT_ADMIN: '프로젝트 관리자',
  MEMBER: '참여 멤버',
};

export const ROLE_PERMISSION_STATUS_PILLS: Record<EffectiveProjectRole, string> = {
  SUPER_ADMIN: '최고 관리자 · 전체 프로젝트 및 권한 총괄',
  PROJECT_ADMIN: '프로젝트 관리자 · 담당 프로젝트 편집 가능',
  MEMBER: '참여 멤버 · 열람 전용 모드',
  GUEST: '게스트 · 열람 전용 모드',
};

export const PERMISSION_DEFINITIONS: {
  key: keyof UserPermissions;
  label: string;
  description: string;
  superAdminOnly?: boolean;
}[] = [
  {
    key: 'canManageProjects',
    label: '프로젝트 생성·수정·삭제',
    description: '비전트립 프로젝트 신설, 복제, 삭제 및 전체 총괄 (최고 관리자 고유 권한)',
    superAdminOnly: true,
  },
  {
    key: 'canManageSchedules',
    label: '사역 일정 등록 및 편집',
    description: '일정 추가·수정·삭제, 순서 변경, 아카이브 처리',
  },
  {
    key: 'canManageMembers',
    label: '선교 팀원 관리 및 직책 수정',
    description: '합류 멤버 사역 직책 편집 및 비상·훈련·물류 정보 관리',
  },
  {
    key: 'canManageFinances',
    label: '선교 재정 수입·지출 관리',
    description: '예산 항목 입력·수정·삭제 및 일괄 가져오기',
  },
  {
    key: 'canManageAccommodations',
    label: '숙소 및 선교관 객실 배정',
    description: '숙소 등록, 호실 정원 관리 및 팀원 방 배정',
  },
  {
    key: 'canManageVehicles',
    label: '이동 차량 및 탑승자 배차',
    description: '차량 정보 관리 및 탑승자 배정/해제',
  },
  {
    key: 'canManageVenues',
    label: '사역지 및 현지 교회 관리',
    description: '사역 거점 등록, 현지 담당자 및 시설 관리',
  },
  {
    key: 'canManageVendors',
    label: '협력 선교사 및 동역자 관리',
    description: '협력 선교사, 후원 상태 및 지원 항목 관리',
  },
  {
    key: 'canManageTasks',
    label: '준비 과제 및 패킹 물품 관리',
    description: '과제 등록, 마감일 관리 및 완료 상태 관리',
  },
  {
    key: 'canManageDocuments',
    label: '선교 공문 작성 및 발송',
    description: '파견확인서, 협조공문 작성 및 이메일/채널 발송 기록',
  },
];

export interface EffectiveProjectAccess {
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  projectId: string | null;
  effectiveRole: EffectiveProjectRole;
  permissions: UserPermissions;
  hasExplicitProjectScope: boolean;
  isReadOnlyForProject: boolean;
  isMemberOfProject: boolean;
  membership: ProjectMembership | null;
  duty?: string;
  managedProjectIds: string[];
}

export function normalizeGlobalRole(
  role?: string | null,
  isSuperAdmin?: boolean
): UserRole {
  if (isSuperAdmin || role === 'SUPER_ADMIN') {
    return 'SUPER_ADMIN';
  }
  return 'USER';
}

export function isUserSuperAdmin(user?: Partial<UserAccount> | null): boolean {
  if (!user) return false;
  return Boolean(user.isSuperAdmin || user.role === 'SUPER_ADMIN');
}

export function normalizeInviteCodeInput(code: string): string {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/**
 * Resolves effective role & permissions for a user inside a specific project context.
 * 2-Tier Global + Project-Scoped RBAC:
 * - SUPER_ADMIN: full authority across ALL projects (`canManageProjects: true`).
 * - USER:
 *     - Looked up via `projectMemberships` for `(user.id, projectId)` (falling back to `user.projectRoles` if memberships array omitted).
 *     - If `projectRole === 'PROJECT_ADMIN'` -> operational permissions enabled (`canManageProjects: false`).
 *     - If `projectRole === 'MEMBER'` or not a member -> strict read-only (`MEMBER`).
 */
export function resolveEffectiveProjectAccess(
  user?: UserAccount | null,
  projectId?: string | null,
  projectMemberships?: ProjectMembership[] | null
): EffectiveProjectAccess {
  if (!user) {
    return {
      isAuthenticated: false,
      isSuperAdmin: false,
      projectId: projectId || null,
      effectiveRole: 'GUEST',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.GUEST },
      hasExplicitProjectScope: false,
      isReadOnlyForProject: true,
      isMemberOfProject: false,
      membership: null,
      managedProjectIds: [],
    };
  }

  if (isUserSuperAdmin(user)) {
    const superMembership =
      projectId && Array.isArray(projectMemberships)
        ? projectMemberships.find((m) => m.userId === user.id && m.projectId === projectId) || null
        : null;
    return {
      isAuthenticated: true,
      isSuperAdmin: true,
      projectId: projectId || null,
      effectiveRole: 'SUPER_ADMIN',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN },
      hasExplicitProjectScope: true,
      isReadOnlyForProject: false,
      isMemberOfProject: true,
      membership: superMembership,
      duty: superMembership?.duty || '총괄 단장',
      managedProjectIds: ['*'],
    };
  }

  const membershipsForUser = Array.isArray(projectMemberships)
    ? projectMemberships.filter((m) => m.userId === user.id)
    : [];

  const managedProjectIds = Array.from(
    new Set([
      ...membershipsForUser
        .filter((m) => m.projectRole === 'PROJECT_ADMIN')
        .map((m) => m.projectId),
      ...(Array.isArray(user.managedProjectIds) ? user.managedProjectIds : []),
      ...Object.entries(user.projectRoles || {})
        .filter(([, r]) => r === 'PROJECT_ADMIN')
        .map(([pid]) => pid),
    ])
  );

  if (!projectId) {
    return {
      isAuthenticated: true,
      isSuperAdmin: false,
      projectId: null,
      effectiveRole: 'MEMBER',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.MEMBER },
      hasExplicitProjectScope: false,
      isReadOnlyForProject: true,
      isMemberOfProject: false,
      membership: null,
      managedProjectIds,
    };
  }

  const membership = membershipsForUser.find((m) => m.projectId === projectId) || null;
  const fallbackMappedRole = user.projectRoles?.[projectId];
  const resolvedRole: ProjectRole | null = membership
    ? membership.projectRole
    : fallbackMappedRole ||
      (Array.isArray(user.managedProjectIds) && user.managedProjectIds.includes(projectId)
        ? 'PROJECT_ADMIN'
        : null);

  if (resolvedRole === 'PROJECT_ADMIN') {
    return {
      isAuthenticated: true,
      isSuperAdmin: false,
      projectId,
      effectiveRole: 'PROJECT_ADMIN',
      permissions: {
        ...DEFAULT_ROLE_PERMISSIONS.PROJECT_ADMIN,
        canManageProjects: false,
      },
      hasExplicitProjectScope: true,
      isReadOnlyForProject: false,
      isMemberOfProject: true,
      membership,
      duty: membership?.duty || '프로젝트 관리자',
      managedProjectIds,
    };
  }

  return {
    isAuthenticated: true,
    isSuperAdmin: false,
    projectId,
    effectiveRole: 'MEMBER',
    permissions: { ...DEFAULT_ROLE_PERMISSIONS.MEMBER },
    hasExplicitProjectScope: false,
    isReadOnlyForProject: true,
    isMemberOfProject: Boolean(membership || fallbackMappedRole === 'MEMBER'),
    membership,
    duty: membership?.duty,
    managedProjectIds,
  };
}

export function getVisibleProjectsForUser<T extends Pick<VisionTripProject, 'id'>>(
  user: UserAccount | null | undefined,
  projects: T[],
  projectMemberships: ProjectMembership[]
): T[] {
  if (!user) return [];
  if (isUserSuperAdmin(user)) return projects;

  const joinedProjectIds = new Set(
    projectMemberships.filter((m) => m.userId === user.id).map((m) => m.projectId)
  );
  // Also include explicit legacy projectRoles keys if memberships haven't hydrated yet
  Object.keys(user.projectRoles || {}).forEach((pid) => joinedProjectIds.add(pid));

  return projects.filter((p) => joinedProjectIds.has(p.id));
}

export function getDefaultTabForRole(
  role?: EffectiveProjectRole | UserRole | null
): 'permissions' | 'dashboard' | 'mypage' | 'landing' {
  if (role === 'SUPER_ADMIN') return 'permissions';
  if (role === 'PROJECT_ADMIN') return 'dashboard';
  if (role === 'MEMBER' || role === 'USER') return 'mypage';
  return 'dashboard';
}

export interface DemoPersonaSpec {
  role: DemoPersonaRole;
  label: string;
  shortLabel: string;
  subtitle: string;
  targetTab: 'permissions' | 'dashboard' | 'mypage' | 'attendees';
  fallbackUser: UserAccount;
}

export const DEMO_PERSONAS: Record<DemoPersonaRole, DemoPersonaSpec> = {
  SUPER_ADMIN: {
    role: 'SUPER_ADMIN',
    label: '이총괄 (최고 관리자)',
    shortLabel: '이총괄 · 최고 관리자',
    subtitle: '전체 프로젝트 열람 · 초대코드 생성 · 프로젝트 관리자 승격/강등',
    targetTab: 'permissions',
    fallbackUser: {
      id: 'user-super-admin',
      email: 'director@visionchurch.kr',
      name: '이총괄',
      role: 'SUPER_ADMIN',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN },
      attendeeId: 'cebu-att-1',
      organization: '비전교회 청년선교위원회',
      phone: '010-3812-4921',
      isSuperAdmin: true,
      managedProjectIds: ['*'],
      projectRoles: {},
      createdAt: '2026-07-01T00:00:00.000Z',
    },
  },
  PROJECT_ADMIN: {
    role: 'PROJECT_ADMIN',
    label: '김실무 (세부 프로젝트 관리자)',
    shortLabel: '김실무 · 프로젝트 관리자',
    subtitle: '2026 필리핀 세부 비전트립 소속 · 사역직책/일정/재정/체크리스트 관리',
    targetTab: 'dashboard',
    fallbackUser: {
      id: 'user-manager-cebu',
      email: 'manager@visionchurch.kr',
      name: '김실무',
      role: 'USER',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.MEMBER },
      attendeeId: 'cebu-att-2',
      organization: '비전교회 청년부',
      phone: '010-9123-8821',
      isSuperAdmin: false,
      managedProjectIds: ['project-cebu-2026'],
      projectRoles: {
        'project-cebu-2026': 'PROJECT_ADMIN',
      },
      createdAt: '2026-07-02T00:00:00.000Z',
    },
  },
  MEMBER: {
    role: 'MEMBER',
    label: '박팀원 (세부 참여 멤버)',
    shortLabel: '박팀원 · 참여 멤버',
    subtitle: '2026 필리핀 세부 비전트립 소속 · 열람 전용 및 참여코드 프로젝트 합류',
    targetTab: 'mypage',
    fallbackUser: {
      id: 'user-member-cebu',
      email: 'member@visionchurch.kr',
      name: '박팀원',
      role: 'USER',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.MEMBER },
      attendeeId: 'cebu-att-3',
      organization: '비전교회 대학선교부',
      phone: '010-8831-2311',
      isSuperAdmin: false,
      managedProjectIds: [],
      projectRoles: {
        'project-cebu-2026': 'MEMBER',
      },
      createdAt: '2026-07-03T00:00:00.000Z',
    },
  },
};

export function resolveDemoUserAccount(
  role: DemoPersonaRole,
  users: UserAccount[] = []
): UserAccount {
  const spec = DEMO_PERSONAS[role];
  const matched = users.find((u) => u && u.id === spec.fallbackUser.id);
  if (matched) return matched;
  if (role === 'SUPER_ADMIN') {
    const anySuper = users.find((u) => u && isUserSuperAdmin(u));
    if (anySuper) return anySuper;
  }
  return spec.fallbackUser;
}

