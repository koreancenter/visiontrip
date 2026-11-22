import { UserAccount, UserPermissions, UserRole } from '../types';

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, UserPermissions> = {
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
    canManageFinances: false,
  },
  FINANCE_ADMIN: {
    canManageProjects: false,
    canManageSchedules: false,
    canManageMembers: false,
    canManageAccommodations: false,
    canManageVehicles: false,
    canManageVenues: false,
    canManageVendors: false,
    canManageTasks: true,
    canManageDocuments: false,
    canManageFinances: true,
  },
  LOGISTICS_ADMIN: {
    canManageProjects: false,
    canManageSchedules: true,
    canManageMembers: false,
    canManageAccommodations: true,
    canManageVehicles: true,
    canManageVenues: true,
    canManageVendors: true,
    canManageTasks: true,
    canManageDocuments: true,
    canManageFinances: false,
  },
  TEAM_MEMBER: {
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

export const ROLE_LABELS: Record<UserRole | 'GUEST', string> = {
  SUPER_ADMIN: '최고 관리자',
  PROJECT_ADMIN: '프로젝트 관리자 (사역팀장)',
  FINANCE_ADMIN: '재정 / 회계 관리자',
  LOGISTICS_ADMIN: '현장 / 물류 관리자',
  TEAM_MEMBER: '일반 팀원 (열람전용)',
  GUEST: '게스트 (열람전용)',
};

export const SHORT_ROLE_LABELS: Record<UserRole | 'GUEST', string> = {
  SUPER_ADMIN: '최고 관리자',
  PROJECT_ADMIN: '프로젝트 관리자',
  FINANCE_ADMIN: '회계 관리자',
  LOGISTICS_ADMIN: '물류 관리자',
  TEAM_MEMBER: '팀원 (열람)',
  GUEST: '게스트',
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
    label: '선교 팀원 관리 및 명부 수정',
    description: '팀원 추가, 연락처 및 비상정보, 훈련상태 수정',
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
  effectiveRole: UserRole | 'GUEST';
  permissions: UserPermissions;
  hasExplicitProjectScope: boolean;
  isReadOnlyForProject: boolean;
  managedProjectIds: string[];
}

export function isUserSuperAdmin(user?: Partial<UserAccount> | null): boolean {
  if (!user) return false;
  return Boolean(user.isSuperAdmin || user.role === 'SUPER_ADMIN');
}

/**
 * Resolves effective role & permissions for a user inside a specific project context.
 * - SUPER_ADMIN: full authority across ALL projects (`canManageProjects: true`).
 * - Non-Super-Admin with `projectRoles` / `managedProjectIds`:
 *     If assigned to `projectId`, applies that project's role (combined with custom overrides
 *     when matching their primary role, while keeping `canManageProjects: false`).
 *     If NOT assigned to `projectId`, degrades strictly to TEAM_MEMBER (read-only) for that project!
 * - Legacy accounts without `projectRoles` / `managedProjectIds`:
 *     Falls back to base `user.role` and `user.permissions` (`canManageProjects: false`).
 */
export function resolveEffectiveProjectAccess(
  user?: UserAccount | null,
  projectId?: string | null
): EffectiveProjectAccess {
  if (!user) {
    return {
      isAuthenticated: false,
      isSuperAdmin: false,
      projectId: projectId || null,
      effectiveRole: 'GUEST',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER },
      hasExplicitProjectScope: false,
      isReadOnlyForProject: true,
      managedProjectIds: [],
    };
  }

  if (isUserSuperAdmin(user)) {
    return {
      isAuthenticated: true,
      isSuperAdmin: true,
      projectId: projectId || null,
      effectiveRole: 'SUPER_ADMIN',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN },
      hasExplicitProjectScope: true,
      isReadOnlyForProject: false,
      managedProjectIds: ['*'],
    };
  }

  const projectRoles = user.projectRoles || {};
  const explicitIdsFromMap = Object.entries(projectRoles)
    .filter(([, r]) => r && r !== 'TEAM_MEMBER')
    .map(([pid]) => pid);
  const managedProjectIds = Array.isArray(user.managedProjectIds)
    ? Array.from(new Set([...user.managedProjectIds, ...explicitIdsFromMap]))
    : explicitIdsFromMap;

  const hasScopeConfiguration =
    user.projectRoles !== undefined || user.managedProjectIds !== undefined;

  if (!projectId) {
    const base = DEFAULT_ROLE_PERMISSIONS[user.role] || DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER;
    const merged: UserPermissions = {
      ...base,
      ...(user.permissions || {}),
      canManageProjects: false,
    };
    return {
      isAuthenticated: true,
      isSuperAdmin: false,
      projectId: null,
      effectiveRole: user.role,
      permissions: merged,
      hasExplicitProjectScope: managedProjectIds.length > 0,
      isReadOnlyForProject: user.role === 'TEAM_MEMBER' && !Object.values(merged).some(Boolean),
      managedProjectIds,
    };
  }

  // When per-project scoping exists on the user account
  if (hasScopeConfiguration) {
    const mappedRole = projectRoles[projectId];
    if (mappedRole) {
      const preset = DEFAULT_ROLE_PERMISSIONS[mappedRole] || DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER;
      const effectivePermissions: UserPermissions =
        mappedRole === 'TEAM_MEMBER'
          ? { ...DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER }
          : mappedRole === user.role && user.permissions
          ? { ...preset, ...user.permissions, canManageProjects: false }
          : { ...preset, canManageProjects: false };

      return {
        isAuthenticated: true,
        isSuperAdmin: false,
        projectId,
        effectiveRole: mappedRole,
        permissions: effectivePermissions,
        hasExplicitProjectScope: mappedRole !== 'TEAM_MEMBER',
        isReadOnlyForProject: mappedRole === 'TEAM_MEMBER',
        managedProjectIds,
      };
    }

    if (Array.isArray(user.managedProjectIds) && user.managedProjectIds.includes(projectId)) {
      const base = DEFAULT_ROLE_PERMISSIONS[user.role] || DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER;
      const effectivePermissions: UserPermissions = {
        ...base,
        ...(user.permissions || {}),
        canManageProjects: false,
      };
      return {
        isAuthenticated: true,
        isSuperAdmin: false,
        projectId,
        effectiveRole: user.role,
        permissions: effectivePermissions,
        hasExplicitProjectScope: user.role !== 'TEAM_MEMBER',
        isReadOnlyForProject: user.role === 'TEAM_MEMBER',
        managedProjectIds,
      };
    }

    // Foreign project not assigned to this user -> strict read-only TEAM_MEMBER
    return {
      isAuthenticated: true,
      isSuperAdmin: false,
      projectId,
      effectiveRole: 'TEAM_MEMBER',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER },
      hasExplicitProjectScope: false,
      isReadOnlyForProject: true,
      managedProjectIds,
    };
  }

  // Legacy fallback (no explicit projectRoles map defined yet)
  const legacyBase = DEFAULT_ROLE_PERMISSIONS[user.role] || DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER;
  const legacyPermissions: UserPermissions = {
    ...legacyBase,
    ...(user.permissions || {}),
    canManageProjects: false,
  };

  return {
    isAuthenticated: true,
    isSuperAdmin: false,
    projectId,
    effectiveRole: user.role,
    permissions: legacyPermissions,
    hasExplicitProjectScope: user.role !== 'TEAM_MEMBER',
    isReadOnlyForProject: !Object.values(legacyPermissions).some(Boolean),
    managedProjectIds,
  };
}

