import { useState, useMemo, useEffect } from 'react';
import {
  ShieldCheck,
  FolderKanban,
  Users,
  Settings,
  Plus,
  Copy,
  Trash2,
  Search,
  Key,
  Save,
  UserCheck,
  RotateCcw,
  Lock,
  Check,
  X,
  RefreshCw,
  KeyRound,
  Calendar,
  List,
  Pencil,
  Wallet,
  UserCog,
} from 'lucide-react';
import {
  UserAccount,
  UserPermissions,
  UserRole,
  ProjectRole,
  ProjectMembership,
  VisionTripProject,
  MultiProjectCalendarEntry,
  MainTabType,
} from '../types';
import { ProjectWithStats } from '../services/api';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import { ViewHeader } from './ViewHeader';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { ViTAMultiProjectCalendar } from './ViTAMultiProjectCalendar';
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DEFINITIONS,
  ROLE_LABELS,
  SHORT_ROLE_LABELS,
  isUserSuperAdmin,
} from '../utils/permissions';
import { formatCurrency } from '../utils/format';
import {
  formatDateRangeDot,
  getEffectiveProjectStatus,
  getProjectColor,
} from '../utils/projectShowcase';

interface SuperAdminViewProps {
  currentUser: UserAccount | null;
  users: (UserAccount & {
    assignedEventsCount?: number;
    assignedTasksCount?: number;
  })[];
  projects: ProjectWithStats[];
  projectMemberships?: ProjectMembership[];
  allProjectsCalendar?: MultiProjectCalendarEntry[];
  activeProjectId: string;
  onActivateProject: (id: string) => Promise<void>;
  onNavigateTab: (tab: MainTabType) => void;
  onTriggerCreateProject: () => void;
  onCreateProject?: (
    data: Partial<VisionTripProject>,
    copyFromActive?: boolean,
    activateNow?: boolean
  ) => Promise<void>;
  onUpdateProject?: (id: string, updates: Partial<VisionTripProject>) => Promise<void>;
  triggerCreateModal?: boolean;
  onResetTriggerCreate?: () => void;
  onDuplicateProject: (id: string, customName?: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onUpdatePermissions: (
    userId: string,
    role: UserRole,
    permissions?: Partial<UserPermissions>,
    projectRoles?: Record<string, ProjectRole>,
    managedProjectIds?: string[]
  ) => Promise<void>;
  onResetPin: (userId: string) => Promise<{ temporaryPin?: string; message?: string } | void>;
  onFastSwitch: (userId: string) => Promise<void>;
  onOpenSuperAdminRegister: () => void;
  onResetData: () => void;
  isResetting?: boolean;
  onRefresh: () => Promise<void>;
  onOpenLogin: () => void;
  isDemoMode?: boolean;
}

function getPermissionPreset(role: UserRole, projectRoles?: Record<string, ProjectRole>): UserPermissions {
  if (role === 'SUPER_ADMIN') return { ...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN };
  const managesAny = Object.values(projectRoles || {}).some((r) => r === 'PROJECT_ADMIN');
  return { ...DEFAULT_ROLE_PERMISSIONS[managesAny ? 'PROJECT_ADMIN' : 'MEMBER'] };
}

type ConsoleSection = 'projects' | 'users' | 'security';

export function SuperAdminView({
  currentUser,
  users = [],
  projects = [],
  projectMemberships = [],
  allProjectsCalendar = [],
  activeProjectId,
  onActivateProject,
  onNavigateTab,
  onTriggerCreateProject,
  onCreateProject,
  onUpdateProject,
  triggerCreateModal = false,
  onResetTriggerCreate,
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
  const [projectsViewMode, setProjectsViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [copiedCodeProjectId, setCopiedCodeProjectId] = useState<string | null>(null);

  // Editable permission draft state for selected user
  const [draftRole, setDraftRole] = useState<UserRole>('USER');
  const [draftPermissions, setDraftPermissions] = useState<UserPermissions>({
    ...DEFAULT_ROLE_PERMISSIONS.MEMBER,
  });
  const [draftProjectRoles, setDraftProjectRoles] = useState<Record<string, ProjectRole>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Stacked confirmation & Project Create/Edit modals
  const [pinResetTarget, setPinResetTarget] = useState<UserAccount | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<VisionTripProject | null>(null);
  const [isActionRunning, setIsActionRunning] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmittingProject, setIsSubmittingProject] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createCountry, setCreateCountry] = useState('인도네시아');
  const [createDestination, setCreateDestination] = useState('');
  const [createTargetGroup, setCreateTargetGroup] = useState('청년선교부');
  const [createStartDate, setCreateStartDate] = useState('');
  const [createEndDate, setCreateEndDate] = useState('');
  const [createLeaderName, setCreateLeaderName] = useState('');
  const [createLeaderContact, setCreateLeaderContact] = useState('');
  const [createTheme, setCreateTheme] = useState('');
  const [createDescription, setCreateDescription] = useState('');
  const [createCopyActive, setCreateCopyActive] = useState(false);

  const [editProjectTarget, setEditProjectTarget] = useState<VisionTripProject | null>(null);
  const [editName, setEditName] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editStatus, setEditStatus] = useState<VisionTripProject['status']>('준비중');
  const [editDestination, setEditDestination] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editLeaderName, setEditLeaderName] = useState('');
  const [editLeaderContact, setEditLeaderContact] = useState('');
  const [editTargetAttendees, setEditTargetAttendees] = useState(15);
  const [editEstimatedBudget, setEditEstimatedBudget] = useState(15000000);
  const [editTheme, setEditTheme] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    if (triggerCreateModal) {
      setIsCreateModalOpen(true);
      onResetTriggerCreate?.();
    }
  }, [triggerCreateModal, onResetTriggerCreate]);

  const safeUsers = useMemo(() => (Array.isArray(users) ? users : []), [users]);
  const safeProjects = useMemo(() => (Array.isArray(projects) ? projects : []), [projects]);
  const safeMemberships = useMemo(
    () => (Array.isArray(projectMemberships) ? projectMemberships : []),
    [projectMemberships]
  );

  const normalizedCalendarEntries = useMemo<MultiProjectCalendarEntry[]>(() => {
    if (allProjectsCalendar && allProjectsCalendar.length > 0) {
      return allProjectsCalendar;
    }
    return safeProjects.map((p) => ({
      project: p,
      events: [],
    }));
  }, [allProjectsCalendar, safeProjects]);

  const selectedUser = useMemo(
    () => safeUsers.find((u) => u.id === selectedUserId) || safeUsers[0] || null,
    [safeUsers, selectedUserId]
  );

  // Sync draft state when selected user changes
  useEffect(() => {
    if (!selectedUser) return;
    setDraftRole(selectedUser.role);
    setDraftPermissions({
      ...getPermissionPreset(selectedUser.role, selectedUser.projectRoles),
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
        (ROLE_LABELS[u.role] || u.role).toLowerCase().includes(q)
      );
    });
  }, [safeUsers, searchTerm, roleFilter]);

  const kpis = useMemo(() => {
    const superAdmins = safeUsers.filter((u) => isUserSuperAdmin(u)).length;
    const projectManagers = safeUsers.filter((u) => {
      if (isUserSuperAdmin(u)) return false;
      const hasMembershipAdmin = safeMemberships.some(
        (m) => m.userId === u.id && m.projectRole === 'PROJECT_ADMIN'
      );
      const hasMappedAdmin = Object.values(u.projectRoles || {}).some(
        (r) => r === 'PROJECT_ADMIN'
      );
      return hasMembershipAdmin || hasMappedAdmin;
    }).length;

    const totalConfirmed = safeProjects.reduce(
      (sum, p) => sum + (p.stats?.confirmedAttendees ?? 0),
      0
    );
    const totalTarget = safeProjects.reduce(
      (sum, p) => sum + (p.targetAttendeesCount ?? 0),
      0
    );
    const totalEvents = safeProjects.reduce(
      (sum, p) => sum + (p.stats?.totalEvents ?? 0),
      0
    );
    const totalBalance = safeProjects.reduce(
      (sum, p) => sum + (p.stats?.currentBudgetBalance ?? 0),
      0
    );
    const activeTripCount = safeProjects.filter((p) => {
      const effectiveStatus = getEffectiveProjectStatus(p);
      return effectiveStatus === '진행중' || effectiveStatus === '준비중';
    }).length;

    return {
      totalProjects: safeProjects.length,
      activeTripCount,
      totalUsers: safeUsers.length,
      totalConfirmed,
      totalTarget,
      totalEvents,
      totalBalance,
      projectManagers,
      superAdmins,
    };
  }, [safeProjects, safeUsers, safeMemberships]);

  const handleApplyRolePreset = (newRole: UserRole) => {
    setDraftRole(newRole);
    setDraftPermissions(getPermissionPreset(newRole, draftProjectRoles));
    setStatusMessage(null);
  };

  const handleTogglePermission = (key: keyof UserPermissions) => {
    if (key === 'canManageProjects' && draftRole !== 'SUPER_ADMIN') {
      setStatusMessage({
        type: 'error',
        text: '프로젝트 생성·수정·삭제 권한은 관리자(SUPER_ADMIN) 역할에만 부여됩니다.',
      });
      return;
    }
    setDraftPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setStatusMessage(null);
  };

  const handleChangeProjectRole = (projectId: string, assignedRole: ProjectRole | 'NONE') => {
    setDraftProjectRoles((prev) => {
      const next = { ...prev };
      if (assignedRole === 'NONE') {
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
      text: `데모 체험 모드에서는 '${actionLabel}' 변경이 서버에 저장되지 않습니다. 실제 관리자 계정으로 로그인해 주세요.`,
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
              .filter(([, r]) => r === 'PROJECT_ADMIN')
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
      const res = await onResetPin(pinResetTarget.id);
      const pinText = res && res.temporaryPin ? `임시 PIN: ${res.temporaryPin}` : '임시 PIN이 재발급되었습니다';
      setStatusMessage({
        type: 'success',
        text: `'${pinResetTarget.name}'님의 ${pinText}. 로그인 후 즉시 변경하도록 안내해 주세요.`,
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

  const handleCopyInviteCode = async (projectId: string, inviteCode: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteCode);
      }
      setCopiedCodeProjectId(projectId);
      setStatusMessage({
        type: 'success',
        text: `초대 참여 코드(${inviteCode})가 클립보드에 복사되었습니다.`,
      });
      window.setTimeout(() => {
        setCopiedCodeProjectId((curr) => (curr === projectId ? null : curr));
      }, 2000);
    } catch {
      setStatusMessage({
        type: 'success',
        text: `프로젝트 참여 코드: ${inviteCode}`,
      });
    }
  };

  const handleOpenEditProject = (project: VisionTripProject) => {
    setEditProjectTarget(project);
    setEditName(project.name || '');
    setEditCountry(project.country || '');
    setEditStatus(project.status || '준비중');
    setEditDestination(project.destination || '');
    setEditStartDate(project.startDate || '');
    setEditEndDate(project.endDate || '');
    setEditLeaderName(project.leaderName || '');
    setEditLeaderContact(project.leaderContact || '');
    setEditTargetAttendees(project.targetAttendeesCount || 15);
    setEditEstimatedBudget(project.estimatedBudget || 0);
    setEditTheme(project.theme || '');
    setEditDescription(project.description || '');
  };

  const handleSaveEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProjectTarget || !onUpdateProject) return;
    if (blockIfDemoMode('프로젝트 정보 수정')) {
      setEditProjectTarget(null);
      return;
    }
    try {
      setIsSubmittingProject(true);
      await onUpdateProject(editProjectTarget.id, {
        name: editName.trim(),
        country: editCountry.trim(),
        status: editStatus,
        destination: editDestination.trim(),
        startDate: editStartDate,
        endDate: editEndDate,
        leaderName: editLeaderName.trim(),
        leaderContact: editLeaderContact.trim(),
        targetAttendeesCount: Number(editTargetAttendees) || 0,
        estimatedBudget: Number(editEstimatedBudget) || 0,
        theme: editTheme.trim(),
        description: editDescription.trim(),
      });
      setStatusMessage({
        type: 'success',
        text: `'${editName.trim()}' 프로젝트 정보가 저장되었습니다.`,
      });
      setEditProjectTarget(null);
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || '프로젝트 수정 중 오류가 발생했습니다.',
      });
    } finally {
      setIsSubmittingProject(false);
    }
  };

  const handleSaveCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) return;
    if (!onCreateProject) {
      setIsCreateModalOpen(false);
      onTriggerCreateProject();
      return;
    }
    if (blockIfDemoMode('신규 프로젝트 등록')) {
      setIsCreateModalOpen(false);
      return;
    }
    try {
      setIsSubmittingProject(true);
      await onCreateProject(
        {
          name: createName.trim(),
          country: createCountry.trim(),
          destination: createDestination.trim(),
          targetGroup: createTargetGroup.trim(),
          startDate: createStartDate,
          endDate: createEndDate,
          leaderName: createLeaderName.trim(),
          leaderContact: createLeaderContact.trim(),
          theme: createTheme.trim(),
          description: createDescription.trim(),
          status: '준비중',
          targetAttendeesCount: 15,
          estimatedBudget: 15000000,
        },
        createCopyActive,
        true
      );
      setStatusMessage({
        type: 'success',
        text: `'${createName.trim()}' 비전트립 프로젝트가 개설되었습니다.`,
      });
      setIsCreateModalOpen(false);
      setCreateName('');
      setCreateDestination('');
      setCreateLeaderName('');
      setCreateLeaderContact('');
      setCreateTheme('');
      setCreateDescription('');
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || '프로젝트 생성 중 오류가 발생했습니다.',
      });
    } finally {
      setIsSubmittingProject(false);
    }
  };

  const handleSelectProjectAndJump = async (projectId: string, tab: MainTabType) => {
    if (projectId && projectId !== activeProjectId) {
      await onActivateProject(projectId);
    }
    onNavigateTab(tab === 'dashboard' ? 'schedule' : tab);
  };

  // Unauthorized fallback screen
  if (!isSuperAdmin) {
    return (
      <div className="space-y-8 pb-12">
        <ViewHeader
          id="super-admin-restricted-header"
          title="통합 콘솔"
          badge="ACCESS RESTRICTED"
          subtitle="전체 프로젝트 및 계정별 권한 범위 관리 영역"
        />
        <div className="bg-surface border-t-2 border-t-accent border border-line shadow-xs dark:shadow-none rounded-[6px] p-10 text-center space-y-5">
          <div className="w-14 h-14 mx-auto bg-accent-soft border border-accent-soft-border text-accent dark:bg-elevated dark:border-line-strong rounded-[6px] flex items-center justify-center dark:text-accent">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="text-[22px] font-extrabold text-ink tracking-tight">
              관리자(SUPER_ADMIN) 전용 페이지입니다
            </h3>
            <p className="text-[15px] text-ink-secondary leading-relaxed break-keep">
              {currentUser
                ? `현재 로그인된 '${currentUser.name}'(${SHORT_ROLE_LABELS[currentUser.role]}) 계정은 관리자 권한이 없습니다. 팀 리더 권한 수정이나 신규 프로젝트 개설은 관리자 계정으로 로그인 후 이용해 주세요.`
                : '현재 게스트 열람 모드입니다. 관리자 계정으로 로그인하면 전체 프로젝트와 팀원 권한 범위를 관리할 수 있습니다.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-accent-ink rounded-[4px] text-[14px] font-bold transition cursor-pointer whitespace-nowrap"
            >
              관리자 계정 로그인
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('dashboard')}
              className="px-5 py-2.5 bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong rounded-[4px] text-[14px] font-bold transition cursor-pointer whitespace-nowrap"
            >
              프로젝트 대시보드로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 text-ink">
      {/* Minimalist Page Header */}
      <ViewHeader
        id="super-admin-console-header"
        icon={ShieldCheck}
        title="통합 콘솔"
        subtitle="교회·단체의 모든 비전트립 현황, 통합 캘린더 및 프로젝트별 권한 관리"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="통합 콘솔 섹션">
              <button
                type="button"
                role="tab"
                aria-selected={section === 'projects'}
                onClick={() => setSection('projects')}
                title="전체 비전트립"
                aria-label="전체 비전트립"
                className={`w-9 h-9 rounded-[4px] border transition cursor-pointer inline-flex items-center justify-center ${
                  section === 'projects'
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-white text-ink-secondary border-line-strong hover:text-ink hover:bg-sub dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:text-ink dark:hover:bg-surface-hover-strong'
                }`}
              >
                <FolderKanban className="w-4 h-4" />
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={section === 'users'}
                onClick={() => setSection('users')}
                title="계정 · 권한 관리"
                aria-label="계정 · 권한 관리"
                className={`w-9 h-9 rounded-[4px] border transition cursor-pointer inline-flex items-center justify-center ${
                  section === 'users'
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-white text-ink-secondary border-line-strong hover:text-ink hover:bg-sub dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:text-ink dark:hover:bg-surface-hover-strong'
                }`}
              >
                <Users className="w-4 h-4" />
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={section === 'security'}
                onClick={() => setSection('security')}
                title="시스템 설정"
                aria-label="시스템 설정"
                className={`w-9 h-9 rounded-[4px] border transition cursor-pointer inline-flex items-center justify-center ${
                  section === 'security'
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-white text-ink-secondary border-line-strong hover:text-ink hover:bg-sub dark:bg-elevated dark:text-ink-secondary dark:border-line-strong dark:hover:text-ink dark:hover:bg-surface-hover-strong'
                }`}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>

            <span className="h-5 w-px bg-line mx-0.5 hidden sm:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={onRefresh}
              className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong text-ink-secondary hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink flex items-center justify-center transition cursor-pointer shrink-0"
              title="콘솔 데이터 새로고침"
              aria-label="콘솔 데이터 새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                onCreateProject ? setIsCreateModalOpen(true) : onTriggerCreateProject()
              }
              className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-center transition cursor-pointer shrink-0"
              title={mask('새 프로젝트 개설')}
              aria-label={mask('새 프로젝트 개설')}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Slim 4-Column Executive KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="교회·단체 비전트립 통합 지표">
        <div className="px-4 py-3.5 bg-surface border border-line rounded-[6px] flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] font-bold text-ink-secondary">비전트립</span>
          <div className="text-[22px] font-extrabold text-ink font-mono tabular-nums">
            {kpis.totalProjects}
            <span className="text-[12px] font-semibold text-ink-muted ml-1">
              개 (진행 {kpis.activeTripCount})
            </span>
          </div>
        </div>

        <div className="px-4 py-3.5 bg-surface border border-line rounded-[6px] flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] font-bold text-ink-secondary">파송 인원</span>
          <div className="text-[22px] font-extrabold text-ink font-mono tabular-nums">
            {kpis.totalConfirmed}
            <span className="text-[12px] font-semibold text-ink-muted ml-1">
              / {kpis.totalTarget}명
            </span>
          </div>
        </div>

        <div className="px-4 py-3.5 bg-surface border border-line rounded-[6px] flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] font-bold text-ink-secondary">통합 잔액</span>
          <div className="text-[19px] sm:text-[21px] font-extrabold text-accent font-mono tabular-nums truncate">
            {formatCurrency(kpis.totalBalance)}
          </div>
        </div>

        <div className="px-4 py-3.5 bg-surface border border-line rounded-[6px] flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] font-bold text-ink-secondary">팀 리더 · 관리자</span>
          <div className="text-[22px] font-extrabold text-ink font-mono tabular-nums">
            {kpis.projectManagers}
            <span className="text-[12px] font-semibold text-ink-muted ml-1">
              / {kpis.superAdmins}명
            </span>
          </div>
        </div>
      </section>

      {/* View Toggle & Status Message Bar */}
      {(section === 'projects' || statusMessage) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {statusMessage && (
              <div
                className={`px-3 py-1.5 text-[12.5px] font-semibold rounded-[4px] border ${
                  statusMessage.type === 'error'
                    ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-status-coral-soft dark:text-[#FCA5A5] dark:border-[#FCA5A5]/40'
                    : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-status-emerald-soft dark:text-[#6EE7B7] dark:border-[#6EE7B7]/35'
                }`}
              >
                {statusMessage.text}
              </div>
            )}
          </div>

          {section === 'projects' && (
            <div className="inline-flex items-center p-1 rounded-[5px] bg-elevated border border-line gap-1 ml-auto" role="group" aria-label="보기 전환">
              <button
                type="button"
                onClick={() => setProjectsViewMode('list')}
                title="목록 보기"
                aria-label="목록 보기"
                aria-pressed={projectsViewMode === 'list'}
                className={`w-8 h-8 rounded-[4px] transition cursor-pointer inline-flex items-center justify-center ${
                  projectsViewMode === 'list'
                    ? 'bg-accent text-accent-ink'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setProjectsViewMode('calendar')}
                title="통합 캘린더"
                aria-label="통합 캘린더"
                aria-pressed={projectsViewMode === 'calendar'}
                className={`w-8 h-8 rounded-[4px] transition cursor-pointer inline-flex items-center justify-center ${
                  projectsViewMode === 'calendar'
                    ? 'bg-accent text-accent-ink'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* SECTION 1: ALL VISION TRIPS (TOGGLED BETWEEN COMPACT DIRECTORY LIST & INTEGRATED CALENDAR) */}
      {section === 'projects' && (
        <div>
          {projectsViewMode === 'list' ? (
            <section className="space-y-3" aria-label="전체 비전트립 프로젝트 목록">
              <div className="bg-surface border border-line rounded-[6px] divide-y divide-line overflow-hidden shadow-xs dark:shadow-none">
                {safeProjects.length === 0 ? (
                  <div className="py-14 text-center text-[14.5px] text-ink-muted">
                    등록된 프로젝트가 없습니다. 상단의 '새 프로젝트 개설' 버튼을 눌러 생성하세요.
                  </div>
                ) : (
                  safeProjects.map((project, idx) => {
                    const isActive = project.id === activeProjectId;
                    const projColor = getProjectColor(idx);
                    const projMemberships = safeMemberships.filter((m) => m.projectId === project.id);
                    const assignedManagers = safeUsers.filter((u) => {
                      if (isUserSuperAdmin(u)) return false;
                      const mem = projMemberships.find((m) => m.userId === u.id);
                      if (mem) return mem.projectRole === 'PROJECT_ADMIN';
                      return u.projectRoles?.[project.id] === 'PROJECT_ADMIN';
                    });

                    return (
                      <div
                        key={project.id}
                        className={`px-4 py-3.5 sm:px-5 sm:py-4 hover:bg-surface-hover transition flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 ${
                          isActive ? 'bg-accent-soft/20 dark:bg-elevated/35' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-bold text-ink-secondary">
                            <span className="inline-flex items-center gap-1.5 text-ink">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: projColor.dot }}
                                aria-hidden="true"
                              />
                              <span>{mask(project.country)}</span>
                            </span>
                            <span aria-hidden="true" className="text-ink-muted">·</span>
                            <span className="font-mono tabular-nums text-ink-muted">
                              {formatDateRangeDot(project.startDate, project.endDate)}
                            </span>
                            {project.inviteCode && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] bg-accent-soft text-accent border border-accent-soft-border font-mono text-[11.5px] font-extrabold">
                                <span>{project.inviteCode}</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyInviteCode(project.id, project.inviteCode)}
                                  title={`참여 코드 ${project.inviteCode} 복사`}
                                  aria-label={`참여 코드 ${project.inviteCode} 복사`}
                                  className="w-4 h-4 rounded-[2px] hover:bg-accent hover:text-accent-ink flex items-center justify-center transition cursor-pointer"
                                >
                                  {copiedCodeProjectId === project.id ? (
                                    <Check className="w-3 h-3" />
                                  ) : (
                                    <KeyRound className="w-3 h-3" />
                                  )}
                                </button>
                              </span>
                            )}
                            {isActive && (
                              <span className="px-1.5 py-0.5 rounded-[3px] bg-accent text-accent-ink text-[11px] font-bold">
                                선택됨
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <h3 className="text-[17px] font-extrabold text-ink tracking-tight break-keep">
                              {mask(project.name)}
                            </h3>
                            <span className="text-[12.5px] text-ink-secondary font-mono tabular-nums">
                              일정 {project.stats?.totalEvents ?? 0} · 확정 {project.stats?.confirmedAttendees ?? 0}/{project.targetAttendeesCount}명 · 잔액{' '}
                              <strong className="text-accent">{formatCurrency(project.stats?.currentBudgetBalance ?? 0)}</strong>
                              {' · '}
                              팀 리더:{' '}
                              <strong className="text-ink font-sans">
                                {assignedManagers.length > 0
                                  ? assignedManagers.map((m) => m.name).join(', ')
                                  : '미지정'}
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* Operational Quick Jumps & Icon-Only Actions */}
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-start lg:self-center">
                          <div className="inline-flex items-center rounded-[4px] border border-line-strong bg-elevated overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleSelectProjectAndJump(project.id, 'schedule')}
                              className="w-8 h-8 flex items-center justify-center text-ink-secondary hover:bg-accent hover:text-accent-ink transition cursor-pointer"
                              title="사역 일정 관리"
                              aria-label="사역 일정 관리"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectProjectAndJump(project.id, 'attendees')}
                              className="w-8 h-8 flex items-center justify-center text-ink-secondary border-l border-line-strong hover:bg-accent hover:text-accent-ink transition cursor-pointer"
                              title="팀원 관리"
                              aria-label="팀원 관리"
                            >
                              <Users className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectProjectAndJump(project.id, 'budget')}
                              className="w-8 h-8 flex items-center justify-center text-ink-secondary border-l border-line-strong hover:bg-accent hover:text-accent-ink transition cursor-pointer"
                              title="선교 재정 관리"
                              aria-label="선교 재정 관리"
                            >
                              <Wallet className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (assignedManagers[0]) setSelectedUserId(assignedManagers[0].id);
                              setSection('users');
                            }}
                            className="w-8 h-8 rounded-[4px] bg-elevated hover:bg-surface-hover-strong border border-line-strong hover:border-accent text-ink-secondary dark:text-ink flex items-center justify-center transition cursor-pointer"
                            title="팀 리더 및 권한 배정"
                            aria-label="팀 리더 및 권한 배정"
                          >
                            <UserCog className="w-3.5 h-3.5" />
                          </button>

                          {onUpdateProject && (
                            <button
                              type="button"
                              onClick={() => handleOpenEditProject(project)}
                              className="w-8 h-8 rounded-[4px] bg-elevated hover:bg-surface-hover-strong border border-line-strong hover:border-accent text-ink-secondary dark:text-ink flex items-center justify-center transition cursor-pointer"
                              title="프로젝트 정보 수정"
                              aria-label="프로젝트 정보 수정"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (blockIfDemoMode('프로젝트 복제')) return;
                              onDuplicateProject(project.id);
                            }}
                            className="w-8 h-8 rounded-[4px] bg-elevated hover:bg-surface-hover-strong border border-line-strong text-ink-secondary dark:text-ink flex items-center justify-center transition cursor-pointer"
                            title="프로젝트 복제"
                            aria-label="프로젝트 복제"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteProjectTarget(project)}
                            disabled={safeProjects.length <= 1}
                            className="w-8 h-8 rounded-[4px] bg-elevated hover:bg-[#FEF2F2] dark:hover:bg-[#271517] border border-line-strong hover:border-[#FECACA] dark:hover:border-[#FCA5A5]/50 text-ink-secondary hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            title={safeProjects.length <= 1 ? '최소 1개의 프로젝트는 유지되어야 합니다' : '프로젝트 삭제'}
                            aria-label="프로젝트 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          ) : (
            <ViTAMultiProjectCalendar
              entries={normalizedCalendarEntries}
              activeProjectId={activeProjectId}
              onSelectProjectAndNavigate={handleSelectProjectAndJump}
              onNavigateTab={(tab) => onNavigateTab(tab === 'dashboard' ? 'schedule' : tab)}
              primaryActionTab="attendees"
              primaryActionLabel="팀원 · 현황 보기"
            />
          )}
        </div>
      )}

      {/* SECTION 2: PER-USER PROJECT SCOPE & GRANULAR PERMISSION MATRIX */}
      {section === 'users' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" aria-label="계정별 프로젝트 권한 설정">
          {/* Left Column: Account Directory */}
          <div className="lg:col-span-4 bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] overflow-hidden flex flex-col shadow-xs dark:shadow-none">
            <div className="p-4 border-b border-line bg-elevated space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  placeholder="성명, 이메일, 소속 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-[14px] text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'ALL' | UserRole)}
                aria-label="역할 필터"
                className="w-full h-9 px-3 bg-surface dark:bg-elevated border border-line-strong rounded-[4px] text-[13px] font-semibold text-ink focus:outline-none focus:border-accent"
              >
                <option value="ALL" className="bg-white text-ink dark:bg-surface dark:text-ink">전체 계정 ({safeUsers.length}명)</option>
                <option value="SUPER_ADMIN" className="bg-white text-ink dark:bg-surface dark:text-ink">관리자 (SUPER_ADMIN)</option>
                <option value="USER" className="bg-white text-ink dark:bg-surface dark:text-ink">일반 사용자 (USER)</option>
              </select>
            </div>

            <div className="divide-y divide-line max-h-[600px] overflow-y-auto custom-scrollbar">
              {filteredUsers.map((u) => {
                const isSelected = selectedUser?.id === u.id;
                const userIsSuper = isUserSuperAdmin(u);
                const scopedCount = userIsSuper
                  ? safeProjects.length
                  : Object.keys(u.projectRoles || {}).length;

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
                        ? 'bg-accent-soft dark:bg-elevated text-ink ring-1 ring-inset ring-[#A7F3D0] dark:ring-accent/30'
                        : 'bg-surface hover:bg-surface-hover text-ink'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[15px] truncate">{u.name}</span>
                        <span
                          className={`text-[12px] font-mono ${
                            isSelected ? 'text-accent' : 'text-ink-muted'
                          }`}
                        >
                          {SHORT_ROLE_LABELS[u.role]}
                        </span>
                      </div>
                      <p
                        className={`text-[12.5px] truncate mt-0.5 ${
                          isSelected ? 'text-ink-secondary' : 'text-ink-muted'
                        }`}
                      >
                        {mask(u.organization)}
                      </p>
                    </div>
                    <span
                      className={`text-[12px] font-mono tabular-nums shrink-0 ${
                        isSelected ? 'text-accent' : 'text-ink-muted'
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
          <div className="lg:col-span-8 bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] p-6 space-y-8 shadow-xs dark:shadow-none">
            {selectedUser ? (
              <>
                {/* User Summary & Quick Controls */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-line">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-[22px] font-extrabold text-ink">{selectedUser.name}</h3>
                      {isUserSuperAdmin(selectedUser) && (
                        <span className="px-2 py-0.5 bg-accent-soft text-accent border border-accent-soft-border rounded-[3px] text-[12px] font-extrabold">
                          SUPER_ADMIN
                        </span>
                      )}
                    </div>
                    <p className="text-[14px] text-ink-secondary mt-1">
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
                            text: '데모 체험 중에는 상단 역할 전환 바에서 관리자·팀 리더·팀 멤버 화면을 전환할 수 있습니다.',
                          });
                          return;
                        }
                        onFastSwitch(selectedUser.id);
                      }}
                      disabled={selectedUser.id === currentUser?.id}
                      className="w-9 h-9 rounded-[4px] bg-elevated hover:bg-surface-hover-strong border border-line-strong hover:border-accent text-ink-secondary dark:text-ink flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                      title={`${selectedUser.name} 계정으로 즉시 전환하여 화면 검증`}
                      aria-label={`${selectedUser.name} 계정으로 즉시 전환`}
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPinResetTarget(selectedUser)}
                      className="w-9 h-9 rounded-[4px] bg-elevated hover:bg-surface-hover-strong border border-line-strong hover:border-accent text-ink-secondary dark:text-ink flex items-center justify-center transition cursor-pointer"
                      title="임시 비밀번호(PIN) 재발급"
                      aria-label="임시 비밀번호(PIN) 재발급"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 1. Primary System Role */}
                <div className="space-y-2">
                  <label className="block text-[14px] font-bold text-ink">
                    1. 기본 시스템 역할 (프리셋)
                  </label>
                  <select
                    value={draftRole}
                    onChange={(e) => handleApplyRolePreset(e.target.value as UserRole)}
                    className="w-full h-11 px-3.5 bg-surface dark:bg-elevated border border-line-strong focus:border-accent rounded-[4px] text-[14.5px] font-bold text-ink focus:outline-none cursor-pointer"
                  >
                    <option value="SUPER_ADMIN" className="bg-white text-ink dark:bg-surface dark:text-ink">관리자 (SUPER_ADMIN · 모든 프로젝트 생성/삭제 및 전역 권한)</option>
                    <option value="USER" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('일반 사용자 (USER · 팀 리더 또는 팀 멤버 역할 배정)')}</option>
                  </select>
                </div>

                {/* 2. Per-Project Scope Mapping */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-[14px] font-bold text-ink">
                      2. 프로젝트별 소속 및 역할 배정 (Project-Scoped RBAC)
                    </h4>
                    <span className="text-[13px] text-ink-muted">
                      미소속 프로젝트는 사용자 화면에서 숨겨지며 참여 코드로 합류할 수 있습니다
                    </span>
                  </div>

                  {draftRole === 'SUPER_ADMIN' ? (
                    <div className="p-4 bg-accent-soft dark:bg-elevated border border-accent-soft-border rounded-[4px] text-[14px] text-ink leading-relaxed">
                      <strong className="text-accent">관리자(SUPER_ADMIN)</strong> 등급은 모든 프로젝트({safeProjects.length}개)에 대한 생성·복제·삭제 및 전체 운영 제어 권한이 자동으로 적용됩니다.
                    </div>
                  ) : (
                    <div className="border border-line rounded-[4px] divide-y divide-line overflow-hidden">
                      {safeProjects.map((proj) => {
                        const mapped = draftProjectRoles[proj.id] || 'NONE';
                        const isAssigned = mapped !== 'NONE';

                        return (
                          <div
                            key={proj.id}
                            className={`px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              isAssigned ? 'bg-accent-soft dark:bg-elevated' : 'bg-surface'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[14.5px] font-bold text-ink truncate">
                                {mask(proj.name)}
                              </p>
                              <p className="text-[12.5px] text-ink-muted font-mono tabular-nums mt-0.5">
                                {mask(proj.country)} · {proj.startDate} ~ {proj.endDate}
                                {proj.inviteCode ? ` · 코드 ${proj.inviteCode}` : ''}
                              </p>
                            </div>

                            <select
                              value={mapped}
                              onChange={(e) =>
                                handleChangeProjectRole(proj.id, e.target.value as ProjectRole | 'NONE')
                              }
                              aria-label={`${proj.name} 프로젝트 역할 선택`}
                              className={`h-9 px-3 rounded-[4px] border text-[13px] font-bold focus:outline-none cursor-pointer shrink-0 ${
                                mapped === 'PROJECT_ADMIN'
                                  ? 'bg-accent-soft text-accent border-accent-soft-border dark:bg-accent-soft dark:text-accent dark:border-accent'
                                  : isAssigned
                                  ? 'bg-white text-ink border-line-strong dark:bg-elevated dark:text-ink'
                                  : 'bg-[#F8FAFC] text-ink-secondary border-line-strong dark:bg-elevated dark:text-ink-secondary dark:border-line-strong'
                              }`}
                            >
                              <option value="NONE" className="bg-white text-ink dark:bg-surface dark:text-ink">미소속</option>
                              <option value="MEMBER" className="bg-white text-ink dark:bg-surface dark:text-ink">팀 멤버 (열람 전용)</option>
                              <option value="PROJECT_ADMIN" className="bg-white text-ink dark:bg-surface dark:text-ink">팀 리더 (편집 가능)</option>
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
                    <h4 className="text-[14px] font-bold text-ink">
                      3. 세부 기능별 접근 권한 (배정된 프로젝트 내 적용)
                    </h4>
                    <span className="text-[13px] text-ink-muted">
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
                              ? 'bg-elevated border-line opacity-55 cursor-not-allowed'
                              : isChecked
                              ? 'bg-accent-soft dark:bg-elevated border-accent-soft-border cursor-pointer'
                              : 'bg-surface hover:bg-surface-hover border-line cursor-pointer'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="text-[14px] font-bold text-ink block">
                              {mask(perm.label)}
                            </span>
                            <span className="text-[12.5px] text-ink-secondary block mt-0.5 leading-snug">
                              {perm.description}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isLockedSuper}
                            onChange={() => handleTogglePermission(perm.key)}
                            className="w-4 h-4 mt-1 accent-accent shrink-0"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Save Footer Bar */}
                <div className="pt-5 border-t border-line flex flex-wrap items-center justify-between gap-4">
                  <span className="text-[13px] text-ink-muted">
                    저장 즉시 서버 RBAC 미들웨어와 클라이언트 UI에 동시 반영됩니다.
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveUserPermissions}
                    disabled={isSaving}
                    title="권한 및 프로젝트 범위 저장"
                    aria-label="권한 및 프로젝트 범위 저장"
                    className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer inline-flex items-center justify-center disabled:opacity-50 shadow-xs dark:shadow-none shrink-0"
                  >
                    <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </>
            ) : (
              <div className="py-16 text-center text-[15px] text-ink-muted">
                좌측 목록에서 계정을 선택하세요.
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 3: SYSTEM SECURITY & SEED RESTORATION */}
      {section === 'security' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-label="관리자 보안 및 초기화">
          <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] p-6 space-y-5 flex flex-col justify-between shadow-xs dark:shadow-none">
            <div className="space-y-3">
              <h3 className="text-[20px] font-extrabold text-ink">관리자 계정 및 비밀번호 설정</h3>
              <p className="text-[14.5px] text-ink-secondary leading-relaxed break-keep">
                관리자 성명, 공식 이메일, 소속 및 마스터 비밀번호를 변경합니다. 관리자는 시스템 내 유일한 전역 권한을 보유합니다.
              </p>
              <div className="p-4 bg-elevated border border-line rounded-[4px] text-[14px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-ink-muted">현재 관리자</span>
                  <strong className="text-ink">{currentUser?.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">계정 이메일</span>
                  <span className="font-mono text-ink">{currentUser?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">소속</span>
                  <span className="text-ink">{mask(currentUser?.organization || '')}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenSuperAdminRegister}
                className="px-5 py-2.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[14px] font-bold transition cursor-pointer whitespace-nowrap shadow-xs dark:shadow-none"
              >
                관리자 계정 정보 수정
              </button>
            </div>
          </div>

          <div className="bg-surface border-t-2 border-t-[#B91C1C] dark:border-t-[#FCA5A5]/70 border-x border-b border-line rounded-[6px] p-6 space-y-5 flex flex-col justify-between shadow-xs dark:shadow-none">
            <div className="space-y-3">
              <h3 className="text-[20px] font-extrabold text-ink">초기 샘플 데이터 복원</h3>
              <p className="text-[14.5px] text-ink-secondary leading-relaxed break-keep">
                모든 프로젝트(세부·발리·치앙마이·캄보디아), 사역 일정, 팀원, 재정 및 멤버십 권한 설정을 초기 샘플 데이터로 복원합니다. 시연 전 데이터 정리 시 사용할 수 있습니다.
              </p>
              <div className="p-4 bg-[#FEF2F2] dark:bg-status-coral-soft border border-[#FECACA] dark:border-[#FCA5A5]/40 rounded-[4px] text-[13.5px] text-[#B91C1C] dark:text-[#FCA5A5] font-semibold leading-relaxed">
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
                title="초기 샘플 데이터 복원 실행"
                aria-label="초기 샘플 데이터 복원 실행"
                className="w-9 h-9 rounded-[4px] bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white dark:bg-status-coral-soft dark:hover:bg-[#FCA5A5] dark:text-[#FCA5A5] dark:hover:text-accent-ink border border-[#FECACA] dark:border-[#FCA5A5]/45 transition cursor-pointer inline-flex items-center justify-center disabled:opacity-40"
              >
                <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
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
        title="임시 비밀번호(PIN) 재발급 확인"
        subtitle="6자리 무작위 임시 PIN으로 즉시 재설정됩니다"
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
              label="임시 PIN 재발급 확인"
            />
          </>
        }
      >
        <p className="text-sm text-ink-secondary leading-relaxed">
          <strong className="text-ink">'{pinResetTarget?.name}'</strong> 계정의 로그인 PIN을 무작위 6자리 임시 PIN으로 재발급하시겠습니까? 재발급된 번호는 완료 메시지에 1회 표시됩니다.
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
        <p className="text-sm text-ink-secondary leading-relaxed">
          정말로 <strong className="text-ink">'{deleteProjectTarget?.name}'</strong> 프로젝트를 삭제하시겠습니까?
          이 작업은 되돌릴 수 없습니다.
        </p>
      </BaseModal>

      {/* Create Project Modal */}
      <BaseModal
        isOpen={isCreateModalOpen}
        onClose={() => !isSubmittingProject && setIsCreateModalOpen(false)}
        size="lg"
        fixedBodyHeight="h-[min(480px,64dvh)]"
        onSubmit={handleSaveCreateProject}
        preventClose={isSubmittingProject}
        icon={<Plus className="w-4 h-4" />}
        title={mask('새 비전트립 프로젝트 등록')}
        subtitle="신규 파견 일정과 사역지 기본 구성을 등록합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setIsCreateModalOpen(false)}
              disabled={isSubmittingProject}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              type="submit"
              variant="primary"
              disabled={isSubmittingProject}
              icon={<Plus className="w-4 h-4" />}
              label="프로젝트 등록"
            />
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">프로젝트 명칭 *</label>
            <input
              type="text"
              required
              placeholder={mask('예: 2026 인도네시아 발리 케이웨이브 미션 선교센터 비전트립')}
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 국가 *</label>
              <input
                type="text"
                required
                placeholder="예: 인도네시아, 태국, 캄보디아"
                value={createCountry}
                onChange={(e) => setCreateCountry(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 부서 및 대상</label>
              <input
                type="text"
                value={createTargetGroup}
                onChange={(e) => setCreateTargetGroup(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">{mask('사역지 및 거점 센터')} *</label>
            <input
              type="text"
              required
              placeholder={mask('예: 발리 케이웨이브 미션 선교센터')}
              value={createDestination}
              onChange={(e) => setCreateDestination(e.target.value)}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 시작일</label>
              <input
                type="date"
                value={createStartDate}
                onChange={(e) => setCreateStartDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 종료일</label>
              <input
                type="date"
                value={createEndDate}
                onChange={(e) => setCreateEndDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">책임자 / 인솔자</label>
              <input
                type="text"
                placeholder={mask('예: 김선우 목사')}
                value={createLeaderName}
                onChange={(e) => setCreateLeaderName(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">인솔자 연락처</label>
              <input
                type="text"
                placeholder="010-0000-0000"
                value={createLeaderContact}
                onChange={(e) => setCreateLeaderContact(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">{mask('주제 말씀 / 성경 구절')}</label>
            <input
              type="text"
              placeholder={mask('예: 일어나라 빛을 발하라 (사 60:1)')}
              value={createTheme}
              onChange={(e) => setCreateTheme(e.target.value)}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              id="superadmin-create-copy-active-checkbox"
              checked={createCopyActive}
              onChange={(e) => setCreateCopyActive(e.target.checked)}
              className="accent-accent cursor-pointer w-4 h-4"
            />
            <label htmlFor="superadmin-create-copy-active-checkbox" className="text-xs font-medium text-ink-secondary cursor-pointer">
              현재 활성 프로젝트의 기본 일정 및 템플릿 항목 복사
            </label>
          </div>
        </div>
      </BaseModal>

      {/* Edit Project Modal */}
      <BaseModal
        isOpen={Boolean(editProjectTarget)}
        onClose={() => !isSubmittingProject && setEditProjectTarget(null)}
        size="lg"
        fixedBodyHeight="h-[min(480px,64dvh)]"
        onSubmit={handleSaveEditProject}
        preventClose={isSubmittingProject}
        icon={<Pencil className="w-4 h-4" />}
        title={mask('비전트립 프로젝트 정보 수정')}
        subtitle="프로젝트 기본 정보 및 일정·목표 예산을 편집합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setEditProjectTarget(null)}
              disabled={isSubmittingProject}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              type="submit"
              variant="primary"
              disabled={isSubmittingProject}
              icon={<Save className="w-4 h-4" />}
              label="변경사항 저장"
            />
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">프로젝트 명칭 *</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 국가 *</label>
              <input
                type="text"
                required
                value={editCountry}
                onChange={(e) => setEditCountry(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">진행 상태</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as VisionTripProject['status'])}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent"
              >
                <option value="계획단계" className="bg-white text-ink dark:bg-surface dark:text-ink">계획단계</option>
                <option value="준비중" className="bg-white text-ink dark:bg-surface dark:text-ink">준비중</option>
                <option value="진행중" className="bg-white text-ink dark:bg-surface dark:text-ink">진행중</option>
                <option value="완료" className="bg-white text-ink dark:bg-surface dark:text-ink">완료</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">{mask('사역지 및 거점 센터')} *</label>
            <input
              type="text"
              required
              value={editDestination}
              onChange={(e) => setEditDestination(e.target.value)}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 시작일 *</label>
              <input
                type="date"
                required
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 종료일 *</label>
              <input
                type="date"
                required
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">책임자 / 인솔자</label>
              <input
                type="text"
                value={editLeaderName}
                onChange={(e) => setEditLeaderName(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">인솔자 연락처</label>
              <input
                type="text"
                value={editLeaderContact}
                onChange={(e) => setEditLeaderContact(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">목표 파견 팀원 수 (명)</label>
              <input
                type="number"
                min="1"
                value={editTargetAttendees}
                onChange={(e) => setEditTargetAttendees(Number(e.target.value))}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">목표 예산 (원)</label>
              <input
                type="number"
                min="0"
                step="100000"
                value={editEstimatedBudget}
                onChange={(e) => setEditEstimatedBudget(Number(e.target.value))}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">{mask('주제 말씀 / 성경 구절')}</label>
            <input
              type="text"
              value={editTheme}
              onChange={(e) => setEditTheme(e.target.value)}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">{mask('사역 비전 및 개요')}</label>
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full p-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink focus:outline-none focus:border-accent resize-none"
            />
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
