import { useState, useMemo, useEffect } from 'react';
import {
  ShieldCheck,
  FolderKanban,
  Users,
  Settings,
  Plus,
  Copy,
  Trash2,
  ArrowRight,
  Search,
  Key,
  Save,
  UserCheck,
  RotateCcw,
  Lock,
  Check,
  X,
  RefreshCw,
} from 'lucide-react';
import {
  UserAccount,
  UserPermissions,
  UserRole,
  VisionTripProject,
  MainTabType,
} from '../types';
import { ProjectWithStats } from '../services/api';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { ViewHeader } from './ViewHeader';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DEFINITIONS,
  ROLE_LABELS,
  SHORT_ROLE_LABELS,
  isUserSuperAdmin,
} from '../utils/permissions';
import { formatCurrency } from '../utils/format';

interface SuperAdminViewProps {
  currentUser: UserAccount | null;
  users: (UserAccount & {
    assignedEventsCount?: number;
    assignedTasksCount?: number;
  })[];
  projects: ProjectWithStats[];
  activeProjectId: string;
  onActivateProject: (id: string) => Promise<void>;
  onNavigateTab: (tab: MainTabType) => void;
  onTriggerCreateProject: () => void;
  onDuplicateProject: (id: string, customName?: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onUpdatePermissions: (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, UserRole>,
    managedProjectIds?: string[]
  ) => Promise<void>;
  onResetPin: (userId: string) => Promise<void>;
  onFastSwitch: (userId: string) => Promise<void>;
  onOpenSuperAdminRegister: () => void;
  onResetData: () => void;
  isResetting?: boolean;
  onRefresh: () => Promise<void>;
  onOpenLogin: () => void;
  isDemoMode?: boolean;
}

type ConsoleSection = 'projects' | 'users' | 'security';

export function SuperAdminView({
  currentUser,
  users = [],
  projects = [],
  activeProjectId,
  onActivateProject,
  onNavigateTab,
  onTriggerCreateProject,
  onDuplicateProject,
  onDeleteProject,
  onUpdatePermissions,
  onResetPin,
  onFastSwitch,
  onOpenSuperAdminRegister,
  onResetData,
  isResetting = false,
  onRefresh,
  onOpenLogin,
  isDemoMode = false,
}: SuperAdminViewProps) {
  const { mask } = useSecurityCamouflage();
  const isSuperAdmin = isUserSuperAdmin(currentUser);

  const [section, setSection] = useState<ConsoleSection>('projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');

  // Editable permission draft state for selected user
  const [draftRole, setDraftRole] = useState<UserRole>('TEAM_MEMBER');
  const [draftPermissions, setDraftPermissions] = useState<UserPermissions>({
    ...DEFAULT_ROLE_PERMISSIONS.TEAM_MEMBER,
  });
  const [draftProjectRoles, setDraftProjectRoles] = useState<Record<string, UserRole>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Stacked confirmation modals (no window.confirm)
  const [pinResetTarget, setPinResetTarget] = useState<UserAccount | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<VisionTripProject | null>(null);
  const [isActionRunning, setIsActionRunning] = useState(false);

  const safeUsers = useMemo(() => (Array.isArray(users) ? users : []), [users]);
  const safeProjects = useMemo(() => (Array.isArray(projects) ? projects : []), [projects]);

  const selectedUser = useMemo(
    () => safeUsers.find((u) => u.id === selectedUserId) || safeUsers[0] || null,
    [safeUsers, selectedUserId]
  );

  // Sync draft state when selected user changes
  useEffect(() => {
    if (!selectedUser) return;
    setDraftRole(selectedUser.role);
    setDraftPermissions({
      ...DEFAULT_ROLE_PERMISSIONS[selectedUser.role],
      ...(selectedUser.permissions || {}),
    });
    setDraftProjectRoles({ ...(selectedUser.projectRoles || {}) });
  }, [selectedUser]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return safeUsers.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q) ||
        ROLE_LABELS[u.role].toLowerCase().includes(q)
      );
    });
  }, [safeUsers, searchTerm, roleFilter]);

  const kpis = useMemo(() => {
    const superAdmins = safeUsers.filter((u) => isUserSuperAdmin(u)).length;
    const projectManagers = safeUsers.filter((u) => {
      if (isUserSuperAdmin(u)) return false;
      const hasMapped = Object.values(u.projectRoles || {}).some((r) => r && r !== 'TEAM_MEMBER');
      return hasMapped || u.role !== 'TEAM_MEMBER';
    }).length;

    return {
      totalProjects: safeProjects.length,
      totalUsers: safeUsers.length,
      projectManagers,
      superAdmins,
    };
  }, [safeProjects, safeUsers]);

  const handleApplyRolePreset = (newRole: UserRole) => {
    setDraftRole(newRole);
    setDraftPermissions({ ...DEFAULT_ROLE_PERMISSIONS[newRole] });
    setStatusMessage(null);
  };

  const handleTogglePermission = (key: keyof UserPermissions) => {
    if (key === 'canManageProjects' && draftRole !== 'SUPER_ADMIN') {
      setStatusMessage({
        type: 'error',
        text: '프로젝트 생성·수정·삭제 권한은 최고 관리자(SUPER_ADMIN) 역할에만 부여됩니다.',
      });
      return;
    }
    setDraftPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setStatusMessage(null);
  };

  const handleChangeProjectRole = (projectId: string, assignedRole: UserRole | 'NONE') => {
    setDraftProjectRoles((prev) => {
      const next = { ...prev };
      if (assignedRole === 'NONE' || assignedRole === 'TEAM_MEMBER') {
        delete next[projectId];
      } else {
        next[projectId] = assignedRole;
      }
      return next;
    });
    setStatusMessage(null);
  };

  const blockIfDemoMode = (actionLabel: string): boolean => {
    if (!isDemoMode) return false;
    setStatusMessage({
      type: 'error',
      text: `데모 체험 모드에서는 '${actionLabel}' 변경이 서버에 저장되지 않습니다. 실제 최고 관리자 계정으로 로그인해 주세요.`,
    });
    return true;
  };

  const handleSaveUserPermissions = async () => {
    if (!selectedUser) return;
    if (blockIfDemoMode('권한 및 프로젝트 범위 저장')) return;
    try {
      setIsSaving(true);
      setStatusMessage(null);

      const managedIds =
        draftRole === 'SUPER_ADMIN'
          ? ['*']
          : Object.entries(draftProjectRoles)
              .filter(([, r]) => r && r !== 'TEAM_MEMBER')
              .map(([pid]) => pid);

      await onUpdatePermissions(
        selectedUser.id,
        draftRole,
        draftPermissions,
        draftProjectRoles,
        managedIds
      );
      setStatusMessage({
        type: 'success',
        text: `'${selectedUser.name}' 계정의 역할 및 프로젝트별 권한 범위가 저장되었습니다.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || '권한 저장 중 오류가 발생했습니다.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmResetPin = async () => {
    if (!pinResetTarget) return;
    if (blockIfDemoMode('PIN 초기화')) {
      setPinResetTarget(null);
      return;
    }
    try {
      setIsActionRunning(true);
      await onResetPin(pinResetTarget.id);
      setStatusMessage({
        type: 'success',
        text: `'${pinResetTarget.name}'님의 비밀번호(PIN)가 1234로 초기화되었습니다.`,
      });
      setPinResetTarget(null);
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'PIN 초기화에 실패했습니다.',
      });
    } finally {
      setIsActionRunning(false);
    }
  };

  const handleConfirmDeleteProject = async () => {
    if (!deleteProjectTarget) return;
    if (blockIfDemoMode('프로젝트 삭제')) {
      setDeleteProjectTarget(null);
      return;
    }
    try {
      setIsActionRunning(true);
      await onDeleteProject(deleteProjectTarget.id);
      setDeleteProjectTarget(null);
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || '프로젝트 삭제에 실패했습니다.',
      });
      setDeleteProjectTarget(null);
    } finally {
      setIsActionRunning(false);
    }
  };

  // Unauthorized fallback screen
  if (!isSuperAdmin) {
    return (
      <div className="space-y-8 pb-12">
        <ViewHeader
          id="super-admin-restricted-header"
          title="최고 관리자 콘솔"
          badge="ACCESS RESTRICTED"
          subtitle="전체 프로젝트 및 계정별 권한 범위 총괄 영역"
        />
        <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px] p-10 text-center space-y-5">
          <div className="w-14 h-14 mx-auto bg-[#ECFDF5] border border-[#A7F3D0] text-[#1B4332] dark:bg-[#302422] dark:border-[#F7F4ED]/20 rounded-[6px] flex items-center justify-center dark:text-[#E2C38B]">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="text-[22px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight">
              최고 관리자(SUPER_ADMIN) 전용 페이지입니다
            </h3>
            <p className="text-[15px] text-[#475569] dark:text-[#C7C1B5] leading-relaxed break-keep">
              {currentUser
                ? `현재 로그인된 '${currentUser.name}'(${SHORT_ROLE_LABELS[currentUser.role]}) 계정은 최고 관리자 권한이 없습니다. 프로젝트별 관리자 권한 수정이나 신규 프로젝트 개설은 최고 관리자 계정으로 로그인 후 이용해 주세요.`
                : '현재 게스트 열람 모드입니다. 최고 관리자 계정으로 로그인하면 전체 프로젝트와 팀원 권한 범위를 관리할 수 있습니다.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] rounded-[4px] text-[14px] font-bold transition cursor-pointer whitespace-nowrap"
            >
              최고 관리자 계정 로그인
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('dashboard')}
              className="px-5 py-2.5 bg-white hover:bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/20 rounded-[4px] text-[14px] font-bold transition cursor-pointer whitespace-nowrap"
            >
              프로젝트 대시보드로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12 text-[#0F172A] dark:text-[#F7F4ED]">
      {/* Page Header */}
      <ViewHeader
        id="super-admin-console-header"
        icon={ShieldCheck}
        title="최고 관리자 통합 콘솔"
        badge="SUPER ADMIN"
        subtitle="전체 비전트립 프로젝트 총괄 및 프로젝트별 관리자(Project Admin) 권한 배정"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
              title="콘솔 데이터 새로고침"
              aria-label="콘솔 데이터 새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onTriggerCreateProject}
              className="px-4 py-2 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[14px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{mask('새 프로젝트 개설')}</span>
            </button>
          </div>
        }
      />

      {isDemoMode && (
        <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] dark:bg-[#2B2519] dark:border-[#E2C38B]/40 rounded-[6px] flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
          <span className="text-[#0F172A] dark:text-[#F7F4ED] font-medium">
            <strong className="text-[#B45309] dark:text-[#E2C38B]">데모 체험 모드 (최고 관리자 미리보기)</strong> · 전체 프로젝트 구조와 RBAC 권한 설정 UI를 자유롭게 탐색할 수 있습니다. 실제 저장·삭제·초기화는 실제 로그인 후 동작합니다.
          </span>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-3.5 py-1.5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap"
          >
            실제 최고 관리자 로그인
          </button>
        </div>
      )}

      {/* 4-Column Executive KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6" aria-label="시스템 총괄 지표">
        <div className="p-5 sm:p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px]">
          <span className="text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5] block">전체 프로젝트</span>
          <div className="mt-2 text-[28px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
            {kpis.totalProjects}
            <span className="text-[15px] font-semibold text-[#64748B] dark:text-[#948E82] ml-1">개</span>
          </div>
          <p className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-2">최고 관리자 일괄 제어 가능</p>
        </div>

        <div className="p-5 sm:p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px]">
          <span className="text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5] block">등록 계정 / 팀원</span>
          <div className="mt-2 text-[28px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
            {kpis.totalUsers}
            <span className="text-[15px] font-semibold text-[#64748B] dark:text-[#948E82] ml-1">명</span>
          </div>
          <p className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-2">PBKDF2·HMAC 토큰 인증 연동</p>
        </div>

        <div className="p-5 sm:p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px]">
          <span className="text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5] block">프로젝트별 담당 관리자</span>
          <div className="mt-2 text-[28px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
            {kpis.projectManagers}
            <span className="text-[15px] font-semibold text-[#64748B] dark:text-[#948E82] ml-1">명</span>
          </div>
          <p className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-2">배정된 프로젝트 범위 내 편집 허용</p>
        </div>

        <div className="p-5 sm:p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 shadow-xs dark:shadow-none rounded-[6px]">
          <span className="text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5] block">최고 관리자 (SUPER)</span>
          <div className="mt-2 text-[28px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] font-mono tabular-nums">
            {kpis.superAdmins}
            <span className="text-[15px] font-semibold text-[#64748B] dark:text-[#948E82] ml-1">명</span>
          </div>
          <p className="text-[13px] text-[#64748B] dark:text-[#948E82] mt-2">현재 접속: {currentUser?.name}</p>
        </div>
      </section>

      {/* Console Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 pb-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="최고 관리자 콘솔 섹션">
          <button
            type="button"
            role="tab"
            aria-selected={section === 'projects'}
            onClick={() => setSection('projects')}
            className={`px-4 py-2.5 text-[14px] font-bold rounded-[4px] border transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              section === 'projects'
                ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>전 프로젝트 & 담당 관리자 현황</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={section === 'users'}
            onClick={() => setSection('users')}
            className={`px-4 py-2.5 text-[14px] font-bold rounded-[4px] border transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              section === 'users'
                ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>계정별 프로젝트 범위 & RBAC 권한</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={section === 'security'}
            onClick={() => setSection('security')}
            className={`px-4 py-2.5 text-[14px] font-bold rounded-[4px] border transition cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              section === 'security'
                ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>최고 관리자 계정 & 시스템 초기화</span>
          </button>
        </div>

        {statusMessage && (
          <div
            className={`px-3.5 py-2 text-[13px] font-semibold rounded-[4px] border ${
              statusMessage.type === 'error'
                ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#2D1919] dark:text-[#FCA5A5] dark:border-[#FCA5A5]/40'
                : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-[#172720] dark:text-[#6EE7B7] dark:border-[#6EE7B7]/35'
            }`}
          >
            {statusMessage.text}
          </div>
        )}
      </div>

      {/* SECTION 1: ALL PROJECTS & PROJECT ADMINS MATRIX */}
      {section === 'projects' && (
        <section className="space-y-6" aria-label="전 프로젝트 총괄 목록">
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 overflow-hidden shadow-xs dark:shadow-none">
            {safeProjects.length === 0 ? (
              <div className="py-16 text-center text-[15px] text-[#64748B] dark:text-[#948E82]">
                등록된 프로젝트가 없습니다. 상단의 '새 프로젝트 개설' 버튼을 눌러 생성하세요.
              </div>
            ) : (
              safeProjects.map((project) => {
                const isActive = project.id === activeProjectId;
                const assignedManagers = safeUsers.filter((u) => {
                  if (isUserSuperAdmin(u)) return false;
                  const mappedRole = u.projectRoles?.[project.id];
                  return Boolean(mappedRole && mappedRole !== 'TEAM_MEMBER');
                });

                return (
                  <div
                    key={project.id}
                    className="p-6 hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/50 transition flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5]">
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-[3px] bg-[#ECFDF5] dark:bg-[#E2C38B]/15 text-[#1B4332] dark:text-[#E2C38B] border border-[#A7F3D0] dark:border-[#E2C38B]/40 text-[12px] font-extrabold">
                            현재 작업 중
                          </span>
                        )}
                        <span className="text-[#0F172A] dark:text-[#F7F4ED]">{mask(project.country)}</span>
                        <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">·</span>
                        <span>{project.status}</span>
                        <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">·</span>
                        <span className="font-mono tabular-nums text-[#64748B] dark:text-[#948E82]">
                          {project.startDate} ~ {project.endDate}
                        </span>
                      </div>

                      <h3 className="text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight break-keep">
                        {mask(project.name)}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-[#475569] dark:text-[#C7C1B5] font-mono tabular-nums">
                        <span>거점: <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-sans">{mask(project.destination)}</strong></span>
                        <span>일정 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{project.stats?.totalEvents ?? 0}</strong>건</span>
                        <span>확정팀원 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{project.stats?.confirmedAttendees ?? 0}</strong>/{project.targetAttendeesCount}명</span>
                        <span>예산잔액 <strong className="text-[#1B4332] dark:text-[#E2C38B]">{formatCurrency(project.stats?.currentBudgetBalance ?? 0)}</strong></span>
                      </div>

                      {/* Assigned Project Admins Strip */}
                      <div className="pt-2 flex flex-wrap items-center gap-2 text-[13px]">
                        <span className="font-bold text-[#475569] dark:text-[#C7C1B5]">배정 관리자:</span>
                        {assignedManagers.length === 0 ? (
                          <span className="text-[#64748B] dark:text-[#948E82]">
                            개별 지정 없음 (최고 관리자만 편집 가능)
                          </span>
                        ) : (
                          assignedManagers.map((mgr) => {
                            const projRole = mgr.projectRoles?.[project.id] || mgr.role;
                            return (
                              <button
                                key={mgr.id}
                                type="button"
                                onClick={() => {
                                  setSelectedUserId(mgr.id);
                                  setSection('users');
                                }}
                                className="px-2.5 py-1 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 hover:border-[#1B4332] dark:hover:border-[#E2C38B]/60 text-[#0F172A] dark:text-[#F7F4ED] font-semibold transition cursor-pointer inline-flex items-center gap-1.5"
                                title={`${mgr.name}의 프로젝트 권한 편집`}
                              >
                                <span>{mgr.name}</span>
                                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">·</span>
                                <span className="text-[#1B4332] dark:text-[#E2C38B] text-[12px]">
                                  {SHORT_ROLE_LABELS[projRole]}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Action Group (Strictly Icon-Only per RULE[AGENTS_md] for small icon actions) */}
                    <div className="flex items-center gap-2 shrink-0 self-start lg:self-center">
                      <button
                        type="button"
                        onClick={() => setSection('users')}
                        className="px-3.5 py-2 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#0F172A] dark:text-[#F7F4ED] text-[13px] font-bold transition cursor-pointer whitespace-nowrap"
                      >
                        관리자 배정
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await onActivateProject(project.id);
                          onNavigateTab('dashboard');
                        }}
                        className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] flex items-center justify-center transition cursor-pointer shadow-xs dark:shadow-none"
                        title="이 프로젝트 대시보드 열기"
                        aria-label="이 프로젝트 대시보드 열기"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (blockIfDemoMode('프로젝트 복제')) return;
                          onDuplicateProject(project.id);
                        }}
                        className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 text-[#334155] dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                        title="프로젝트 복제"
                        aria-label="프로젝트 복제"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteProjectTarget(project)}
                        disabled={safeProjects.length <= 1}
                        className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#FEF2F2] dark:hover:bg-[#2D1919] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#FECACA] dark:hover:border-[#FCA5A5]/50 text-[#475569] dark:text-[#C7C1B5] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        title={safeProjects.length <= 1 ? '최소 1개의 프로젝트는 유지되어야 합니다' : '프로젝트 삭제'}
                        aria-label="프로젝트 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* SECTION 2: PER-USER PROJECT SCOPE & GRANULAR PERMISSION MATRIX */}
      {section === 'users' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" aria-label="계정별 프로젝트 권한 설정">
          {/* Left Column: Account Directory */}
          <div className="lg:col-span-4 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden flex flex-col shadow-xs dark:shadow-none">
            <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#948E82]" />
                <input
                  type="text"
                  placeholder="성명, 이메일, 소속 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[14px] text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'ALL' | UserRole)}
                aria-label="역할 필터"
                className="w-full h-9 px-3 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[4px] text-[13px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              >
                <option value="ALL" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">전체 역할 ({safeUsers.length}명)</option>
                <option value="SUPER_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">최고 관리자 (SUPER_ADMIN)</option>
                <option value="PROJECT_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">프로젝트 관리자 (PROJECT_ADMIN)</option>
                <option value="FINANCE_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">재정 / 회계 관리자 (FINANCE_ADMIN)</option>
                <option value="LOGISTICS_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">현장 / 물류 관리자 (LOGISTICS_ADMIN)</option>
                <option value="TEAM_MEMBER" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">일반 팀원 (TEAM_MEMBER)</option>
              </select>
            </div>

            <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 max-h-[600px] overflow-y-auto custom-scrollbar">
              {filteredUsers.map((u) => {
                const isSelected = selectedUser?.id === u.id;
                const userIsSuper = isUserSuperAdmin(u);
                const scopedCount = userIsSuper
                  ? safeProjects.length
                  : Object.values(u.projectRoles || {}).filter((r) => r && r !== 'TEAM_MEMBER').length;

                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserId(u.id);
                      setStatusMessage(null);
                    }}
                    className={`w-full text-left px-4 py-3.5 transition cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] ring-1 ring-inset ring-[#A7F3D0] dark:ring-[#E2C38B]/40'
                        : 'bg-white dark:bg-[#261C1A] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[15px] truncate">{u.name}</span>
                        <span
                          className={`text-[12px] font-mono ${
                            isSelected ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'
                          }`}
                        >
                          {SHORT_ROLE_LABELS[u.role]}
                        </span>
                      </div>
                      <p
                        className={`text-[12.5px] truncate mt-0.5 ${
                          isSelected ? 'text-[#475569] dark:text-[#C7C1B5]' : 'text-[#64748B] dark:text-[#948E82]'
                        }`}
                      >
                        {mask(u.organization)}
                      </p>
                    </div>
                    <span
                      className={`text-[12px] font-mono tabular-nums shrink-0 ${
                        isSelected ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'
                      }`}
                    >
                      {userIsSuper ? '전체' : `${scopedCount}개`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Per-Project Scope & Granular RBAC Matrix */}
          <div className="lg:col-span-8 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 space-y-8 shadow-xs dark:shadow-none">
            {selectedUser ? (
              <>
                {/* User Summary & Quick Controls */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-[22px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">{selectedUser.name}</h3>
                      {isUserSuperAdmin(selectedUser) && (
                        <span className="px-2 py-0.5 bg-[#ECFDF5] dark:bg-[#E2C38B]/15 text-[#1B4332] dark:text-[#E2C38B] border border-[#A7F3D0] dark:border-[#E2C38B]/40 rounded-[3px] text-[12px] font-extrabold">
                          SUPER_ADMIN
                        </span>
                      )}
                    </div>
                    <p className="text-[14px] text-[#475569] dark:text-[#C7C1B5] mt-1">
                      {mask(selectedUser.organization)} · {selectedUser.email} · {selectedUser.phone}
                    </p>
                  </div>

                  {/* Icon-Only Quick Controls per RULE[AGENTS_md] */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (isDemoMode) {
                          setStatusMessage({
                            type: 'error',
                            text: '데모 체험 중에는 상단 역할 전환 바에서 최고 관리자·프로젝트 관리자·참여 멤버 화면을 전환할 수 있습니다.',
                          });
                          return;
                        }
                        onFastSwitch(selectedUser.id);
                      }}
                      disabled={selectedUser.id === currentUser?.id}
                      className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B] text-[#334155] dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                      title={`${selectedUser.name} 계정으로 즉시 전환하여 화면 검증`}
                      aria-label={`${selectedUser.name} 계정으로 즉시 전환`}
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPinResetTarget(selectedUser)}
                      className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B] text-[#334155] dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                      title="비밀번호(PIN) 1234로 초기화"
                      aria-label="비밀번호(PIN) 1234로 초기화"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 1. Primary System Role */}
                <div className="space-y-2">
                  <label className="block text-[14px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                    1. 기본 시스템 역할 (프리셋)
                  </label>
                  <select
                    value={draftRole}
                    onChange={(e) => handleApplyRolePreset(e.target.value as UserRole)}
                    className="w-full h-11 px-3.5 bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 focus:border-[#1B4332] dark:focus:border-[#E2C38B] rounded-[4px] text-[14.5px] font-bold text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none cursor-pointer"
                  >
                    <option value="SUPER_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">최고 관리자 (SUPER_ADMIN · 모든 프로젝트 생성/삭제 및 전역 권한)</option>
                    <option value="PROJECT_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('프로젝트 관리자 (PROJECT_ADMIN · 지정된 프로젝트 일정·팀원·물류 총괄)')}</option>
                    <option value="FINANCE_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('재정/회계 관리자 (FINANCE_ADMIN · 지정된 프로젝트 재정 입출금 전담)')}</option>
                    <option value="LOGISTICS_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('현장/물류 관리자 (LOGISTICS_ADMIN · 지정된 프로젝트 숙소·차량·사역지)')}</option>
                    <option value="TEAM_MEMBER" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('일반 선교 팀원 (TEAM_MEMBER · 전체 프로젝트 열람 및 마이페이지)')}</option>
                  </select>
                </div>

                {/* 2. Per-Project Scope Mapping */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-[14px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                      2. 프로젝트별 관리 범위 배정 (Project-Scoped RBAC)
                    </h4>
                    <span className="text-[13px] text-[#64748B] dark:text-[#948E82]">
                      미배정 프로젝트는 자동으로 열람 전용으로 제한됩니다
                    </span>
                  </div>

                  {draftRole === 'SUPER_ADMIN' ? (
                    <div className="p-4 bg-[#ECFDF5] dark:bg-[#302422] border border-[#A7F3D0] dark:border-[#E2C38B]/40 rounded-[4px] text-[14px] text-[#0F172A] dark:text-[#F7F4ED] leading-relaxed">
                      <strong className="text-[#1B4332] dark:text-[#E2C38B]">최고 관리자(SUPER_ADMIN)</strong> 등급은 모든 프로젝트({safeProjects.length}개)에 대한 생성·복제·삭제 및 전체 운영 제어 권한이 자동으로 적용됩니다.
                    </div>
                  ) : (
                    <div className="border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[4px] divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 overflow-hidden">
                      {safeProjects.map((proj) => {
                        const mapped = draftProjectRoles[proj.id] || 'NONE';
                        const isAssigned = mapped !== 'NONE';

                        return (
                          <div
                            key={proj.id}
                            className={`px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              isAssigned ? 'bg-[#ECFDF5]/60 dark:bg-[#302422]' : 'bg-white dark:bg-[#261C1A]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[14.5px] font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                                {mask(proj.name)}
                              </p>
                              <p className="text-[12.5px] text-[#64748B] dark:text-[#948E82] font-mono tabular-nums mt-0.5">
                                {mask(proj.country)} · {proj.startDate} ~ {proj.endDate}
                              </p>
                            </div>

                            <select
                              value={mapped}
                              onChange={(e) =>
                                handleChangeProjectRole(proj.id, e.target.value as UserRole | 'NONE')
                              }
                              aria-label={`${proj.name} 프로젝트 역할 선택`}
                              className={`h-9 px-3 rounded-[4px] border text-[13px] font-bold focus:outline-none cursor-pointer shrink-0 ${
                                isAssigned
                                  ? 'bg-[#ECFDF5] text-[#1B4332] border-[#A7F3D0] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/50'
                                  : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18'
                              }`}
                            >
                              <option value="NONE" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미배정 (열람 전용)</option>
                              <option value="PROJECT_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">프로젝트 관리자 (총괄)</option>
                              <option value="FINANCE_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">회계 / 재정 관리자</option>
                              <option value="LOGISTICS_ADMIN" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">현장 / 물류 관리자</option>
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 3. Granular Capability Matrix */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-[14px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                      3. 세부 기능별 접근 권한 (배정된 프로젝트 내 적용)
                    </h4>
                    <span className="text-[13px] text-[#64748B] dark:text-[#948E82]">
                      체크된 기능만 편집·등록 API 호출이 허용됩니다
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PERMISSION_DEFINITIONS.map((perm) => {
                      const isChecked = Boolean(draftPermissions[perm.key]);
                      const isLockedSuper = perm.superAdminOnly && draftRole !== 'SUPER_ADMIN';

                      return (
                        <label
                          key={perm.key}
                          className={`p-3.5 rounded-[4px] border flex items-start justify-between gap-3 transition select-none ${
                            isLockedSuper
                              ? 'bg-[#F8FAFC] dark:bg-[#211715] border-[#E2E8F0] dark:border-[#F7F4ED]/10 opacity-55 cursor-not-allowed'
                              : isChecked
                              ? 'bg-[#ECFDF5]/60 dark:bg-[#302422] border-[#A7F3D0] dark:border-[#E2C38B]/50 cursor-pointer'
                              : 'bg-white dark:bg-[#261C1A] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/70 border-[#E2E8F0] dark:border-[#F7F4ED]/16 cursor-pointer'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="text-[14px] font-bold text-[#0F172A] dark:text-[#F7F4ED] block">
                              {mask(perm.label)}
                            </span>
                            <span className="text-[12.5px] text-[#475569] dark:text-[#C7C1B5] block mt-0.5 leading-snug">
                              {perm.description}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isLockedSuper}
                            onChange={() => handleTogglePermission(perm.key)}
                            className="w-4 h-4 mt-1 accent-[#1B4332] dark:accent-[#E2C38B] shrink-0"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Save Footer Bar */}
                <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-[13px] text-[#64748B] dark:text-[#948E82]">
                    저장 즉시 서버 RBAC 미들웨어와 클라이언트 UI에 동시 반영됩니다.
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveUserPermissions}
                    disabled={isSaving}
                    className="px-6 py-2.5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[14px] font-extrabold transition cursor-pointer inline-flex items-center gap-2 disabled:opacity-50 whitespace-nowrap shadow-xs dark:shadow-none"
                  >
                    <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
                    <span>권한 및 프로젝트 범위 저장</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="py-16 text-center text-[15px] text-[#64748B] dark:text-[#948E82]">
                좌측 목록에서 계정을 선택하세요.
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 3: SYSTEM SECURITY & SEED RESTORATION */}
      {section === 'security' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-label="최고 관리자 보안 및 초기화">
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 space-y-5 flex flex-col justify-between shadow-xs dark:shadow-none">
            <div className="space-y-3">
              <h3 className="text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">최고 관리자 계정 및 비밀번호 설정</h3>
              <p className="text-[14.5px] text-[#475569] dark:text-[#C7C1B5] leading-relaxed break-keep">
                최고 관리자 성명, 공식 이메일, 소속 및 마스터 비밀번호를 변경합니다. 최고 관리자는 시스템 내 유일한 전역 권한을 보유합니다.
              </p>
              <div className="p-4 bg-[#F8FAFC] dark:bg-[#302422] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 rounded-[4px] text-[14px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#948E82]">현재 최고 관리자</span>
                  <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{currentUser?.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#948E82]">계정 이메일</span>
                  <span className="font-mono text-[#0F172A] dark:text-[#F7F4ED]">{currentUser?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-[#948E82]">소속</span>
                  <span className="text-[#0F172A] dark:text-[#F7F4ED]">{mask(currentUser?.organization || '')}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenSuperAdminRegister}
                className="px-5 py-2.5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[14px] font-bold transition cursor-pointer whitespace-nowrap shadow-xs dark:shadow-none"
              >
                최고 관리자 계정 정보 수정
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#B91C1C] dark:border-t-[#FCA5A5]/70 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 space-y-5 flex flex-col justify-between shadow-xs dark:shadow-none">
            <div className="space-y-3">
              <h3 className="text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">초기 샘플 데이터 복원</h3>
              <p className="text-[14.5px] text-[#475569] dark:text-[#C7C1B5] leading-relaxed break-keep">
                모든 프로젝트(발리·치앙마이·캄보디아), 사역 일정, 팀원, 재정 및 권한 설정을 초기 샘플 데이터로 복원합니다. 시연 전 데이터 정리 시 사용할 수 있습니다.
              </p>
              <div className="p-4 bg-[#FEF2F2] dark:bg-[#2D1919] border border-[#FECACA] dark:border-[#FCA5A5]/40 rounded-[4px] text-[13.5px] text-[#B91C1C] dark:text-[#FCA5A5] font-semibold leading-relaxed">
                주의: 초기화 실행 시 새로 추가하거나 수정한 프로젝트·일정·권한 배정 내역이 초기 시드 상태로 되돌아갑니다.
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  if (blockIfDemoMode('초기 샘플 데이터 복원')) return;
                  onResetData();
                }}
                disabled={isResetting}
                className="px-5 py-2.5 rounded-[4px] bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white dark:bg-[#2D1919] dark:hover:bg-[#FCA5A5] dark:text-[#FCA5A5] dark:hover:text-[#1A1110] border border-[#FECACA] dark:border-[#FCA5A5]/45 text-[14px] font-bold transition cursor-pointer inline-flex items-center gap-2 disabled:opacity-40 whitespace-nowrap"
              >
                <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
                <span>초기 샘플 데이터 복원 실행</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Confirm PIN Reset Modal */}
      <BaseModal
        isOpen={Boolean(pinResetTarget)}
        onClose={() => !isActionRunning && setPinResetTarget(null)}
        size="sm"
        preventClose={isActionRunning}
        icon={<Key className="w-4 h-4" />}
        title="비밀번호(PIN) 초기화 확인"
        subtitle="기본값(1234)으로 즉시 재설정됩니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setPinResetTarget(null)}
              disabled={isActionRunning}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="primary"
              onClick={handleConfirmResetPin}
              disabled={isActionRunning}
              icon={<Check className={`w-4 h-4 ${isActionRunning ? 'animate-spin' : ''}`} />}
              label="1234로 초기화 확인"
            />
          </>
        }
      >
        <p className="text-sm text-[#475569] dark:text-[#C7C1B5] leading-relaxed">
          <strong className="text-[#0F172A] dark:text-[#F7F4ED]">'{pinResetTarget?.name}'</strong> 계정의 로그인 PIN을{' '}
          <code className="px-1.5 py-0.5 bg-[#F1F5F9] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded font-mono font-bold text-[#1B4332] dark:text-[#E2C38B]">
            1234
          </code>
          로 초기화하시겠습니까?
        </p>
      </BaseModal>

      {/* Confirm Delete Project Modal */}
      <BaseModal
        isOpen={Boolean(deleteProjectTarget)}
        onClose={() => !isActionRunning && setDeleteProjectTarget(null)}
        size="sm"
        preventClose={isActionRunning}
        icon={<Trash2 className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />}
        title="비전트립 프로젝트 삭제 확인"
        subtitle="해당 프로젝트의 모든 일정·팀원·재정 데이터가 함께 삭제됩니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setDeleteProjectTarget(null)}
              disabled={isActionRunning}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="danger"
              onClick={handleConfirmDeleteProject}
              disabled={isActionRunning}
              icon={<Trash2 className="w-4 h-4" />}
              label="프로젝트 영구 삭제"
            />
          </>
        }
      >
        <p className="text-sm text-[#475569] dark:text-[#C7C1B5] leading-relaxed">
          정말로 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">'{deleteProjectTarget?.name}'</strong> 프로젝트를 삭제하시겠습니까?
          이 작업은 되돌릴 수 없습니다.
        </p>
      </BaseModal>
    </div>
  );
}
