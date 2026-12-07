import { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileSpreadsheet,
  FileText,
  CheckSquare,
  Bed,
  Car,
  MapPin,
  Handshake,
  Pencil,
  Copy,
  Trash2,
  Printer,
  RefreshCw,
  Plus,
  ArrowRight,
  X,
  Save,
  Check,
  Clock,
  AlertTriangle,
  Wallet,
  KeyRound,
} from 'lucide-react';
import {
  VisionTripProject,
  ScheduleEvent,
  Attendee,
  BudgetItem,
  Task,
  Accommodation,
  Vehicle,
  Venue,
  Vendor,
  OfficialDocument,
  MainTabType,
} from '../types';
import { ProjectWithStats, DashboardSummary } from '../services/api';
import { formatCurrency } from '../utils/format';
import { useCamouflage } from '../context/CamouflageContext';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { BaseModal, ModalIconActionButton } from './BaseModal';
import { EffectiveProjectAccess, SHORT_ROLE_LABELS } from '../utils/permissions';

interface ProjectDashboardViewProps {
  project: ProjectWithStats | VisionTripProject | null;
  projects: ProjectWithStats[];
  events: ScheduleEvent[];
  attendees: Attendee[];
  budget: BudgetItem[];
  tasks: Task[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
  venues: Venue[];
  vendors: Vendor[];
  documents: OfficialDocument[];
  summary: DashboardSummary | null;
  onNavigateTab: (tab: MainTabType) => void;
  onUpdateProject: (id: string, updates: Partial<VisionTripProject>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onDuplicateProject: (id: string, customName?: string) => Promise<void>;
  onCreateProject: (
    data: Partial<VisionTripProject>,
    copyFromActive?: boolean,
    activateNow?: boolean
  ) => Promise<void>;
  onToggleTask: (taskId: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  isRefreshing?: boolean;
  triggerCreateModal?: boolean;
  onResetTriggerCreate?: () => void;
  effectiveAccess?: EffectiveProjectAccess;
  canJoinViaCode?: boolean;
  onOpenJoinProject?: () => void;
}

function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function ProjectDashboardView({
  project,
  events = [],
  attendees = [],
  budget = [],
  tasks = [],
  accommodations = [],
  vehicles = [],
  venues = [],
  vendors = [],
  documents = [],
  onNavigateTab,
  onUpdateProject,
  onDeleteProject,
  onDuplicateProject,
  onCreateProject,
  onToggleTask,
  onRefresh,
  isRefreshing = false,
  triggerCreateModal,
  onResetTriggerCreate,
  effectiveAccess,
  canJoinViaCode = false,
  onOpenJoinProject,
}: ProjectDashboardViewProps) {
  const { mask } = useCamouflage();
  const canManageProjects = Boolean(effectiveAccess?.permissions?.canManageProjects);
  const canViewInviteCode = Boolean(
    project?.inviteCode &&
      (canManageProjects || effectiveAccess?.effectiveRole === 'PROJECT_ADMIN')
  );
  const canToggleTasks = effectiveAccess
    ? effectiveAccess.permissions.canManageTasks
    : false;

  // Modal states for editing and creating projects
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (triggerCreateModal) {
      if (canManageProjects) {
        setIsCreateModalOpen(true);
      }
      onResetTriggerCreate?.();
    }
  }, [triggerCreateModal, onResetTriggerCreate, canManageProjects]);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editTheme, setEditTheme] = useState('');
  const [editTargetGroup, setEditTargetGroup] = useState('');
  const [editLeaderName, setEditLeaderName] = useState('');
  const [editLeaderContact, setEditLeaderContact] = useState('');
  const [editStatus, setEditStatus] = useState<VisionTripProject['status']>('준비중');
  const [editTargetAttendees, setEditTargetAttendees] = useState(15);
  const [editEstimatedBudget, setEditEstimatedBudget] = useState(18000000);
  const [editDescription, setEditDescription] = useState('');

  // Create form state
  const [createName, setCreateName] = useState('');
  const [createDestination, setCreateDestination] = useState('');
  const [createCountry, setCreateCountry] = useState('인도네시아');
  const [createStartDate, setCreateStartDate] = useState('');
  const [createEndDate, setCreateEndDate] = useState('');
  const [createTheme, setCreateTheme] = useState('');
  const [createTargetGroup, setCreateTargetGroup] = useState('청년선교부');
  const [createLeaderName, setCreateLeaderName] = useState('');
  const [createLeaderContact, setCreateLeaderContact] = useState('');
  const [createStatus] = useState<VisionTripProject['status']>('준비중');
  const [createTargetAttendees] = useState(15);
  const [createEstimatedBudget] = useState(15000000);
  const [createDescription, setCreateDescription] = useState('');
  const [createCopyActive, setCreateCopyActive] = useState(false);

