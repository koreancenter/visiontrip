import { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileSpreadsheet,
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
}: ProjectDashboardViewProps) {
  const { mask } = useCamouflage();
  const canManageProjects = Boolean(effectiveAccess?.permissions?.canManageProjects);
  const canToggleTasks = effectiveAccess
    ? effectiveAccess.permissions.canManageTasks
    : false;

  // Modal states for editing and creating projects
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Automatically open create modal when triggered from header (only if permitted)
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

  // Initialize edit modal with project data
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
      // Reset form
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

  // Statistics calculations
  const confirmedAttendees = useMemo(
    () => attendees.filter((a) => a.status === '참여확정' || a.status === '현지합류').length,
    [attendees]
  );
  const targetAttendees = project?.targetAttendeesCount || 15;
  const attendeesRate = targetAttendees > 0 ? Math.round((confirmedAttendees / targetAttendees) * 100) : 0;

  const totalEventsCount = events.length;
  const completedEventsCount = events.filter((e) => e.status === '완료').length;
  const eventsRate = totalEventsCount > 0 ? Math.round((completedEventsCount / totalEventsCount) * 100) : 0;

  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.status === '완료').length;
  const urgentTasksCount = tasks.filter((t) => (t.priority === '긴급' || t.priority === '높음') && t.status !== '완료').length;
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
      .slice(0, 6);
  }, [attendees]);

  // Urgent pending tasks
  const urgentTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== '완료')
      .sort((a, b) => {
        const pMap: Record<string, number> = { 긴급: 0, 높음: 1, 보통: 2, 낮음: 3 };
        return (pMap[a.priority] ?? 2) - (pMap[b.priority] ?? 2);
      })
      .slice(0, 4);
  }, [tasks]);

  // Recent budget entries
  const recentBudgetItems = useMemo(() => {
    return [...budget]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 4);
  }, [budget]);

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[#475569] dark:text-[#C7C1B5] space-y-5 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 shadow-xs dark:shadow-none">
        <LayoutDashboard className="w-10 h-10 text-[#1B4332] dark:text-[#E2C38B]" />
        <div className="text-center space-y-2">
          <p className="text-[20px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">{mask('선택된 비전트립 프로젝트가 없습니다')}</p>
          <p className="text-[15px] text-[#475569] dark:text-[#C7C1B5] leading-relaxed">{mask('상단 좌측 프로젝트 선택 메뉴에서 사역 프로젝트를 선택해 주세요.')}</p>
        </div>
        {canManageProjects && (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="w-10 h-10 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] flex items-center justify-center transition cursor-pointer"
            title={mask('새 비전트립 프로젝트 추가')}
            aria-label={mask('새 비전트립 프로젝트 추가')}
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12">
      {/* 1. PROJECT HERO / EXECUTIVE EDITORIAL BANNER */}
      <section className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-6 shadow-xs dark:shadow-none">
        <div className="space-y-6">
          {/* Top Row: Project Title & Icon-Only Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 py-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#475569] dark:text-[#C7C1B5] uppercase tracking-wider">
                <span>{mask(project.country || 'VISION TRIP')}</span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">·</span>
                <span className="bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/40 rounded-[3px] px-2.5 py-0.5 font-bold">
                  {project.status || '준비중'}
                </span>
              </div>
              <h1
                className="text-[32px] sm:text-[36px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-tight break-keep leading-tight"
                title={mask(project.name)}
              >
                {mask(project.name)}
              </h1>
            </div>

            {/* Action Buttons: Strictly Icon-Only per RULE[AGENTS_md] */}
            <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto" aria-label="프로젝트 액션 버튼 그룹">
              {canManageProjects && (
                <button
                  type="button"
                  onClick={handleOpenEditModal}
                  className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer flex items-center justify-center"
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
                  className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:text-[#F7F4ED] transition cursor-pointer flex items-center justify-center"
                  title="프로젝트 복제"
                  aria-label="프로젝트 복제"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] transition cursor-pointer flex items-center justify-center"
                title={mask('사역 대시보드 인쇄 및 PDF 저장')}
                aria-label={mask('사역 대시보드 인쇄 및 PDF 저장')}
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] transition cursor-pointer flex items-center justify-center disabled:opacity-40"
                title="데이터 새로고침"
                aria-label="데이터 새로고침"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#1B4332] dark:text-[#E2C38B]' : ''}`} />
              </button>
              {canManageProjects && (
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#FEF2F2] border border-[#CBD5E1] hover:border-[#FECACA] text-[#475569] hover:text-[#B91C1C] dark:bg-[#302422] dark:hover:bg-[#2D1919] dark:border-[#F7F4ED]/20 dark:hover:border-[#FCA5A5]/50 dark:text-[#C7C1B5] dark:hover:text-[#FCA5A5] transition cursor-pointer flex items-center justify-center"
                  title="프로젝트 삭제"
                  aria-label="프로젝트 삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {effectiveAccess && !effectiveAccess.isSuperAdmin && (
            <div
              className={`px-4 py-2.5 border rounded-[4px] text-[13.5px] font-medium flex flex-wrap items-center justify-between gap-2 ${
                effectiveAccess.isReadOnlyForProject
                  ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] dark:bg-[#302422] dark:border-[#F7F4ED]/16 dark:text-[#C7C1B5]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309] dark:bg-[#2B2519] dark:border-[#E2C38B]/40 dark:text-[#E2C38B]'
              }`}
            >
              <span>
                {effectiveAccess.isReadOnlyForProject
                  ? `열람 전용 모드 (${SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]}) · 이 프로젝트에 대한 편집 권한이 지정되지 않았습니다.`
                  : `이 프로젝트 담당 권한: ${SHORT_ROLE_LABELS[effectiveAccess.effectiveRole]} · 프로젝트 신설·복제·삭제는 최고 관리자 전용입니다.`}
              </span>
            </div>
          )}

          {/* Key Meta Specs - Flat Architectural Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-6 pt-5 pb-1 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14">
            <div className="min-w-0">
              <span className="text-[#64748B] dark:text-[#948E82] text-[13px] font-semibold block mb-1">{mask('사역지 / 거점')}</span>
              <p className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[15px] truncate min-w-0" title={mask(project.destination)}>
                {mask(project.destination)}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[#64748B] dark:text-[#948E82] text-[13px] font-semibold block mb-1">파견 기간</span>
              <p className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-mono tabular-nums whitespace-nowrap">
                {project.startDate} ~ {project.endDate}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[#64748B] dark:text-[#948E82] text-[13px] font-semibold block mb-1">{mask('인솔 단장 / 책임자')}</span>
              <p className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[15px] truncate min-w-0">
                {mask(project.leaderName)}
                {project.leaderContact && (
                  <span className="text-[#475569] dark:text-[#C7C1B5] font-mono text-[13px] ml-1.5 font-medium tabular-nums">
                    ({project.leaderContact})
                  </span>
                )}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[#64748B] dark:text-[#948E82] text-[13px] font-semibold block mb-1">파견 부서 및 대상</span>
              <p className="font-bold text-[#0F172A] dark:text-[#F7F4ED] text-[15px] truncate min-w-0">
                {mask(project.targetGroup || '청년선교부')}
              </p>
            </div>
          </div>

          {/* Scripture Verse & Mission Vision Quote */}
          {project.theme && (
            <div className="flex items-baseline gap-2.5 pt-3 border border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex-wrap sm:flex-nowrap min-w-0 bg-[#F8FAFC] dark:bg-[#302422] rounded-[4px] px-4 py-3">
              <span className="text-[#1B4332] dark:text-[#E2C38B] font-extrabold text-[13px] shrink-0">
                주제 표어
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">·</span>
              <p className="font-serif italic text-[#0F172A] dark:text-[#F7F4ED] text-[15px] font-medium break-keep min-w-0 leading-relaxed" title={mask(project.theme)}>
                "{mask(project.theme)}"
              </p>
            </div>
          )}

          {/* Description */}
          {project.description && (
            <p className="text-[15px] text-[#334155] dark:text-[#C7C1B5] leading-relaxed break-keep">
              {mask(project.description)}
            </p>
          )}
        </div>
      </section>

      {/* 2. CORE MINISTRY 4-KPI SUMMARY CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label={mask('사역 핵심 지표')}>
        {/* KPI 1: 선교 팀원 */}
        <div className="p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shadow-xs dark:shadow-none flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[13px] text-[#475569] dark:text-[#C7C1B5] font-bold">{mask('선교 팀원 현황')}</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-[28px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                  {confirmedAttendees}
                </span>
                <span className="text-[15px] text-[#64748B] dark:text-[#948E82] font-mono font-semibold tabular-nums">
                  / {targetAttendees}명
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('attendees')}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
              title={mask('선교 팀원 전체 관리로 이동')}
              aria-label={mask('선교 팀원 전체 관리로 이동')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#E2E8F0] dark:bg-[#302422] rounded-full overflow-hidden mb-2.5">
              <div
                className="h-full bg-[#1B4332] dark:bg-[#E2C38B] transition-all duration-300"
                style={{ width: `${Math.min(100, attendeesRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[13px] text-[#64748B] dark:text-[#948E82] font-medium tabular-nums">
              <span>목표 대비 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{attendeesRate}%</strong> 확정</span>
              <span>대기 {Math.max(0, targetAttendees - confirmedAttendees)}명</span>
            </div>
          </div>
        </div>

        {/* KPI 2: 사역 일정 */}
        <div className="p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shadow-xs dark:shadow-none flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[13px] text-[#475569] dark:text-[#C7C1B5] font-bold">{mask('사역 일정 현황')}</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-[28px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                  {totalEventsCount}
                </span>
                <span className="text-[15px] text-[#64748B] dark:text-[#948E82] font-mono font-semibold">건 등록</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('schedule')}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
              title={mask('사역 3단 캘린더 일정으로 이동')}
              aria-label={mask('사역 3단 캘린더 일정으로 이동')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#E2E8F0] dark:bg-[#302422] rounded-full overflow-hidden mb-2.5">
              <div
                className="h-full bg-[#1E3A8A] dark:bg-[#F7F4ED] transition-all duration-300"
                style={{ width: `${Math.min(100, eventsRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[13px] text-[#64748B] dark:text-[#948E82] font-medium tabular-nums">
              <span>완료 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{completedEventsCount}</strong>건</span>
              <span>진행예정 {Math.max(0, totalEventsCount - completedEventsCount)}건</span>
            </div>
          </div>
        </div>

        {/* KPI 3: 준비 과제 & 물품 */}
        <div className="p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shadow-xs dark:shadow-none flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[13px] text-[#475569] dark:text-[#C7C1B5] font-bold">준비 과제 & 물품</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-[28px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                  {completedTasksCount}
                </span>
                <span className="text-[15px] text-[#64748B] dark:text-[#948E82] font-mono font-semibold tabular-nums">
                  / {totalTasksCount}건
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('tasks')}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
              title="준비 과제 및 패킹 물품으로 이동"
              aria-label="준비 과제 및 패킹 물품으로 이동"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#E2E8F0] dark:bg-[#302422] rounded-full overflow-hidden mb-2.5">
              <div
                className="h-full bg-[#15803D] dark:bg-[#6EE7B7] transition-all duration-300"
                style={{ width: `${Math.min(100, tasksRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[13px] text-[#64748B] dark:text-[#948E82] font-medium tabular-nums">
              <span>달성률 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{tasksRate}%</strong></span>
              {urgentTasksCount > 0 ? (
                <span className="text-[#B91C1C] dark:text-[#FCA5A5] font-bold">긴급 {urgentTasksCount}건</span>
              ) : (
                <span>긴급 과제 없음</span>
              )}
            </div>
          </div>
        </div>

        {/* KPI 4: 선교 재정 */}
        <div className="p-6 bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shadow-xs dark:shadow-none flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[13px] text-[#475569] dark:text-[#C7C1B5] font-bold">{mask('선교 재정 잔액')}</span>
              <div className="mt-2">
                <span className="text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] font-mono tabular-nums">
                  {formatCurrency(budgetBalance)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('budget')}
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
              title={mask('선교 재정 장부로 이동')}
              aria-label={mask('선교 재정 장부로 이동')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#E2E8F0] dark:bg-[#302422] rounded-full overflow-hidden mb-2.5">
              <div
                className="h-full bg-[#B45309] dark:bg-[#FCD34D] transition-all duration-300"
                style={{ width: `${Math.min(100, budgetExecutionRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[13px] text-[#64748B] dark:text-[#948E82] font-medium tabular-nums">
              <span>목표 {formatCurrency(estimatedBudget)}</span>
              <span>집행 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">{budgetExecutionRate}%</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TWO-COLUMN OPERATIONAL SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* COLUMN 1: UPCOMING SCHEDULE & FIELD LOGISTICS */}
        <div className="space-y-10">
          {/* Section: 핵심 사역 일정 타임라인 */}
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715]">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                <h3 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">{mask('사역 일정 주요 하이라이트')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('schedule')}
                className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                title={mask('사역 일정 전체보기')}
                aria-label={mask('사역 일정 전체보기')}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-[15px] text-[#64748B] dark:text-[#948E82] py-12 text-center">{mask('등록된 사역 일정이 없습니다.')}</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12">
                {upcomingEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center gap-3 text-[15px]"
                  >
                    <EditorialCategoryBadge category={evt.category} />
                    <span className="font-mono text-[13px] font-bold text-[#64748B] dark:text-[#948E82] shrink-0 tabular-nums">
                      {evt.date}
                    </span>
                    <span className="font-semibold text-[15px] text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0 flex-1 leading-relaxed" title={mask(evt.title)}>
                      {mask(evt.title)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: 현장 인프라 & 숙소/차량/사역지 */}
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715]">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                <h3 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">{mask('현장 지원 인프라 및 거점')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('accommodations')}
                className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                title="현장 지원 및 숙소로 이동"
                aria-label="현장 지원 및 숙소로 이동"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12 text-[15px]">
              <div className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Bed className="w-4 h-4 text-[#475569] dark:text-[#C7C1B5] shrink-0" />
                  <span className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0">{mask('숙소 / 선교관')}</span>
                </div>
                <span className="font-mono text-[15px] font-bold text-[#1B4332] dark:text-[#E2C38B] shrink-0 tabular-nums">{accommodations.length}곳</span>
              </div>

              <div className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Car className="w-4 h-4 text-[#475569] dark:text-[#C7C1B5] shrink-0" />
                  <span className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0">이동 차량</span>
                </div>
                <span className="font-mono text-[15px] font-bold text-[#1B4332] dark:text-[#E2C38B] shrink-0 tabular-nums">{vehicles.length}대</span>
              </div>

              <div className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MapPin className="w-4 h-4 text-[#475569] dark:text-[#C7C1B5] shrink-0" />
                  <span className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0">{mask('사역지 / 협력교회')}</span>
                </div>
                <span className="font-mono text-[15px] font-bold text-[#1B4332] dark:text-[#E2C38B] shrink-0 tabular-nums">{venues.length}곳</span>
              </div>

              <div className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Handshake className="w-4 h-4 text-[#475569] dark:text-[#C7C1B5] shrink-0" />
                  <span className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0">{mask('협력 선교사 / 기관')}</span>
                </div>
                <span className="font-mono text-[15px] font-bold text-[#1B4332] dark:text-[#E2C38B] shrink-0 tabular-nums">{vendors.length}처</span>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMN 2: TEAM ROSTER, TASKS & BUDGET */}
        <div className="space-y-10">
          {/* Section: 선교 팀원 및 인솔 조직도 */}
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715]">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                <h3 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">{mask('선교 팀원 및 인솔 조직')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('attendees')}
                className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                title={mask('선교 팀원 전체 명단으로 이동')}
                aria-label={mask('선교 팀원 전체 명단으로 이동')}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {keyAttendees.length === 0 ? (
              <p className="text-[15px] text-[#64748B] dark:text-[#948E82] py-12 text-center">{mask('등록된 선교 팀원이 없습니다.')}</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12">
                {keyAttendees.map((att) => (
                  <div
                    key={att.id}
                    className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3 text-[15px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                        {att.name}
                      </span>
                      <span className="text-[13px] font-medium text-[#475569] dark:text-[#C7C1B5]">
                        {mask(att.position)}
                      </span>
                      <span className="text-[13px] text-[#64748B] dark:text-[#948E82] truncate">
                        · {mask(att.role)}
                      </span>
                    </div>
                    <span
                      className={`text-[13px] font-bold shrink-0 ${
                        att.status === '참여확정'
                          ? 'text-[#15803D] dark:text-[#6EE7B7]'
                          : 'text-[#475569] dark:text-[#C7C1B5]'
                      }`}
                    >
                      {mask(att.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: 준비 과제 및 긴급 체크리스트 */}
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715]">
              <div className="flex items-center gap-2.5">
                <CheckSquare className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                <h3 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">핵심 준비 과제 및 체크리스트</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('tasks')}
                className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                title="과제 및 물품 전체 관리로 이동"
                aria-label="과제 및 물품 전체 관리로 이동"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {urgentTasks.length === 0 ? (
              <p className="text-[15px] text-[#64748B] dark:text-[#948E82] py-10 text-center">대기 중인 긴급 과제가 없습니다. 모든 과제가 완료되었습니다.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12">
                {urgentTasks.map((tsk) => (
                  <div
                    key={tsk.id}
                    className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3 text-[15px]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => canToggleTasks && onToggleTask(tsk.id)}
                        disabled={!canToggleTasks}
                        className="w-5 h-5 rounded-[3px] border border-[#CBD5E1] dark:border-[#F7F4ED]/35 bg-[#F8FAFC] dark:bg-[#302422] hover:border-[#1B4332] dark:hover:border-[#E2C38B] flex items-center justify-center text-[#0F172A] dark:text-[#F7F4ED] shrink-0 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        title={
                          !canToggleTasks
                            ? '과제 완료 처리는 담당 관리자만 가능합니다'
                            : tsk.status === '완료'
                            ? '미완료로 변경'
                            : '과제 완료 처리'
                        }
                        aria-label={
                          !canToggleTasks
                            ? '과제 완료 처리는 담당 관리자만 가능합니다'
                            : tsk.status === '완료'
                            ? '미완료로 변경'
                            : '과제 완료 처리'
                        }
                      >
                        {tsk.status === '완료' && <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#6EE7B7]" />}
                      </button>
                      <p className={`text-[15px] font-semibold text-[#0F172A] dark:text-[#F7F4ED] truncate leading-relaxed ${tsk.status === '완료' ? 'line-through text-[#64748B] dark:text-[#948E82]' : ''}`} title={mask(tsk.title)}>
                        {mask(tsk.title)}
                      </p>
                    </div>
                    <span
                      className={`text-[13px] font-extrabold shrink-0 ${
                        tsk.priority === '긴급'
                          ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                          : tsk.priority === '높음'
                          ? 'text-[#B45309] dark:text-[#FCD34D]'
                          : 'text-[#475569] dark:text-[#C7C1B5]'
                      }`}
                    >
                      {tsk.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: 선교 재정 최근 입출금 내역 */}
          <div className="bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715]">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-[#1B4332] dark:text-[#E2C38B]" />
                <h3 className="font-bold text-[20px] sm:text-[22px] text-[#0F172A] dark:text-[#F7F4ED]">{mask('최근 재정 집행 내역')}</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('budget')}
                className="w-9 h-9 rounded-[4px] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 dark:text-[#F7F4ED] flex items-center justify-center transition cursor-pointer"
                title={mask('선교 재정 장부로 이동')}
                aria-label={mask('선교 재정 장부로 이동')}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {recentBudgetItems.length === 0 ? (
              <p className="text-[15px] text-[#64748B] dark:text-[#948E82] py-10 text-center">{mask('등록된 재정 내역이 없습니다.')}</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/12">
                {recentBudgetItems.map((item) => (
                  <div
                    key={item.id}
                    className="px-6 py-3.5 min-h-[54px] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 transition flex items-center justify-between gap-3 text-[15px]"
                  >
                    <p className="font-semibold text-[#0F172A] dark:text-[#F7F4ED] truncate min-w-0 flex-1 leading-relaxed" title={mask(item.description)}>
                      {mask(item.description)}
                    </p>
                    <div className="text-right shrink-0">
                      {item.income > 0 && (
                        <p className="font-bold text-[#15803D] dark:text-[#6EE7B7] font-mono tabular-nums text-[15px]">
                          +{formatCurrency(item.income)}
                        </p>
                      )}
                      {item.expense > 0 && (
                        <p className="font-bold text-[#B91C1C] dark:text-[#FCA5A5] font-mono tabular-nums text-[15px]">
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
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">프로젝트 명칭 *</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 국가 *</label>
              <input
                type="text"
                required
                value={editCountry}
                onChange={(e) => setEditCountry(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">진행 상태</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as VisionTripProject['status'])}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              >
                <option value="계획단계" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">계획단계</option>
                <option value="준비중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">준비중</option>
                <option value="진행중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">진행중</option>
                <option value="완료" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">완료</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('사역지 및 거점 센터')} *</label>
            <input
              type="text"
              required
              value={editDestination}
              onChange={(e) => setEditDestination(e.target.value)}
              className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 시작일 *</label>
              <input
                type="date"
                required
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 종료일 *</label>
              <input
                type="date"
                required
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">인솔 단장 / 책임자</label>
              <input
                type="text"
                value={editLeaderName}
                onChange={(e) => setEditLeaderName(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">인솔자 연락처</label>
              <input
                type="text"
                value={editLeaderContact}
                onChange={(e) => setEditLeaderContact(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">목표 파견 팀원 수 (명)</label>
              <input
                type="number"
                min="1"
                value={editTargetAttendees}
                onChange={(e) => setEditTargetAttendees(Number(e.target.value))}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">목표 예산 (원)</label>
              <input
                type="number"
                min="0"
                step="100000"
                value={editEstimatedBudget}
                onChange={(e) => setEditEstimatedBudget(Number(e.target.value))}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('주제 말씀 / 성경 구절')}</label>
            <input
              type="text"
              value={editTheme}
              onChange={(e) => setEditTheme(e.target.value)}
              placeholder={mask('예: 땅 끝까지 이르러 내 증인이 되리라 (행 1:8)')}
              className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('사역 비전 및 개요')}</label>
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full p-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] resize-none"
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
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">프로젝트 명칭 *</label>
            <input
              type="text"
              required
              placeholder={mask('예: 2026 인도네시아 발리 케이웨이브 미션 선교센터 비전트립')}
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 국가 *</label>
              <input
                type="text"
                required
                placeholder="예: 인도네시아, 태국, 캄보디아, 일본 등"
                value={createCountry}
                onChange={(e) => setCreateCountry(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 부서 및 대상</label>
              <input
                type="text"
                value={createTargetGroup}
                onChange={(e) => setCreateTargetGroup(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('사역지 및 거점 센터')} *</label>
            <input
              type="text"
              required
              placeholder={mask('예: 발리 케이웨이브 미션 선교센터')}
              value={createDestination}
              onChange={(e) => setCreateDestination(e.target.value)}
              className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 시작일</label>
              <input
                type="date"
                value={createStartDate}
                onChange={(e) => setCreateStartDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">파견 종료일</label>
              <input
                type="date"
                value={createEndDate}
                onChange={(e) => setCreateEndDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">인솔 단장 / 책임자</label>
              <input
                type="text"
                placeholder={mask('예: 김선우 목사')}
                value={createLeaderName}
                onChange={(e) => setCreateLeaderName(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">인솔자 연락처</label>
              <input
                type="text"
                placeholder="010-0000-0000"
                value={createLeaderContact}
                onChange={(e) => setCreateLeaderContact(e.target.value)}
                className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B] font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('주제 말씀 / 성경 구절')}</label>
            <input
              type="text"
              placeholder={mask('예: 일어나라 빛을 발하라 (사 60:1)')}
              value={createTheme}
              onChange={(e) => setCreateTheme(e.target.value)}
              className="w-full h-10 px-3.5 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 rounded-[6px] text-sm text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              id="create-copy-active-checkbox"
              checked={createCopyActive}
              onChange={(e) => setCreateCopyActive(e.target.checked)}
              className="accent-[#1B4332] dark:accent-[#E2C38B] cursor-pointer w-4 h-4"
            />
            <label htmlFor="create-copy-active-checkbox" className="text-xs font-medium text-[#334155] dark:text-[#C7C1B5] cursor-pointer">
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
        <p className="text-sm text-[#334155] dark:text-[#C7C1B5] leading-relaxed">
          정말로 <strong className="text-[#0F172A] dark:text-[#F7F4ED]">'{project.name}'</strong> 프로젝트를 삭제하시겠습니까?
          해당 프로젝트와 연계된 모든 사역 데이터가 삭제됩니다.
        </p>
      </BaseModal>
    </div>
  );
}
