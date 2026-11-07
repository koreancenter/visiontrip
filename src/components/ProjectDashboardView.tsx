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
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Phone,
  BookOpen,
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
}

export function ProjectDashboardView({
  project,
  projects = [],
  events = [],
  attendees = [],
  budget = [],
  tasks = [],
  accommodations = [],
  vehicles = [],
  venues = [],
  vendors = [],
  documents = [],
  summary,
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
}: ProjectDashboardViewProps) {
  // Modal states for editing and creating projects
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Automatically open create modal when triggered from header
  useEffect(() => {
    if (triggerCreateModal) {
      setIsCreateModalOpen(true);
      onResetTriggerCreate?.();
    }
  }, [triggerCreateModal, onResetTriggerCreate]);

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
  const [createStatus, setCreateStatus] = useState<VisionTripProject['status']>('준비중');
  const [createTargetAttendees, setCreateTargetAttendees] = useState(15);
  const [createEstimatedBudget, setCreateEstimatedBudget] = useState(15000000);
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
      <div className="flex flex-col items-center justify-center py-24 text-[#9BA1AE] space-y-4">
        <LayoutDashboard className="w-10 h-10 text-[#616773]" />
        <div className="text-center">
          <p className="text-sm font-semibold text-[#ECEEF2]">선택된 비전트립 프로젝트가 없습니다</p>
          <p className="text-xs text-[#616773] mt-1">상단 좌측 프로젝트 선택 메뉴에서 사역 프로젝트를 선택해 주세요.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="w-8 h-8 rounded-lg bg-[#22252E] hover:bg-[#2B2F3A] border border-[#333744] text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
          title="새 비전트립 프로젝트 추가"
          aria-label="새 비전트립 프로젝트 추가"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. PROJECT HERO / EXECUTIVE BANNER */}
      <section className="rounded-2xl bg-[#16181D] border border-[#23262F] p-4 sm:p-6 shadow-xl relative overflow-hidden">
        {/* Subtle background ambient tint */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/5 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3.5 sm:space-y-4">
          {/* Top Row: Project Title & Icon-Only Action Buttons (Mobile: Title full-width + Buttons row below) */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-2xl font-bold text-[#ECEEF2] tracking-tight break-keep leading-snug">
                {project.name}
              </h1>
            </div>

            {/* Action Buttons: Icon-Only per RULE[AGENTS_md] */}
            <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto" aria-label="프로젝트 액션 버튼 그룹">
              <button
                type="button"
                onClick={handleOpenEditModal}
                className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] hover:border-[#3D4352] text-[#ECEEF2] transition cursor-pointer flex items-center justify-center"
                title="프로젝트 기본 정보 수정"
                aria-label="프로젝트 기본 정보 수정"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicateProject(project.id)}
                className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] hover:border-[#3D4352] text-[#ECEEF2] transition cursor-pointer flex items-center justify-center"
                title="프로젝트 복제"
                aria-label="프로젝트 복제"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] hover:border-[#3D4352] text-[#9BA1AE] hover:text-[#ECEEF2] transition cursor-pointer flex items-center justify-center"
                title="사역 대시보드 인쇄 및 PDF 저장"
                aria-label="사역 대시보드 인쇄 및 PDF 저장"
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] hover:border-[#3D4352] text-[#9BA1AE] hover:text-[#ECEEF2] transition cursor-pointer flex items-center justify-center disabled:opacity-40"
                title="데이터 새로고침"
                aria-label="데이터 새로고침"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#ECEEF2]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-red-500/20 border border-[#2B2F3A] hover:border-red-500/40 text-[#616773] hover:text-red-400 transition cursor-pointer flex items-center justify-center"
                title="프로젝트 삭제"
                aria-label="프로젝트 삭제"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Key Meta Specs - Flat Integrated Strip (No nested box-in-box) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-2.5 sm:gap-y-3 gap-x-3 sm:gap-x-6 pt-3 pb-1 border-t border-[#23262F]/80 text-xs">
            <div className="min-w-0">
              <span className="text-[#616773] text-[10px] sm:text-[11px] font-medium block mb-0.5">사역지 / 거점</span>
              <p className="font-medium text-[#ECEEF2] text-xs truncate" title={project.destination}>
                {project.destination}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[#616773] text-[10px] sm:text-[11px] font-medium block mb-0.5">파견 기간</span>
              <p className="font-medium text-[#ECEEF2] text-[11px] sm:text-xs font-mono tabular-nums whitespace-nowrap">
                {project.startDate} ~ {project.endDate}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[#616773] text-[10px] sm:text-[11px] font-medium block mb-0.5">인솔 단장 / 책임자</span>
              <p className="font-medium text-[#ECEEF2] text-xs truncate">
                {project.leaderName}
                {project.leaderContact && (
                  <span className="text-[#848B98] font-mono text-[10px] sm:text-[11px] ml-1">
                    ({project.leaderContact})
                  </span>
                )}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[#616773] text-[10px] sm:text-[11px] font-medium block mb-0.5">파견 부서 및 대상</span>
              <p className="font-medium text-[#ECEEF2] text-xs truncate">
                {project.targetGroup || '청년선교부'}
              </p>
            </div>
          </div>

          {/* Scripture Verse & Mission Vision Quote - Elegant inline without nested box */}
          {project.theme && (
            <div className="flex items-start gap-2 pt-1 text-xs border-t border-[#23262F]/40 flex-wrap sm:flex-nowrap">
              <span className="text-indigo-400 font-semibold text-[11px] shrink-0 mt-0.5">
                주제 표어:
              </span>
              <p className="font-serif italic text-[#ECEEF2] text-xs break-keep">
                "{project.theme}"
              </p>
            </div>
          )}

          {/* Description */}
          {project.description && (
            <p className="text-xs text-[#848B98] leading-relaxed pt-0.5 break-keep">
              {project.description}
            </p>
          )}
        </div>
      </section>

      {/* 2. CORE MINISTRY 4-KPI SUMMARY CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="사역 핵심 지표">
        {/* KPI 1: 선교 팀원 */}
        <div className="p-4 rounded-xl bg-[#16181D] border border-[#23262F] flex flex-col justify-between hover:border-[#2D313D] transition">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="text-xs text-[#9BA1AE] font-medium">선교 팀원 현황</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-[#ECEEF2] font-mono tabular-nums">
                  {confirmedAttendees}
                </span>
                <span className="text-xs text-[#616773] font-mono">
                  / {targetAttendees}명
                </span>
              </div>
            </div>
            {/* Quick Link Button: Icon-Only per RULE[AGENTS_md] */}
            <button
              type="button"
              onClick={() => onNavigateTab('attendees')}
              className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
              title="선교 팀원 전체 관리로 이동"
              aria-label="선교 팀원 전체 관리로 이동"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#23262F] rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, attendeesRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#616773]">
              <span>목표 대비 {attendeesRate}% 확정</span>
              <span>등록 대기 {Math.max(0, targetAttendees - confirmedAttendees)}명</span>
            </div>
          </div>
        </div>

        {/* KPI 2: 사역 일정 */}
        <div className="p-4 rounded-xl bg-[#16181D] border border-[#23262F] flex flex-col justify-between hover:border-[#2D313D] transition">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="text-xs text-[#9BA1AE] font-medium">사역 일정 현황</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-[#ECEEF2] font-mono tabular-nums">
                  {totalEventsCount}
                </span>
                <span className="text-xs text-[#616773] font-mono">건 등록</span>
              </div>
            </div>
            {/* Quick Link Button: Icon-Only per RULE[AGENTS_md] */}
            <button
              type="button"
              onClick={() => onNavigateTab('schedule')}
              className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
              title="사역 3단 캘린더 일정으로 이동"
              aria-label="사역 3단 캘린더 일정으로 이동"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#23262F] rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, eventsRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#616773]">
              <span>완료 {completedEventsCount}건</span>
              <span>진행예정 {Math.max(0, totalEventsCount - completedEventsCount)}건</span>
            </div>
          </div>
        </div>

        {/* KPI 3: 준비 과제 & 물품 */}
        <div className="p-4 rounded-xl bg-[#16181D] border border-[#23262F] flex flex-col justify-between hover:border-[#2D313D] transition">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="text-xs text-[#9BA1AE] font-medium">준비 과제 & 물품</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-[#ECEEF2] font-mono tabular-nums">
                  {completedTasksCount}
                </span>
                <span className="text-xs text-[#616773] font-mono">
                  / {totalTasksCount}건
                </span>
              </div>
            </div>
            {/* Quick Link Button: Icon-Only per RULE[AGENTS_md] */}
            <button
              type="button"
              onClick={() => onNavigateTab('tasks')}
              className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
              title="준비 과제 및 패킹 물품으로 이동"
              aria-label="준비 과제 및 패킹 물품으로 이동"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#23262F] rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, tasksRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#616773]">
              <span>달성률 {tasksRate}%</span>
              {urgentTasksCount > 0 ? (
                <span className="text-amber-400 font-medium">긴급 {urgentTasksCount}건</span>
              ) : (
                <span>긴급 과제 없음</span>
              )}
            </div>
          </div>
        </div>

        {/* KPI 4: 선교 재정 */}
        <div className="p-4 rounded-xl bg-[#16181D] border border-[#23262F] flex flex-col justify-between hover:border-[#2D313D] transition">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="text-xs text-[#9BA1AE] font-medium">선교 재정 잔액</span>
              <div className="mt-1">
                <span className="text-xl font-bold text-[#ECEEF2] font-mono tabular-nums">
                  {formatCurrency(budgetBalance)}
                </span>
              </div>
            </div>
            {/* Quick Link Button: Icon-Only per RULE[AGENTS_md] */}
            <button
              type="button"
              onClick={() => onNavigateTab('budget')}
              className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
              title="선교 재정 장부로 이동"
              aria-label="선교 재정 장부로 이동"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="w-full h-1.5 bg-[#23262F] rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, budgetExecutionRate)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#616773]">
              <span>목표: {formatCurrency(estimatedBudget)}</span>
              <span>집행률 {budgetExecutionRate}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TWO-COLUMN OPERATIONAL SECTIONS (Flat Divided Lists, No Box-in-Box) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* COLUMN 1: UPCOMING SCHEDULE & FIELD LOGISTICS */}
        <div className="space-y-5">
          {/* Section: 핵심 사역 일정 타임라인 */}
          <div className="rounded-xl bg-[#16181D] border border-[#23262F] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#23262F] bg-[#14161A]/50">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#8B93A7]" />
                <h3 className="font-semibold text-xs sm:text-sm text-[#ECEEF2]">사역 일정 주요 하이라이트</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('schedule')}
                className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                title="사역 일정 전체보기"
                aria-label="사역 일정 전체보기"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-xs text-[#616773] py-8 text-center">등록된 사역 일정이 없습니다.</p>
            ) : (
              <div className="divide-y divide-[#20232B]">
                {upcomingEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="px-4 sm:px-5 py-2.5 hover:bg-[#1C1E25]/50 transition flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-semibold text-[#ECEEF2]">
                          {evt.date}
                        </span>
                        {evt.startTime && (
                          <span className="font-mono text-[11px] text-[#848B98]">
                            {evt.startTime} ~ {evt.endTime || ''}
                          </span>
                        )}
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-[#1C1E24] text-[#9BA1AE] border border-[#2A2E39]">
                          {evt.category}
                        </span>
                      </div>
                      <h4 className="text-xs font-medium text-[#ECEEF2] truncate">
                        {evt.title}
                      </h4>
                      <div className="flex items-center gap-3 text-[11px] text-[#616773] truncate">
                        {evt.location && <span>📍 {evt.location}</span>}
                        {evt.assignedStaff && <span>👤 {evt.assignedStaff}</span>}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded shrink-0 border ${
                        evt.status === '완료'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : evt.status === '진행중'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          : 'bg-[#1C1E24] text-[#9BA1AE] border-[#2B2F3A]'
                      }`}
                    >
                      {evt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: 현장 인프라 & 숙소/차량/사역지 */}
          <div className="rounded-xl bg-[#16181D] border border-[#23262F] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#23262F] bg-[#14161A]/50">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#8B93A7]" />
                <h3 className="font-semibold text-xs sm:text-sm text-[#ECEEF2]">현장 지원 인프라 및 거점</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('accommodations')}
                className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                title="현장 지원 및 숙소로 이동"
                aria-label="현장 지원 및 숙소로 이동"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#20232B] text-xs">
              {/* Accommodations */}
              <div className="px-4 sm:px-5 py-2.5 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Bed className="w-4 h-4 text-[#8B93A7] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-medium text-[#ECEEF2] block truncate">숙소 / 선교관</span>
                    <span className="text-[11px] text-[#616773] block truncate">
                      {accommodations[0] ? `${accommodations[0].name} (${accommodations[0].roomType || '객실'})` : '등록된 숙소 없음'}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#9BA1AE] shrink-0">{accommodations.length}곳</span>
              </div>

              {/* Vehicles */}
              <div className="px-4 sm:px-5 py-2.5 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Car className="w-4 h-4 text-[#8B93A7] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-medium text-[#ECEEF2] block truncate">이동 차량</span>
                    <span className="text-[11px] text-[#616773] block truncate">
                      {vehicles[0] ? `${vehicles[0].name} (${vehicles[0].driverName || '기사'})` : '등록된 차량 없음'}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#9BA1AE] shrink-0">{vehicles.length}대</span>
              </div>

              {/* Venues */}
              <div className="px-4 sm:px-5 py-2.5 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-[#8B93A7] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-medium text-[#ECEEF2] block truncate">사역지 / 협력교회</span>
                    <span className="text-[11px] text-[#616773] block truncate">
                      {venues[0] ? `${venues[0].name} (${venues[0].managerName || '담당자'})` : '등록된 사역지 없음'}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#9BA1AE] shrink-0">{venues.length}곳</span>
              </div>

              {/* Vendors */}
              <div className="px-4 sm:px-5 py-2.5 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Handshake className="w-4 h-4 text-[#8B93A7] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-medium text-[#ECEEF2] block truncate">협력 선교사 / 기관</span>
                    <span className="text-[11px] text-[#616773] block truncate">
                      {vendors[0] ? `${vendors[0].name} (${vendors[0].contactPerson || '선교사'})` : '등록된 협력처 없음'}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#9BA1AE] shrink-0">{vendors.length}처</span>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMN 2: TEAM ROSTER, TASKS & BUDGET */}
        <div className="space-y-5">
          {/* Section: 선교 팀원 및 인솔 조직도 */}
          <div className="rounded-xl bg-[#16181D] border border-[#23262F] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#23262F] bg-[#14161A]/50">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#8B93A7]" />
                <h3 className="font-semibold text-xs sm:text-sm text-[#ECEEF2]">선교 팀원 및 인솔 조직</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('attendees')}
                className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                title="선교 팀원 전체 명단으로 이동"
                aria-label="선교 팀원 전체 명단으로 이동"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {keyAttendees.length === 0 ? (
              <p className="text-xs text-[#616773] py-8 text-center">등록된 선교 팀원이 없습니다.</p>
            ) : (
              <div className="divide-y divide-[#20232B]">
                {keyAttendees.map((att) => (
                  <div
                    key={att.id}
                    className="px-4 sm:px-5 py-2 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-xs text-[#ECEEF2] truncate">
                        {att.name}
                      </span>
                      <span className="text-[11px] text-[#9BA1AE]">
                        {att.position}
                      </span>
                      <span className="text-[11px] text-[#616773] truncate">
                        · {att.role}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-medium border shrink-0 ${
                        att.status === '참여확정'
                          ? 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                          : 'bg-[#1C1E24] text-[#9BA1AE] border-[#2B2F3A]'
                      }`}
                    >
                      {att.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: 준비 과제 및 긴급 체크리스트 */}
          <div className="rounded-xl bg-[#16181D] border border-[#23262F] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#23262F] bg-[#14161A]/50">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#8B93A7]" />
                <h3 className="font-semibold text-xs sm:text-sm text-[#ECEEF2]">핵심 준비 과제 및 체크리스트</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('tasks')}
                className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                title="과제 및 물품 전체 관리로 이동"
                aria-label="과제 및 물품 전체 관리로 이동"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {urgentTasks.length === 0 ? (
              <p className="text-xs text-[#616773] py-6 text-center">대기 중인 긴급 과제가 없습니다. 모든 과제가 완료되었습니다.</p>
            ) : (
              <div className="divide-y divide-[#20232B]">
                {urgentTasks.map((tsk) => (
                  <div
                    key={tsk.id}
                    className="px-4 sm:px-5 py-2 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleTask(tsk.id)}
                        className="w-4.5 h-4.5 rounded border border-[#3D4352] hover:border-emerald-500 bg-[#1C1E24] flex items-center justify-center text-[#ECEEF2] shrink-0 transition cursor-pointer"
                        title={tsk.status === '완료' ? '미완료로 변경' : '과제 완료 처리'}
                        aria-label={tsk.status === '완료' ? '미완료로 변경' : '과제 완료 처리'}
                      >
                        {tsk.status === '완료' && <Check className="w-3 h-3 text-emerald-400" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-medium text-[#ECEEF2] truncate ${tsk.status === '완료' ? 'line-through text-[#616773]' : ''}`}>
                          {tsk.title}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-[#616773]">
                          {tsk.dueDate && <span>마감: {tsk.dueDate}</span>}
                          {tsk.assignee && <span>담당: {tsk.assignee}</span>}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-medium border shrink-0 ${
                        tsk.priority === '긴급'
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : tsk.priority === '높음'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-[#1C1E24] text-[#9BA1AE] border-[#2B2F3A]'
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
          <div className="rounded-xl bg-[#16181D] border border-[#23262F] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#23262F] bg-[#14161A]/50">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#8B93A7]" />
                <h3 className="font-semibold text-xs sm:text-sm text-[#ECEEF2]">최근 재정 집행 내역</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('budget')}
                className="w-7 h-7 rounded-md bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                title="선교 재정 장부로 이동"
                aria-label="선교 재정 장부로 이동"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentBudgetItems.length === 0 ? (
              <p className="text-xs text-[#616773] py-6 text-center">등록된 재정 내역이 없습니다.</p>
            ) : (
              <div className="divide-y divide-[#20232B]">
                {recentBudgetItems.map((item) => (
                  <div
                    key={item.id}
                    className="px-4 sm:px-5 py-2 hover:bg-[#1C1E25]/50 transition flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#ECEEF2] truncate">
                        {item.description}
                      </p>
                      <span className="text-[10px] text-[#616773] font-mono">
                        {item.date} {item.category ? `· ${item.category}` : ''}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      {item.income > 0 && (
                        <p className="font-semibold text-emerald-400 font-mono tabular-nums">
                          +{formatCurrency(item.income)}
                        </p>
                      )}
                      {item.expense > 0 && (
                        <p className="font-semibold text-[#ECEEF2] font-mono tabular-nums">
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
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#16181D] rounded-2xl border border-[#23262F] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh] shadow-2xl">
            <div className="px-5 py-4 bg-[#131417] border-b border-[#23262F] flex items-center justify-between shrink-0">
              <h3 className="font-semibold text-sm text-[#ECEEF2]">비전트립 프로젝트 정보 수정</h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">프로젝트 명칭 *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">파견 국가 *</label>
                  <input
                    type="text"
                    required
                    value={editCountry}
                    onChange={(e) => setEditCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">진행 상태</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as VisionTripProject['status'])}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  >
                    <option value="계획단계">계획단계</option>
                    <option value="준비중">준비중</option>
                    <option value="진행중">진행중</option>
                    <option value="완료">완료</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">사역지 및 거점 센터 *</label>
                <input
                  type="text"
                  required
                  value={editDestination}
                  onChange={(e) => setEditDestination(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">파견 시작일 *</label>
                  <input
                    type="date"
                    required
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">파견 종료일 *</label>
                  <input
                    type="date"
                    required
                    value={editEndDate}
                    onChange={(e) => setEditEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">인솔 단장 / 책임자</label>
                  <input
                    type="text"
                    value={editLeaderName}
                    onChange={(e) => setEditLeaderName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">인솔자 연락처</label>
                  <input
                    type="text"
                    value={editLeaderContact}
                    onChange={(e) => setEditLeaderContact(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">목표 파견 팀원 수 (명)</label>
                  <input
                    type="number"
                    min="1"
                    value={editTargetAttendees}
                    onChange={(e) => setEditTargetAttendees(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">목표 예산 (원)</label>
                  <input
                    type="number"
                    min="0"
                    step="100000"
                    value={editEstimatedBudget}
                    onChange={(e) => setEditEstimatedBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">주제 말씀 / 성경 구절</label>
                <input
                  type="text"
                  value={editTheme}
                  onChange={(e) => setEditTheme(e.target.value)}
                  placeholder="예: 땅 끝까지 이르러 내 증인이 되리라 (행 1:8)"
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">사역 비전 및 개요</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div className="pt-3 border-t border-[#23262F] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-8 h-8 rounded-lg bg-[#22252E] hover:bg-[#2B2F3A] border border-[#333744] text-[#ECEEF2] flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                  title="변경사항 저장"
                  aria-label="변경사항 저장"
                >
                  <Save className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#16181D] rounded-2xl border border-[#23262F] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh] shadow-2xl">
            <div className="px-5 py-4 bg-[#131417] border-b border-[#23262F] flex items-center justify-between shrink-0">
              <h3 className="font-semibold text-sm text-[#ECEEF2]">새 비전트립 프로젝트 등록</h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="w-7 h-7 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] transition cursor-pointer flex items-center justify-center"
                title="닫기"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">프로젝트 명칭 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 2026 인도네시아 발리 케이웨이브 미션 선교센터 비전트립"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">파견 국가 *</label>
                  <input
                    type="text"
                    required
                    placeholder="예: 인도네시아, 태국, 캄보디아, 일본 등"
                    value={createCountry}
                    onChange={(e) => setCreateCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">진행 상태</label>
                  <select
                    value={createStatus}
                    onChange={(e) => setCreateStatus(e.target.value as VisionTripProject['status'])}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  >
                    <option value="계획단계">계획단계</option>
                    <option value="준비중">준비중</option>
                    <option value="진행중">진행중</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">사역지 및 거점 센터 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 발리 케이웨이브 미션 선교센터"
                  value={createDestination}
                  onChange={(e) => setCreateDestination(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">파견 시작일</label>
                  <input
                    type="date"
                    value={createStartDate}
                    onChange={(e) => setCreateStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">파견 종료일</label>
                  <input
                    type="date"
                    value={createEndDate}
                    onChange={(e) => setCreateEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">인솔 단장 / 책임자</label>
                  <input
                    type="text"
                    placeholder="예: 김선우 목사"
                    value={createLeaderName}
                    onChange={(e) => setCreateLeaderName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9BA1AE] mb-1">인솔자 연락처</label>
                  <input
                    type="text"
                    placeholder="010-0000-0000"
                    value={createLeaderContact}
                    onChange={(e) => setCreateLeaderContact(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#9BA1AE] mb-1">주제 말씀 / 성경 구절</label>
                <input
                  type="text"
                  placeholder="예: 일어나라 빛을 발하라 (사 60:1)"
                  value={createTheme}
                  onChange={(e) => setCreateTheme(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1C1E24] border border-[#23262F] rounded-lg text-xs text-[#ECEEF2] focus:outline-hidden focus:border-[#4A5060]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="create-copy-active-checkbox"
                  checked={createCopyActive}
                  onChange={(e) => setCreateCopyActive(e.target.checked)}
                  className="rounded border-[#2B2F3A] bg-[#1C1E24] text-blue-500 focus:ring-0 cursor-pointer"
                />
                <label htmlFor="create-copy-active-checkbox" className="text-xs text-[#9BA1AE] cursor-pointer">
                  현재 활성 프로젝트의 기본 일정 및 템플릿 항목 복사
                </label>
              </div>

              <div className="pt-3 border-t border-[#23262F] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                  title="취소"
                  aria-label="취소"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-8 h-8 rounded-lg bg-[#22252E] hover:bg-[#2B2F3A] border border-[#333744] text-[#ECEEF2] flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                  title="프로젝트 등록"
                  aria-label="프로젝트 등록"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#16181D] rounded-2xl border border-red-500/30 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-5 shadow-2xl space-y-4">
            <h3 className="font-semibold text-sm text-red-400">비전트립 프로젝트 삭제 확인</h3>
            <p className="text-xs text-[#9BA1AE] leading-relaxed">
              정말로 <strong className="text-[#ECEEF2]">'{project.name}'</strong> 프로젝트를 삭제하시겠습니까?
              해당 프로젝트와 연계된 모든 사역 데이터가 삭제됩니다.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#1C1E24] hover:bg-[#252831] border border-[#2B2F3A] text-[#9BA1AE] hover:text-[#ECEEF2] flex items-center justify-center transition cursor-pointer"
                title="취소"
                aria-label="취소"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="w-8 h-8 rounded-lg bg-red-600/80 hover:bg-red-600 border border-red-500 text-white flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                title="프로젝트 삭제 실행"
                aria-label="프로젝트 삭제 실행"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