  const handleOpenEditModal = () => {
    if (!project) return;
    setEditName(project.name || '');
    setEditDestination(project.destination || '');
    setEditCountry(project.country || '');
    setEditStartDate(project.startDate || '');
    setEditEndDate(project.endDate || '');
    setEditTheme(project.theme || '');
    setEditTargetGroup(project.targetGroup || '');
    setEditLeaderName(project.leaderName || '');
    setEditLeaderContact(project.leaderContact || '');
    setEditStatus(project.status || '준비중');
    setEditTargetAttendees(project.targetAttendeesCount || 15);
    setEditEstimatedBudget(project.estimatedBudget || 0);
    setEditDescription(project.description || '');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    try {
      setIsSubmitting(true);
      await onUpdateProject(project.id, {
        name: editName.trim(),
        destination: editDestination.trim(),
        country: editCountry.trim(),
        startDate: editStartDate,
        endDate: editEndDate,
        theme: editTheme.trim(),
        targetGroup: editTargetGroup.trim(),
        leaderName: editLeaderName.trim(),
        leaderContact: editLeaderContact.trim(),
        status: editStatus,
        targetAttendeesCount: Number(editTargetAttendees) || 0,
        estimatedBudget: Number(editEstimatedBudget) || 0,
        description: editDescription.trim(),
      });
      setIsEditModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!project) return;
    try {
      setIsSubmitting(true);
      await onDeleteProject(project.id);
      setIsDeleteModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) return;
    try {
      setIsSubmitting(true);
      await onCreateProject(
        {
          name: createName.trim(),
          destination: createDestination.trim(),
          country: createCountry.trim(),
          startDate: createStartDate,
          endDate: createEndDate,
          theme: createTheme.trim(),
          targetGroup: createTargetGroup.trim(),
          leaderName: createLeaderName.trim(),
          leaderContact: createLeaderContact.trim(),
          status: createStatus,
          targetAttendeesCount: Number(createTargetAttendees) || 10,
          estimatedBudget: Number(createEstimatedBudget) || 0,
          description: createDescription.trim(),
        },
        createCopyActive,
        true
      );
      setIsCreateModalOpen(false);
      setCreateName('');
      setCreateDestination('');
      setCreateTheme('');
      setCreateLeaderName('');
      setCreateLeaderContact('');
      setCreateDescription('');
    } finally {
      setIsSubmitting(false);
    }
  };

  // D-Day Countdown computation
  const dDayInfo = useMemo(() => {
    const start = parseLocalDate(project?.startDate);
    const end = parseLocalDate(project?.endDate) || start;
    if (!start) {
      return {
        label: 'D-?',
        headline: '파견 일정 미정',
        detail: '시작일을 입력하면 카운트다운이 시작됩니다',
        durationText: '',
      };
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const msPerDay = 86400000;
    const diffToStart = Math.round((start.getTime() - today.getTime()) / msPerDay);
    const totalDays = end ? Math.max(1, Math.round((end.getTime() - start.getTime()) / msPerDay) + 1) : 1;
    const durationText = totalDays > 1 ? `${totalDays - 1}박 ${totalDays}일` : '당일 일정';

    if (diffToStart > 0) {
      return {
        label: `D-${diffToStart}`,
        headline: `출발까지 ${diffToStart}일 남음`,
        detail: `${project?.startDate} ~ ${project?.endDate || project?.startDate}`,
        durationText,
      };
    }

    if (end && today.getTime() <= end.getTime()) {
      const currentDay = Math.abs(diffToStart) + 1;
      return {
        label: diffToStart === 0 ? 'D-DAY' : `DAY ${currentDay}`,
        headline: diffToStart === 0 ? '오늘 파견 출발일' : `현장 사역 ${currentDay}일차 진행 중`,
        detail: `${project?.startDate} ~ ${project?.endDate}`,
        durationText,
      };
    }

    const daysSinceEnd = end ? Math.max(1, Math.round((today.getTime() - end.getTime()) / msPerDay)) : 0;
    const isCompletedStatus = !project?.status || project.status === '완료';
    return {
      label: isCompletedStatus ? `완료 +${daysSinceEnd}` : `D+${daysSinceEnd}`,
      headline: isCompletedStatus
        ? '파견 사역 일정 완료'
        : `${project.status} (일정 +${daysSinceEnd}일 경과)`,
      detail: `${project?.startDate} ~ ${project?.endDate || project?.startDate}`,
      durationText,
    };
  }, [project?.startDate, project?.endDate, project?.status]);

  // Statistics calculations
  const confirmedAttendees = useMemo(
    () => attendees.filter((a) => a.status === '참여확정' || a.status === '현지합류').length,
    [attendees]
  );
  const targetAttendees = project?.targetAttendeesCount || 15;
  const attendeesRate = targetAttendees > 0 ? Math.round((confirmedAttendees / targetAttendees) * 100) : 0;

  const totalEventsCount = events.length;
  const completedEventsCount = events.filter((e) => e.status === '완료').length;

  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.status === '완료').length;
  const urgentTasksCount = tasks.filter((t) => (t.priority === '긴급' || t.priority === '높음') && t.status !== '완료').length;
  const pendingTasksCount = Math.max(0, totalTasksCount - completedTasksCount);
  const tasksRate = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const totalBudgetIncome = useMemo(
    () => budget.reduce((sum, b) => sum + (Number(b.income) || 0), 0),
    [budget]
  );
  const totalBudgetExpense = useMemo(
    () => budget.reduce((sum, b) => sum + (Number(b.expense) || 0), 0),
    [budget]
  );
  const budgetBalance = totalBudgetIncome - totalBudgetExpense;
  const estimatedBudget = project?.estimatedBudget || 0;
  const budgetExecutionRate = estimatedBudget > 0 ? Math.round((totalBudgetExpense / estimatedBudget) * 100) : 0;