export function getDefaultTabForRole(role?: UserRole | 'GUEST' | null): 'permissions' | 'dashboard' | 'mypage' | 'landing' {
  if (role === 'SUPER_ADMIN') return 'permissions';
  if (role === 'PROJECT_ADMIN' || role === 'FINANCE_ADMIN' || role === 'LOGISTICS_ADMIN') {
    return 'dashboard';
  }
  if (role === 'TEAM_MEMBER') return 'mypage';
  return 'dashboard';
}

export interface DemoPersonaSpec {
  role: 'SUPER_ADMIN' | 'PROJECT_ADMIN' | 'TEAM_MEMBER';
  label: string;
  shortLabel: string;
  subtitle: string;
  targetTab: 'permissions' | 'dashboard' | 'mypage';
  fallbackUser: UserAccount;
}

export const DEMO_PERSONAS: Record<'SUPER_ADMIN' | 'PROJECT_ADMIN' | 'TEAM_MEMBER', DemoPersonaSpec> = {
  SUPER_ADMIN: {
    role: 'SUPER_ADMIN',
    label: '최고 관리자 (선교사 · 목회자)',
    shortLabel: '최고 관리자',
    subtitle: '전체 비전트립 프로젝트 총괄 · 관리자 임명 및 RBAC 권한 제어',
    targetTab: 'permissions',
    fallbackUser: {
      id: 'user-super-admin',
      email: 'admin@visionchurch.kr',
      name: '이진우 목사',
      role: 'SUPER_ADMIN',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN },
      attendeeId: 'att-1',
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
    label: '프로젝트 관리자 (사역팀장)',
    shortLabel: '프로젝트 관리자',
    subtitle: '배정된 프로젝트의 일정·팀원·숙소·차량·문서 운영 실무',
    targetTab: 'dashboard',
    fallbackUser: {
      id: 'user-att-3',
      email: 'hekim99@gmail.com',
      name: '김하은',
      role: 'PROJECT_ADMIN',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.PROJECT_ADMIN },
      attendeeId: 'att-3',
      organization: '비전교회 청년부',
      phone: '010-9123-8821',
      isSuperAdmin: false,
      managedProjectIds: ['project-bali-2026'],
      projectRoles: {
        'project-bali-2026': 'PROJECT_ADMIN',
      },
      createdAt: '2026-07-01T00:00:00.000Z',
    },
  },
  TEAM_MEMBER: {
    role: 'TEAM_MEMBER',
    label: '참여 멤버 (선교 팀원)',
    shortLabel: '참여 멤버',
    subtitle: '배정 사역 일정, 숙소·차량 안내 및 개인 준비 과제 확인',
    targetTab: 'mypage',
    fallbackUser: {
      id: 'user-att-5',
      email: 'sypark@naver.com',
      name: '박소연',
      role: 'TEAM_MEMBER',
      permissions: { ...DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER },
      attendeeId: 'att-5',
      organization: '비전교회 교육선교부',
      phone: '010-8831-2311',
      isSuperAdmin: false,
      managedProjectIds: [],
      projectRoles: {},
      createdAt: '2026-07-01T00:00:00.000Z',
    },
  },
};

export function resolveDemoUserAccount(
  role: 'SUPER_ADMIN' | 'PROJECT_ADMIN' | 'TEAM_MEMBER',
  users: UserAccount[] = []
): UserAccount {
  const spec = DEMO_PERSONAS[role];
  const matched =
    users.find((u) => u && u.id === spec.fallbackUser.id) ||
    users.find((u) => u && u.role === role);
  return matched || spec.fallbackUser;
}