  const budgetHealth = useMemo(() => {
    if (budgetBalance < 0 || (estimatedBudget > 0 && budgetExecutionRate > 100)) {
      return { label: '예산 초과 주의', tone: 'danger' as const };
    }
    if (estimatedBudget > 0 && budgetExecutionRate >= 85) {
      return { label: '집행률 상승 주의', tone: 'warning' as const };
    }
    return { label: '재정 건전 · 안정', tone: 'healthy' as const };
  }, [budgetBalance, estimatedBudget, budgetExecutionRate]);

  // Upcoming Events (sorted by date/time, max 5)
  const upcomingEvents = useMemo(() => {
    return [...events]
      .sort((a, b) => {
        const dateA = `${a.date} ${a.startTime || '00:00'}`;
        const dateB = `${b.date} ${b.startTime || '00:00'}`;
        return dateA.localeCompare(dateB);
      })
      .slice(0, 5);
  }, [events]);

  // Key attendees (leadership & key coordinators)
  const keyAttendees = useMemo(() => {
    const priorityRoles = ['인솔목회자/팀장', '총무/행정', '회계/재정', '찬양/예배', '사역팀(VBS/전도)', '미디어/기록'];
    return [...attendees]
      .sort((a, b) => {
        const indexA = priorityRoles.indexOf(a.role);
        const indexB = priorityRoles.indexOf(b.role);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 5);
  }, [attendees]);

  // Urgent pending tasks (top 3 for priority spotlight card)
  const urgentTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== '완료')
      .sort((a, b) => {
        const pMap: Record<string, number> = { 긴급: 0, 높음: 1, 보통: 2, 낮음: 3 };
        return (pMap[a.priority] ?? 2) - (pMap[b.priority] ?? 2);
      })
      .slice(0, 3);
  }, [tasks]);

  // Recent budget entries
  const recentBudgetItems = useMemo(() => {
    return [...budget]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 4);
  }, [budget]);

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-ink-secondary space-y-5 bg-surface border-t-2 border-t-accent border border-line rounded-[8px] p-6 shadow-xs dark:shadow-none">
        <LayoutDashboard className="w-10 h-10 text-accent" />
        <div className="text-center space-y-2">
          <p className="text-[20px] font-bold text-ink">{mask('선택된 비전트립 프로젝트가 없습니다')}</p>
          <p className="text-[15px] text-ink-secondary leading-relaxed">{mask('상단 좌측 프로젝트 선택 메뉴에서 사역 프로젝트를 선택해 주세요.')}</p>
        </div>
        {canManageProjects && (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="w-10 h-10 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink flex items-center justify-center transition cursor-pointer"
            title={mask('새 비전트립 프로젝트 추가')}
            aria-label={mask('새 비전트립 프로젝트 추가')}
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
        {canJoinViaCode && onOpenJoinProject && (
          <button
            type="button"
            onClick={onOpenJoinProject}
            className="px-4 py-2 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <KeyRound className="w-4 h-4" />
            <span>+ 참여 코드로 프로젝트 합류</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 1. COMPACT PROJECT COMMAND HEADER */}
      <section className="bg-surface border border-line rounded-[8px] px-5 sm:px-6 py-5 shadow-xs dark:shadow-none space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold text-ink-secondary">
              <span>{mask(project.country || 'VISION TRIP')}</span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink">·</span>
              <span className="text-highlight">{project.status || '준비중'}</span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink">·</span>
              <span className="font-mono tabular-nums text-ink-muted">
                {project.startDate} ~ {project.endDate}
              </span>
              {canViewInviteCode && project.inviteCode && (
                <>
                  <span aria-hidden="true" className="text-[#CBD5E1] dark:text-ink">·</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-accent-soft text-accent border border-accent-soft-border font-mono text-[12px] font-extrabold">
                    <KeyRound className="w-3 h-3" />
                    참여 코드 {project.inviteCode}
                  </span>
                </>
              )}
            </div>
            <h1
              className="text-[24px] sm:text-[28px] font-extrabold text-ink tracking-tight break-keep leading-tight"
              title={mask(project.name)}
            >
              {mask(project.name)}
            </h1>
          </div>

          {/* Action Buttons: Strictly Icon-Only per RULE[AGENTS_md] */}
          <div className="flex items-center gap-1.5 shrink-0 self-start" aria-label="프로젝트 액션 버튼 그룹">
            {canManageProjects && (
              <button
                type="button"
                onClick={handleOpenEditModal}
                className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
                title="프로젝트 기본 정보 수정"
                aria-label="프로젝트 기본 정보 수정"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            {canManageProjects && (
              <button
                type="button"
                onClick={() => onDuplicateProject(project.id)}
                className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-line-strong text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink transition cursor-pointer flex items-center justify-center"
                title="프로젝트 복제"
                aria-label="프로젝트 복제"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-line-strong text-ink-secondary hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink-secondary dark:hover:text-ink transition cursor-pointer flex items-center justify-center"
              title={mask('사역 대시보드 인쇄 및 PDF 저장')}
              aria-label={mask('사역 대시보드 인쇄 및 PDF 저장')}
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-line-strong text-ink-secondary hover:text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink-secondary dark:hover:text-ink transition cursor-pointer flex items-center justify-center disabled:opacity-40"
              title="데이터 새로고침"
              aria-label="데이터 새로고침"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-accent' : ''}`} />
            </button>
            {canManageProjects && (
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#FEF2F2] border border-line-strong hover:border-[#FECACA] text-ink-secondary hover:text-[#B91C1C] dark:bg-elevated dark:hover:bg-[#271517] dark:border-line-strong dark:hover:border-[#FCA5A5]/50 dark:text-ink-secondary dark:hover:text-[#FCA5A5] transition cursor-pointer flex items-center justify-center"
                title="프로젝트 삭제"
                aria-label="프로젝트 삭제"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Key Meta Row */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-line text-[13.5px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-ink-muted font-semibold shrink-0">{mask('사역지')}</span>
            <span className="font-bold text-ink truncate" title={mask(project.destination)}>
              {mask(project.destination)}
            </span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-ink-muted font-semibold shrink-0">{mask('인솔 책임')}</span>
            <span className="font-bold text-ink truncate">
              {mask(project.leaderName)}
              {project.leaderContact && (
                <span className="text-ink-secondary font-mono text-[12.5px] ml-1.5 font-medium tabular-nums">
                  {project.leaderContact}
                </span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-ink-muted font-semibold shrink-0">파견 대상</span>
            <span className="font-bold text-ink truncate">
              {mask(project.targetGroup || '청년선교부')}
            </span>
          </div>
          {project.theme && (
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-accent font-bold shrink-0">표어</span>
              <span className="font-serif italic text-ink truncate" title={mask(project.theme)}>
                "{mask(project.theme)}"
              </span>
            </div>
          )}
        </div>

        {effectiveAccess && !effectiveAccess.isSuperAdmin && (
          <div
            className={`px-3.5 py-2 border rounded-[4px] text-[13px] font-medium ${
              effectiveAccess.isReadOnlyForProject
                ? 'bg-[#F8FAFC] border-line text-ink-secondary dark:bg-elevated dark:border-line-strong dark:text-ink-secondary'
                : 'bg-highlight-soft border-highlight-border text-highlight dark:border-line-strong dark:text-accent'
            }`}
          >
            {effectiveAccess.isReadOnlyForProject
              ? `열람 전용 모드 (${SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]}${
                  effectiveAccess.duty ? ` · ${effectiveAccess.duty}` : ''
                }) · 일정과 명단을 열람할 수 있으며 편집 권한은 팀 리더에게 있습니다.`
              : `담당 권한: ${SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]}${
                  effectiveAccess.duty ? ` (${effectiveAccess.duty})` : ''
                } · 프로젝트 신설·복제·삭제 및 권한 승격은 관리자 전용입니다.`}
          </div>
        )}
      </section>

      {/* 2. TOP-LEVEL PRIORITY SPOTLIGHT ROW (Higher Contrast & Weight: D-Day, Urgent Tasks, Budget Health) */}
      <section
        className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch"
        aria-label={mask('최우선 사역 현황')}
      >
        {/* PRIORITY CARD 1: D-DAY COUNTDOWN (High-Contrast Anchor Card) */}
        <div className="bg-accent text-accent-ink dark:bg-surface dark:text-ink border border-accent-hover dark:border-line-strong rounded-[8px] p-6 shadow-md dark:shadow-none flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[12.5px] font-bold text-accent-soft-border dark:text-accent tracking-wide">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{mask('파견 D-Day 카운트다운')}</span>
              </div>
              <div
                className="text-[40px] sm:text-[44px] font-extrabold font-mono tabular-nums tracking-tight leading-none pt-1 text-accent-ink dark:text-accent"
              >
                {dDayInfo.label}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('schedule')}
              className="w-9 h-9 rounded-[4px] bg-white/15 hover:bg-white/25 text-accent-ink border border-white/20 dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-accent flex items-center justify-center transition cursor-pointer shrink-0"
              title={mask('사역 일정 캘린더로 이동')}
              aria-label={mask('사역 일정 캘린더로 이동')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-[16px] font-bold text-accent-ink dark:text-ink">
              {dDayInfo.headline}
            </p>
            <p className="text-[13px] font-mono tabular-nums text-accent-ink/80 dark:text-ink-secondary">
              {dDayInfo.detail}
              {dDayInfo.durationText ? ` (${dDayInfo.durationText})` : ''}
            </p>
          </div>

          <div className="pt-4 border-t border-white/15 dark:border-line-strong grid grid-cols-2 gap-3 text-[13px]">
            <div>
              <span className="text-accent-ink/70 dark:text-ink-muted block text-[12px]">확정 팀원</span>
              <span className="font-mono font-bold tabular-nums text-accent-ink dark:text-ink">
                {confirmedAttendees} / {targetAttendees}명 ({attendeesRate}%)
              </span>
            </div>
            <div>
              <span className="text-accent-ink/70 dark:text-ink-muted block text-[12px]">사역 일정</span>
              <span className="font-mono font-bold tabular-nums text-accent-ink dark:text-ink">
                {completedEventsCount} / {totalEventsCount}건 완료
              </span>
            </div>
          </div>
        </div>

        {/* PRIORITY CARD 2: URGENT TASKS SPOTLIGHT (High-Contrast Action Card) */}
        <div
          className={`bg-surface border-t-[3px] ${
            urgentTasksCount > 0
              ? 'border-t-[#B91C1C] dark:border-t-[#FCA5A5]'
              : 'border-t-accent dark:border-t-[#6EE7B7]'
          } border-x border-b border-line-strong rounded-[8px] p-6 shadow-sm dark:shadow-none flex flex-col justify-between gap-4`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[13px] font-bold text-ink-secondary">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 ${
                    urgentTasksCount > 0
                      ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      : 'text-[#15803D] dark:text-[#6EE7B7]'
                  }`}
                />
                <span>긴급 · 우선 준비 과제</span>
              </div>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span
                  className={`text-[34px] font-extrabold font-mono tabular-nums leading-none ${
                    urgentTasksCount > 0
                      ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      : 'text-[#15803D] dark:text-[#6EE7B7]'
                  }`}
                >
                  {urgentTasksCount}
                </span>
                <span className="text-[14px] font-bold text-ink-secondary">
                  건 긴급 대기 · 총 미완료 {pendingTasksCount}건
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('tasks')}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-accent dark:text-ink flex items-center justify-center transition cursor-pointer shrink-0"
              title="준비 과제 전체 관리로 이동"
              aria-label="준비 과제 전체 관리로 이동"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 space-y-2 py-1">
            {urgentTasks.length === 0 ? (
              <p className="text-[14px] text-[#15803D] dark:text-[#6EE7B7] font-semibold py-3">
                대기 중인 긴급 과제가 없습니다. 모든 준비가 순조롭습니다.
              </p>
            ) : (
              urgentTasks.map((tsk) => (
                <div
                  key={tsk.id}
                  className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-[5px] bg-elevated border border-line"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => canToggleTasks && onToggleTask(tsk.id)}
                      disabled={!canToggleTasks}
                      className="w-4.5 h-4.5 rounded-[3px] border border-[#94A3B8] dark:border-line-strong bg-surface hover:border-accent flex items-center justify-center shrink-0 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      title={
                        !canToggleTasks
                          ? '과제 완료 처리는 팀 리더만 가능합니다'
                          : '과제 완료 처리'
                      }
                      aria-label={
                        !canToggleTasks
                          ? '과제 완료 처리는 팀 리더만 가능합니다'
                          : `${mask(tsk.title)} 완료 처리`
                      }
                    >
                      {tsk.status === '완료' && <Check className="w-3 h-3 text-[#15803D] dark:text-[#6EE7B7]" />}
                    </button>
                    <span
                      className="text-[13.5px] font-semibold text-ink truncate"
                      title={mask(tsk.title)}
                    >
                      {mask(tsk.title)}
                    </span>
                  </div>
                  <span
                    className={`text-[11.5px] font-extrabold shrink-0 ${
                      tsk.priority === '긴급'
                        ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                        : tsk.priority === '높음'
                        ? 'text-status-amber'
                        : 'text-ink-secondary'
                    }`}
                  >
                    {tsk.priority}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-line">
            <div className="flex items-center justify-between text-[12.5px] text-ink-secondary font-medium tabular-nums mb-1.5">
              <span>전체 과제 달성률 <strong className="text-ink">{tasksRate}%</strong></span>
              <span>{completedTasksCount} / {totalTasksCount}건 완료</span>
            </div>
            <div className="w-full h-1.5 bg-line dark:bg-elevated rounded-full overflow-hidden">
              <div
                className="h-full bg-accent dark:bg-[#6EE7B7] transition-all duration-300"
                style={{ width: `${Math.min(100, tasksRate)}%` }}
              />
            </div>
          </div>
        </div>

        {/* PRIORITY CARD 3: BUDGET HEALTH SPOTLIGHT (High-Contrast Financial Card) */}
        <div
          className={`bg-surface border-t-[3px] ${
            budgetHealth.tone === 'danger'
              ? 'border-t-[#B91C1C] dark:border-t-[#FCA5A5]'
              : budgetHealth.tone === 'warning'
              ? 'border-t-status-amber'
              : 'border-t-[#15803D] dark:border-t-[#6EE7B7]'
          } border-x border-b border-line-strong rounded-[8px] p-6 shadow-sm dark:shadow-none flex flex-col justify-between gap-4`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[13px] font-bold text-ink-secondary">
                <Wallet className="w-4 h-4 text-highlight shrink-0" />
                <span>{mask('선교 재정 건전성')}</span>
              </div>
              <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                <span className="text-[28px] sm:text-[30px] font-extrabold text-ink font-mono tabular-nums leading-none">
                  {formatCurrency(budgetBalance)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('budget')}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-accent dark:text-ink flex items-center justify-center transition cursor-pointer shrink-0"
              title={mask('선교 재정 장부로 이동')}
              aria-label={mask('선교 재정 장부로 이동')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[5px] bg-elevated border border-line">
            <span className="text-[12.5px] font-semibold text-ink-secondary">재정 상태</span>
            <span
              className={`text-[12.5px] font-extrabold ${
                budgetHealth.tone === 'danger'
                  ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                  : budgetHealth.tone === 'warning'
                  ? 'text-status-amber'
                  : 'text-[#15803D] dark:text-[#6EE7B7]'
              }`}
            >
              {budgetHealth.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[13px] font-mono tabular-nums">
            <div className="px-3 py-2 rounded-[5px] bg-elevated">
              <span className="text-[11.5px] font-sans text-ink-muted block">누적 수입</span>
              <span className="font-bold text-[#15803D] dark:text-[#6EE7B7]">+{formatCurrency(totalBudgetIncome)}</span>
            </div>
            <div className="px-3 py-2 rounded-[5px] bg-elevated">
              <span className="text-[11.5px] font-sans text-ink-muted block">누적 지출</span>
              <span className="font-bold text-[#B91C1C] dark:text-[#FCA5A5]">-{formatCurrency(totalBudgetExpense)}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-line">
            <div className="flex items-center justify-between text-[12.5px] text-ink-secondary font-medium tabular-nums mb-1.5">
              <span>목표 {formatCurrency(estimatedBudget)}</span>
              <span>집행률 <strong className="text-ink">{budgetExecutionRate}%</strong></span>
            </div>
            <div className="w-full h-1.5 bg-line dark:bg-elevated rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  budgetHealth.tone === 'danger'
                    ? 'bg-[#B91C1C] dark:bg-[#FCA5A5]'
                    : budgetHealth.tone === 'warning'
                    ? 'bg-status-amber'
                    : 'bg-[#15803D] dark:bg-[#6EE7B7]'
                }`}
                style={{ width: `${Math.min(100, budgetExecutionRate)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECONDARY ACTIVITY FEEDS & QUICK LINKS (Clean Two-Column Grid Below, Lighter Weight) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: Activity Feeds (Schedule & Recent Finance) */}
        <div className="space-y-6">
          {/* Feed 1: 다가오는 사역 일정 */}
          <div className="bg-surface border border-line rounded-[8px] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line bg-elevated">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-ink-secondary" />
                <h3 className="font-bold text-[16px] text-ink">{mask('사역 일정 피드')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('schedule')}
                className="w-8 h-8 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink-secondary dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink flex items-center justify-center transition cursor-pointer"
                title={mask('사역 일정 전체보기')}
                aria-label={mask('사역 일정 전체보기')}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-[14px] text-ink-muted py-10 text-center">{mask('등록된 사역 일정이 없습니다.')}</p>
            ) : (
              <div className="divide-y divide-line">
                {upcomingEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="px-5 py-3 hover:bg-surface-hover transition flex items-center gap-3 text-[14px]"
                  >
                    <EditorialCategoryBadge category={evt.category} />
                    <span className="font-mono text-[12.5px] font-bold text-ink-muted shrink-0 tabular-nums">
                      {evt.date}
                    </span>
                    <span className="font-medium text-ink truncate min-w-0 flex-1" title={mask(evt.title)}>
                      {mask(evt.title)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Feed 2: 최근 재정 입출금 내역 */}
          <div className="bg-surface border border-line rounded-[8px] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line bg-elevated">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-ink-secondary" />
                <h3 className="font-bold text-[16px] text-ink">{mask('최근 재정 집행 내역')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('budget')}
                className="w-8 h-8 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink-secondary dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink flex items-center justify-center transition cursor-pointer"
                title={mask('선교 재정 장부로 이동')}
                aria-label={mask('선교 재정 장부로 이동')}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentBudgetItems.length === 0 ? (
              <p className="text-[14px] text-ink-muted py-10 text-center">{mask('등록된 재정 내역이 없습니다.')}</p>
            ) : (
              <div className="divide-y divide-line">
                {recentBudgetItems.map((item) => (
                  <div
                    key={item.id}
                    className="px-5 py-3 hover:bg-surface-hover transition flex items-center justify-between gap-3 text-[14px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="font-mono text-[12px] text-ink-muted shrink-0 tabular-nums">
                        {item.date || '-'}
                      </span>
                      <p className="font-medium text-ink truncate" title={mask(item.description)}>
                        {mask(item.description)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {item.income > 0 && (
                        <p className="font-bold text-[#15803D] dark:text-[#6EE7B7] font-mono tabular-nums text-[14px]">
                          +{formatCurrency(item.income)}
                        </p>
                      )}
                      {item.expense > 0 && (
                        <p className="font-bold text-[#B91C1C] dark:text-[#FCA5A5] font-mono tabular-nums text-[14px]">
                          -{formatCurrency(item.expense)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Quick Links (Logistics & Docs) + Team Roster Feed */}
        <div className="space-y-6">
          {/* Quick Links: 현장 물류 · 문서 바로가기 */}
          <div className="bg-surface border border-line rounded-[8px] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line bg-elevated">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-ink-secondary" />
                <h3 className="font-bold text-[16px] text-ink">{mask('현장 물류 · 문서 빠른 이동')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('documents')}
                className="w-8 h-8 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink-secondary dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink flex items-center justify-center transition cursor-pointer"
                title={mask('선교 문서·안내로 이동')}
                aria-label={mask('선교 문서·안내로 이동')}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { tab: 'documents' as MainTabType, label: '선교 문서·안내', count: `${documents.length}건`, icon: FileText },
                { tab: 'tasks' as MainTabType, label: '준비 과제·물품', count: `${totalTasksCount}건`, icon: CheckSquare },
                { tab: 'accommodations' as MainTabType, label: '숙소', count: `${accommodations.length}곳`, icon: Bed },
                { tab: 'vehicles' as MainTabType, label: '차량', count: `${vehicles.length}대`, icon: Car },
                { tab: 'venues' as MainTabType, label: '예배·사역지', count: `${venues.length}곳`, icon: MapPin },
                { tab: 'vendors' as MainTabType, label: '현지 협력처', count: `${vendors.length}처`, icon: Handshake },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <button
                    key={link.tab}
                    type="button"
                    onClick={() => onNavigateTab(link.tab)}
                    className="p-3 rounded-[6px] bg-[#F8FAFC] hover:bg-accent-soft border border-line hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover dark:border-line-strong dark:hover:border-accent text-left transition cursor-pointer group flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-4 h-4 text-ink-secondary group-hover:text-accent dark:text-ink-secondary dark:group-hover:text-accent" />
                      <span className="font-mono text-[13px] font-bold text-accent tabular-nums">
                        {link.count}
                      </span>
                    </div>
                    <span className="text-[13px] font-bold text-ink truncate">
                      {mask(link.label)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feed 3: 선교 팀원 및 인솔 조직 */}
          <div className="bg-surface border border-line rounded-[8px] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line bg-elevated">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-ink-secondary" />
                <h3 className="font-bold text-[16px] text-ink">{mask('핵심 인솔 및 팀원 현황')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('attendees')}
                className="w-8 h-8 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-line-strong hover:border-accent text-ink-secondary dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:text-ink flex items-center justify-center transition cursor-pointer"
                title={mask('선교 팀원 전체 명단으로 이동')}
                aria-label={mask('선교 팀원 전체 명단으로 이동')}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {keyAttendees.length === 0 ? (
              <p className="text-[14px] text-ink-muted py-10 text-center">{mask('등록된 선교 팀원이 없습니다.')}</p>
            ) : (
              <div className="divide-y divide-line">
                {keyAttendees.map((att) => (
                  <div
                    key={att.id}
                    className="px-5 py-3 hover:bg-surface-hover transition flex items-center justify-between gap-3 text-[14px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-ink truncate">
                        {att.name}
                      </span>
                      <span className="text-[12.5px] font-medium text-ink-secondary shrink-0">
                        {mask(att.position)}
                      </span>
                      <span className="text-[12.5px] text-ink-muted truncate">
                        · {mask(att.role)}
                      </span>
                    </div>
                    <span
                      className={`text-[12.5px] font-bold shrink-0 ${
                        att.status === '참여확정'
                          ? 'text-[#15803D] dark:text-[#6EE7B7]'
                          : 'text-ink-secondary'
                      }`}
                    >
                      {mask(att.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. MODALS */}

      {/* Edit Project Modal */}
      <BaseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        size="lg"
        fixedBodyHeight="h-[min(480px,64dvh)]"
        onSubmit={handleSaveEdit}
        preventClose={isSubmitting}
        icon={<Pencil className="w-4 h-4" />}
        title={mask('비전트립 프로젝트 정보 수정')}
        subtitle="프로젝트 기본 정보 및 일정·목표 예산을 편집합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
              disabled={isSubmitting}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              type="submit"
              variant="primary"
              disabled={isSubmitting}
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
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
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
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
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
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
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
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">인솔 단장 / 책임자</label>
              <input
                type="text"
                value={editLeaderName}
                onChange={(e) => setEditLeaderName(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">인솔자 연락처</label>
              <input
                type="text"
                value={editLeaderContact}
                onChange={(e) => setEditLeaderContact(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent font-mono tabular-nums"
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
              placeholder={mask('예: 땅 끝까지 이르러 내 증인이 되리라 (행 1:8)')}
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">{mask('사역 비전 및 개요')}</label>
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full p-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent resize-none"
            />
          </div>
        </div>
      </BaseModal>

      {/* Create Project Modal */}
      <BaseModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        size="lg"
        fixedBodyHeight="h-[min(480px,64dvh)]"
        onSubmit={handleSaveCreate}
        preventClose={isSubmitting}
        icon={<Plus className="w-4 h-4" />}
        title={mask('새 비전트립 프로젝트 등록')}
        subtitle="신규 파견 일정과 사역지 기본 구성을 등록합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setIsCreateModalOpen(false)}
              disabled={isSubmitting}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              type="submit"
              variant="primary"
              disabled={isSubmitting}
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
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 국가 *</label>
              <input
                type="text"
                required
                placeholder="예: 인도네시아, 태국, 캄보디아, 일본 등"
                value={createCountry}
                onChange={(e) => setCreateCountry(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">파견 부서 및 대상</label>
              <input
                type="text"
                value={createTargetGroup}
                onChange={(e) => setCreateTargetGroup(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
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
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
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
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">인솔 단장 / 책임자</label>
              <input
                type="text"
                placeholder={mask('예: 김선우 목사')}
                value={createLeaderName}
                onChange={(e) => setCreateLeaderName(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">인솔자 연락처</label>
              <input
                type="text"
                placeholder="010-0000-0000"
                value={createLeaderContact}
                onChange={(e) => setCreateLeaderContact(e.target.value)}
                className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent font-mono tabular-nums"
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
              className="w-full h-10 px-3.5 bg-elevated border border-line-strong rounded-[6px] text-sm text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              id="create-copy-active-checkbox"
              checked={createCopyActive}
              onChange={(e) => setCreateCopyActive(e.target.checked)}
              className="accent-accent cursor-pointer w-4 h-4"
            />
            <label htmlFor="create-copy-active-checkbox" className="text-xs font-medium text-ink-secondary cursor-pointer">
              현재 활성 프로젝트의 기본 일정 및 템플릿 항목 복사
            </label>
          </div>
        </div>
      </BaseModal>

      {/* Delete Confirmation Modal */}
      <BaseModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        size="sm"
        preventClose={isSubmitting}
        icon={<Trash2 className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />}
        title="비전트립 프로젝트 삭제 확인"
        subtitle="이 작업은 되돌릴 수 없습니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isSubmitting}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="danger"
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
              icon={<Trash2 className="w-4 h-4" />}
              label="프로젝트 삭제 실행"
            />
          </>
        }
      >
        <p className="text-sm text-ink-secondary leading-relaxed">
          정말로 <strong className="text-ink">'{project.name}'</strong> 프로젝트를 삭제하시겠습니까?
          해당 프로젝트와 연계된 모든 사역 데이터가 삭제됩니다.
        </p>
      </BaseModal>
    </div>
  );
}
