import { useState, useMemo, useEffect, FormEvent, MouseEvent } from 'react';
import { useFeedback } from '../context/FeedbackContext';
import {
  CheckSquare,
  Plus,
  Calendar,
  User,
  Clock,
  Search,
  Check,
  Save,
  AlertCircle,
  Link,
  ArrowLeft,
  Sparkles,
  Pencil,
  CheckCircle2,
  X,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import { Task, ScheduleEvent, Attendee, Accommodation, Venue, Vendor } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { UniversalRichEditor } from './UniversalRichEditor';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { ActionableEmptyState } from './ActionableEmptyState';
import { useSecurityCamouflage, CamouflageText } from '../context/SecurityCamouflageContext';

const STARTER_TASKS: Partial<Task>[] = [
  {
    title: '단기선교단 여권 유효기간 및 입국 비자(e-VOA) 일괄 점검',
    dueDate: '2026-08-25',
    dueTime: '18:00',
    priority: '긴급',
    status: '대기',
    category: '행정/여권비자',
    assignee: '선교 행정 간사',
    description:
      '### 비자·여권 체크리스트\n- [ ] 전 팀원 여권 잔여 유효기간 6개월 이상 확인\n- [ ] 전자도착비자(e-VOA) 및 세관신고서 사전 발급\n- [ ] 여권 사본 PDF 백업 및 비상연락망 인쇄',
  },
  {
    title: '단체 해외여행자보험 가입 및 비상연락망 확정',
    dueDate: '2026-08-28',
    dueTime: '17:00',
    priority: '높음',
    status: '대기',
    category: '행정/여권비자',
    assignee: '안전 담당 팀장',
    description:
      '### 안전·보험 준비\n- [ ] 팀원 영문 성명/생년월일 기준 단체보험 가입\n- [ ] 현지 협력 병원 및 영사관 비상연락처 배포\n- [ ] 상비약 및 개인 복용약 지참 안내',
  },
  {
    title: '사역지별 VBS·문화사역 물품 및 음향장비 패킹',
    dueDate: '2026-09-03',
    dueTime: '20:00',
    priority: '높음',
    status: '대기',
    category: '물품/패킹',
    assignee: '물품·사역 팀장',
    description:
      '### 물품 패킹 목록\n- [ ] 어린이 성경학교(VBS) 교구 및 선물 소분\n- [ ] 이동식 앰프, 마이크 및 여분 배터리 점검\n- [ ] 수하물 무게 배분 및 위탁 수하물 리스트 작성',
  },
  {
    title: '파송예배 합심기도회 및 팀별 역할 최종 브리핑',
    dueDate: '2026-09-05',
    dueTime: '19:00',
    priority: '보통',
    status: '대기',
    category: '영적훈련/기도',
    assignee: '인솔 목회자',
    description:
      '### 파송 전 최종 점검\n- [ ] 사역 일정 및 현지 문화 주의사항 브리핑\n- [ ] 조별 중보기도 제목 나눔 및 파송기도',
  },
];

interface TasksViewProps {
  tasks: Task[];
  events: ScheduleEvent[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  venues?: Venue[];
  vendors?: Vendor[];
  onAddTask: (task: Partial<Task>) => Promise<void>;
  onUpdateTask: (id: string, task: Partial<Task>) => Promise<void>;
  onToggleTask?: (id: string) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onDirtyChange?: (isDirty: boolean) => void;
  canEdit?: boolean;
}

export function TasksView({
  tasks = [],
  events = [],
  attendees = [],
  accommodations = [],
  venues = [],
  vendors = [],
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onDirtyChange,
  canEdit = true,
}: TasksViewProps) {
  const { confirm: confirmDialog } = useFeedback();
  const { mask } = useSecurityCamouflage();
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const safeEvents = Array.isArray(events) ? events : [];

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('전체');
  const [priorityFilter, setPriorityFilter] = useState<string>('전체');
  const [categoryFilter, setCategoryFilter] = useState<string>('전체');

  // Master-Detail selection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formDueDate, setFormDueDate] = useState('2026-09-15');
  const [formDueTime, setFormDueTime] = useState('18:00');
  const [formPriority, setFormPriority] = useState<Task['priority']>('보통');
  const [formStatus, setFormStatus] = useState<Task['status']>('대기');
  const [formCategory, setFormCategory] = useState<Task['category']>('영적훈련/기도');
  const [formAssignee, setFormAssignee] = useState('');
  const [formRelatedEventId, setFormRelatedEventId] = useState('');
  const [formDescription, setFormDescription] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingStarter, setIsLoadingStarter] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Filtering
  const filteredTasks = useMemo(() => {
    return safeTasks.filter((t) => {
      if (!t) return false;
      const matchesSearch =
        (t.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.assignee && t.assignee.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === '전체' || t.status === statusFilter;
      const matchesPriority = priorityFilter === '전체' || t.priority === priorityFilter;
      const matchesCategory = categoryFilter === '전체' || t.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [safeTasks, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  // Selected task
  const selectedTask = useMemo(() => {
    return safeTasks.find((t) => t?.id === selectedId) || null;
  }, [safeTasks, selectedId]);

  // Auto-select first item
  useEffect(() => {
    if (!isNewMode && filteredTasks.length > 0) {
      if (!selectedId || !filteredTasks.some((t) => t.id === selectedId)) {
        loadTask(filteredTasks[0]);
      }
    } else if (!isNewMode && filteredTasks.length === 0) {
      setSelectedId(null);
    }
  }, [filteredTasks, isNewMode, selectedId]);

  const loadTask = (t: Task) => {
    setIsNewMode(false);
    setIsEditing(false);
    setSelectedId(t.id);
    setFormTitle(t.title);
    setFormDueDate(t.dueDate);
    setFormDueTime(t.dueTime || '18:00');
    setFormPriority(t.priority);
    setFormStatus(t.status);
    setFormCategory(t.category);
    setFormAssignee(t.assignee || '');
    setFormRelatedEventId(t.relatedEventId || '');
    setFormDescription(t.description || '');
    setError('');
  };

  const handleStartNew = () => {
    if (!canEdit) return;
    setIsNewMode(true);
    setIsEditing(true);
    setSelectedId(null);
    setFormTitle('');
    setFormDueDate('2026-09-15');
    setFormDueTime('18:00');
    setFormPriority('보통');
    setFormStatus('대기');
    setFormCategory('영적훈련/기도');
    setFormAssignee('');
    setFormRelatedEventId('');
    setFormDescription('');
    setError('');
    setMobileShowDetail(true);
  };

  const handleSelect = (t: Task) => {
    loadTask(t);
    setMobileShowDetail(true);
  };

  // Check unsaved changes (dirty state)
  const isDirty = useMemo(() => {
    if (isNewMode) {
      return Boolean(
        formTitle.trim() ||
        formDescription.trim() ||
        formAssignee.trim() ||
        formRelatedEventId ||
        formCategory !== '영적훈련/기도' ||
        formPriority !== '보통'
      );
    }
    if (!isEditing || !selectedTask) return false;
    return (
      formTitle !== (selectedTask.title || '') ||
      formDueDate !== (selectedTask.dueDate || '') ||
      (formDueTime || '') !== (selectedTask.dueTime || '18:00') ||
      formPriority !== selectedTask.priority ||
      formCategory !== selectedTask.category ||
      (formAssignee || '') !== (selectedTask.assignee || '') ||
      formStatus !== selectedTask.status ||
      (formRelatedEventId || '') !== (selectedTask.relatedEventId || '') ||
      (formDescription || '') !== (selectedTask.description || '')
    );
  }, [
    isNewMode,
    isEditing,
    selectedTask,
    formTitle,
    formDueDate,
    formDueTime,
    formPriority,
    formCategory,
    formAssignee,
    formStatus,
    formRelatedEventId,
    formDescription,
  ]);

  // Sync isDirty with parent component
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  // Navigation Interception State
  const [pendingNav, setPendingNav] = useState<{
    type: 'select' | 'new';
    task?: Task;
    name: string;
  } | null>(null);

  const handleCardClick = (t: Task) => {
    if (!isNewMode && t.id === selectedId) {
      setMobileShowDetail(true);
      return;
    }
    if (isDirty) {
      setPendingNav({
        type: 'select',
        task: t,
        name: `'${t.title}' 할 일`,
      });
    } else {
      handleSelect(t);
    }
  };

  const handleNewClick = () => {
    if (isNewMode) return;
    if (isDirty) {
      setPendingNav({
        type: 'new',
        name: '신규 할 일 등록',
      });
    } else {
      handleStartNew();
    }
  };

  const handleConfirmDiscard = () => {
    if (!pendingNav) return;
    if (pendingNav.type === 'select' && pendingNav.task) {
      handleSelect(pendingNav.task);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const handleSaveAndProceed = async () => {
    if (!pendingNav) return;
    await handleSave();
    if (pendingNav.type === 'select' && pendingNav.task) {
      handleSelect(pendingNav.task);
    } else if (pendingNav.type === 'new') {
      handleStartNew();
    }
    setPendingNav(null);
  };

  const showNotification = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => {
      setSaveNotice(null);
    }, 3000);
  };

  const handleLoadStarterTasks = async () => {
    if (isLoadingStarter) return;
    try {
      setIsLoadingStarter(true);
      setError('');
      for (const item of STARTER_TASKS) {
        await onAddTask(item);
      }
      showNotification(`기본 준비 체크리스트 ${STARTER_TASKS.length}건이 등록되었습니다.`);
    } catch (err: any) {
      setError(err.message || '기본 체크리스트를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoadingStarter(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('전체');
    setPriorityFilter('전체');
    setCategoryFilter('전체');
  };

  // Immediate Save Handler
  const handleSave = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!formTitle.trim()) {
      setError('할 일 제목을 입력해주세요.');
      return;
    }
    if (!formDueDate) {
      setError('마감일을 지정해주세요.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      const data: Partial<Task> = {
        title: formTitle.trim(),
        dueDate: formDueDate,
        dueTime: formDueTime.trim() || undefined,
        priority: formPriority,
        status: formStatus,
        category: formCategory,
        assignee: formAssignee.trim() || undefined,
        relatedEventId: formRelatedEventId || undefined,
        description: formDescription.trim() || undefined,
        completedAt: formStatus === '완료' ? new Date().toISOString() : undefined,
      };

      if (isNewMode) {
        await onAddTask(data);
        showNotification(`'${formTitle}' 할 일이 등록되었습니다.`);
        setIsNewMode(false);
        setIsEditing(false);
      } else if (selectedId) {
        await onUpdateTask(selectedId, data);
        showNotification(`'${formTitle}' 할 일이 저장되었습니다.`);
        setIsEditing(false);
      }
    } catch (err: any) {
      setError(err.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  // Related event for selected task
  const relatedEvent = useMemo(() => {
    if (!selectedTask?.relatedEventId) return null;
    return safeEvents.find((e) => e?.id === selectedTask.relatedEventId) || null;
  }, [selectedTask, safeEvents]);

  // Quick Status Toggle from List Checkbox
  const handleQuickToggle = async (taskId: string, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    if (!canEdit) return;
    const task = safeTasks.find((t) => t?.id === taskId);
    if (!task) return;

    if (onToggleTask) {
      await onToggleTask(taskId);
    } else {
      const nextStatus: Task['status'] = task.status === '완료' ? '진행중' : '완료';
      await onUpdateTask(taskId, {
        status: nextStatus,
        completedAt: nextStatus === '완료' ? new Date().toISOString() : undefined,
      });
    }

    const updatedTask = safeTasks.find((t) => t?.id === taskId);
    const newStatus = updatedTask?.status === '완료' ? '진행중' : '완료';
    if (selectedId === taskId) {
      setFormStatus(newStatus);
    }
    showNotification(`'${task.title}' 상태가 변경되었습니다.`);
  };

  // Delete Handler
  const handleDelete = async () => {
    if (!selectedTask) return;
    const ok = await confirmDialog({
      title: '준비 과제 삭제',
      message: `'${selectedTask.title}' 할 일을 삭제하시겠습니까?`,
      confirmLabel: '삭제',
      tone: 'danger',
    });
    if (ok) {
      await onDeleteTask(selectedTask.id);
      showNotification(`'${selectedTask.title}' 할 일이 삭제되었습니다.`);
      setSelectedId(null);
      setMobileShowDetail(false);
    }
  };

  // Priority Indicator Helper
  const getPriorityIndicator = (p: Task['priority'], inverted = false) => {
    switch (p) {
      case '긴급':
        return {
          dot: 'bg-[#B91C1C] dark:bg-[#FCA5A5]',
          text: inverted ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold' : 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold',
        };
      case '높음':
        return {
          dot: 'bg-status-amber',
          text: 'text-status-amber font-bold',
        };
      case '보통':
        return {
          dot: 'bg-[#1E3A8A] dark:bg-[#93C5FD]',
          text: inverted ? 'text-[#1E3A8A] dark:text-[#93C5FD] font-medium' : 'text-[#1E3A8A] dark:text-[#93C5FD] font-semibold',
        };
      default:
        return {
          dot: 'bg-ink-muted',
          text: inverted ? 'text-ink-secondary font-normal' : 'text-ink-muted font-normal',
        };
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status: Task['status']) => {
    switch (status) {
      case '완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#15803D] dark:text-ink">
            <span className="w-2 h-2 rounded-full bg-[#15803D] dark:bg-[#6EE7B7]" />
            완료
          </span>
        );
      case '진행중':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
            <span className="w-2 h-2 rounded-full bg-[#1E3A8A] dark:bg-[#93C5FD]" />
            진행중
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-secondary">
            <span className="w-2 h-2 rounded-full bg-status-amber" />
            대기
          </span>
        );
    }
  };

  // Metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === '완료').length;
  const inProgressTasks = tasks.filter((t) => t.status === '진행중').length;
  const pendingTasks = tasks.filter((t) => t.status === '대기').length;

  return (
    <div className="space-y-8 text-ink">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="tasks-view-header"
        icon={CheckSquare}
        title={mask('준비 과제 및 사역 물품')}
        badge={`총 ${totalTasks}건`}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-ink-secondary font-mono tabular-nums">
            <span>완료 <strong className="text-[#15803D] dark:text-[#6EE7B7] font-extrabold">{completedTasks}건</strong></span>
            <span className="text-[#CBD5E1] dark:text-ink">|</span>
            <span>진행중 <strong className="text-[#1E3A8A] dark:text-[#93C5FD] font-extrabold">{inProgressTasks}건</strong></span>
            <span className="text-[#CBD5E1] dark:text-ink">|</span>
            <span>대기 <strong className="text-ink font-extrabold">{pendingTasks}건</strong></span>
          </div>
        }
        actions={
          canEdit ? (
            <button
              type="button"
              id="btn-new-task"
              onClick={handleNewClick}
              className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
              title="신규 준비 과제 등록"
              aria-label="신규 준비 과제 등록"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary">
              열람 전용
            </span>
          )
        }
      />

      {/* Empty State vs Master-Detail Split Layout */}
      {safeTasks.length === 0 && !isNewMode && !isEditing ? (
        <div className="bg-surface rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none">
          <ActionableEmptyState
            icon={<CheckSquare className="w-6 h-6" />}
            title={mask('등록된 준비 과제가 없습니다')}
            description={mask('여권·비자 행정, 사역 물품 패킹, 영적 훈련 일정을 체계적으로 관리하고 담당자별로 체크리스트를 추적하세요.')}
            primaryAction={
              canEdit
                ? {
                    label: '첫 준비 과제 추가',
                    onClick: handleStartNew,
                    icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                  }
                : undefined
            }
            secondaryAction={
              canEdit
                ? {
                    label: isLoadingStarter ? '체크리스트 생성 중...' : '기본 준비 체크리스트 불러오기',
                    onClick: handleLoadStarterTasks,
                    disabled: isLoadingStarter,
                    icon: <ListChecks className="w-4 h-4" />,
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* ============================================================ */}
        {/* LEFT PANEL: Master List */}
        {/* ============================================================ */}
        <div
          className={`w-full lg:w-[360px] lg:shrink-0 bg-surface text-ink rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar */}
          <div className="p-4 border-b border-line bg-elevated space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="업무명, 담당자, 세부내용 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted rounded-[4px] focus:outline-hidden focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[13px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-surface dark:bg-elevated px-2 py-2 rounded-[4px] border border-line-strong text-[13px] font-medium text-ink focus:outline-hidden focus:border-accent cursor-pointer"
              >
                <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">상태: 전체</option>
                <option value="대기" className="bg-white text-ink dark:bg-surface dark:text-ink">대기</option>
                <option value="진행중" className="bg-white text-ink dark:bg-surface dark:text-ink">진행중</option>
                <option value="완료" className="bg-white text-ink dark:bg-surface dark:text-ink">완료</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-surface dark:bg-elevated px-2 py-2 rounded-[4px] border border-line-strong text-[13px] font-medium text-ink focus:outline-hidden focus:border-accent cursor-pointer"
              >
                <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">우선순위</option>
                <option value="긴급" className="bg-white text-ink dark:bg-surface dark:text-ink">긴급</option>
                <option value="높음" className="bg-white text-ink dark:bg-surface dark:text-ink">높음</option>
                <option value="보통" className="bg-white text-ink dark:bg-surface dark:text-ink">보통</option>
                <option value="낮음" className="bg-white text-ink dark:bg-surface dark:text-ink">낮음</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-surface dark:bg-elevated px-2 py-2 rounded-[4px] border border-line-strong text-[13px] font-medium text-ink focus:outline-hidden focus:border-accent cursor-pointer"
              >
                <option value="전체" className="bg-white text-ink dark:bg-surface dark:text-ink">분야: 전체</option>
                <option value="영적훈련/기도" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('영적훈련/기도')}</option>
                <option value="사역준비/대본" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역준비/대본')}</option>
                <option value="행정/여권비자" className="bg-white text-ink dark:bg-surface dark:text-ink">행정/여권비자</option>
                <option value="물품/패킹" className="bg-white text-ink dark:bg-surface dark:text-ink">물품/패킹</option>
                <option value="미디어/보고" className="bg-white text-ink dark:bg-surface dark:text-ink">미디어/보고</option>
                <option value="기타" className="bg-white text-ink dark:bg-surface dark:text-ink">기타</option>
              </select>
            </div>

            <div className="text-[13px] font-bold text-ink-muted font-mono tabular-nums px-0.5">
              {filteredTasks.length}건의 업무
            </div>
          </div>

          {/* Tasks Scrollable List */}
          <div className="flex flex-col divide-y divide-line max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredTasks.length === 0 ? (
              safeTasks.length > 0 ? (
                <ActionableEmptyState
                  compact
                  icon={<CheckSquare className="w-5 h-5" />}
                  title="일치하는 할 일이 없습니다"
                  description="검색어나 상태·우선순위·분야 필터를 초기화하거나 새 과제를 등록하세요."
                  primaryAction={{
                    label: '필터 초기화',
                    onClick: handleResetFilters,
                    icon: <RotateCcw className="w-3.5 h-3.5" />,
                  }}
                  secondaryAction={
                    canEdit
                      ? {
                          label: '새 할 일 등록',
                          onClick: handleNewClick,
                          icon: <Plus className="w-3.5 h-3.5 stroke-[2.25]" />,
                        }
                      : undefined
                  }
                />
              ) : (
                <ActionableEmptyState
                  compact
                  icon={<CheckSquare className="w-5 h-5" />}
                  title="등록된 할 일이 없습니다"
                  description="첫 준비 과제를 추가하거나 기본 준비 체크리스트를 불러오세요."
                  primaryAction={
                    canEdit
                      ? {
                          label: '새 할 일 등록',
                          onClick: handleNewClick,
                          icon: <Plus className="w-3.5 h-3.5 stroke-[2.25]" />,
                        }
                      : undefined
                  }
                />
              )
            ) : (
              filteredTasks.map((t) => {
                const isSelected = !isNewMode && selectedId === t.id;
                const isCompleted = t.status === '완료';
                const priority = getPriorityIndicator(t.priority, false);

                return (
                  <div
                    key={t.id}
                    onClick={() => handleCardClick(t)}
                    className={`min-h-[54px] px-4 py-3.5 text-left transition cursor-pointer select-none flex items-center gap-2.5 ${
                      isSelected
                        ? 'bg-accent-soft dark:bg-elevated text-ink ring-1 ring-inset ring-accent/25 dark:ring-accent/30'
                        : 'bg-surface hover:bg-surface-hover text-ink'
                    }`}
                  >
                    {/* Quick Toggle Checkbox */}
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={(e) => handleQuickToggle(t.id, e)}
                      className={`w-4 h-4 rounded-[3px] border flex items-center justify-center transition shrink-0 ${
                        canEdit ? 'cursor-pointer' : 'cursor-default opacity-80'
                      } ${
                        isCompleted
                          ? 'bg-accent border-accent text-accent-ink'
                          : 'border-[#94A3B8] dark:border-line-strong hover:border-accent bg-white dark:bg-sub'
                      }`}
                      title={!canEdit ? '열람 전용' : isCompleted ? '완료 취소' : '완료 처리'}
                      aria-label={!canEdit ? '열람 전용' : isCompleted ? '완료 취소' : '완료 처리'}
                    >
                      {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <EditorialCategoryBadge category={t.category} />

                    <div className="flex-1 min-w-0">
                      {/* Title & Priority Indicator */}
                      <div className="flex items-center justify-between gap-2">
                        <CamouflageText
                          original={t.title}
                          className={`font-bold text-[15px] truncate ${
                            isCompleted ? 'line-through text-ink-muted' : 'text-ink'
                          }`}
                        />
                        <span className={`inline-flex items-center gap-1 text-[13px] shrink-0 font-mono ${priority.text}`}>
                          <span className={`w-2 h-2 rounded-full ${priority.dot}`} />
                          {t.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT PANEL: Unified Markdown Detail & Editing View */}
        {/* ============================================================ */}
        <div
          className={`flex-1 w-full bg-surface text-ink rounded-[6px] border border-line border-t-2 border-t-accent shadow-xs dark:shadow-none flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Detail Header */}
          <div className="p-6 border-b border-line bg-elevated flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowDetail(false)}
                className="lg:hidden p-2 rounded-[4px] text-ink bg-surface dark:bg-elevated hover:bg-surface-hover-strong border border-line-strong transition cursor-pointer"
                title="목록으로 돌아가기"
                aria-label="목록으로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 text-[12px] font-extrabold bg-accent-soft text-accent border border-accent-soft-border rounded-[4px] shrink-0">
                    {isNewMode ? '신규 등록' : isEditing ? '편집 모드' : '상세 보기'}
                  </span>
                  <h3 className="text-[20px] sm:text-[24px] font-extrabold text-ink truncate">
                    {isNewMode
                      ? '새 할 일 등록'
                      : isEditing
                      ? formTitle || '업무 상세'
                      : mask(formTitle) || '업무 상세'}
                  </h3>
                </div>
                <p className="text-[13px] text-ink-secondary mt-1 font-medium">
                  {isEditing
                    ? '내용을 편집한 후 우측 상단 체크 버튼을 누르면 즉시 저장됩니다.'
                    : '마크다운 기반의 세부 업무 가이드와 체크리스트를 확인하고 관리할 수 있습니다.'}
                </p>
              </div>
            </div>

            {/* Universal Action Buttons */}
            {canEdit &&
              (isEditing || isNewMode ? (
                <UniversalActionGroup
                  mode="edit"
                  onSave={() => handleSave()}
                  saveLabel={isNewMode ? '등록하기' : '저장하기'}
                  isSaving={isSaving}
                  onCancel={() => {
                    setIsEditing(false);
                    if (isNewMode && selectedTask) loadTask(selectedTask);
                  }}
                  cancelLabel="취소"
                  onDelete={!isNewMode && selectedTask ? handleDelete : undefined}
                  deleteLabel="삭제"
                  deleteTitle="업무 삭제"
                />
              ) : (
                <UniversalActionGroup
                  mode="view"
                  onToggleMode={() => setIsEditing(true)}
                  editLabel="수정"
                  onDelete={!isNewMode && selectedTask ? handleDelete : undefined}
                  deleteLabel="삭제"
                  deleteTitle="업무 삭제"
                  extraActions={
                    !isNewMode && selectedTask ? (
                      <button
                        type="button"
                        onClick={(e) => handleQuickToggle(selectedTask.id, e)}
                        className={`w-8 h-8 rounded-[4px] border transition cursor-pointer flex items-center justify-center ${
                          selectedTask.status === '완료'
                            ? 'bg-accent border-accent text-accent-ink'
                            : 'bg-white hover:bg-[#F1F5F9] border-line-strong hover:border-accent text-ink dark:bg-elevated dark:hover:bg-surface-hover-strong dark:border-line-strong dark:hover:border-accent dark:text-ink'
                        }`}
                        title={selectedTask.status === '완료' ? '완료 취소' : '업무 완료'}
                        aria-label={selectedTask.status === '완료' ? '완료 취소' : '업무 완료'}
                      >
                        <Check className="w-4 h-4 stroke-[2.25]" />
                      </button>
                    ) : null
                  }
                />
              ))}
          </div>

          {/* Feedback Toast Banner */}
          {saveNotice && (
            <div className="px-6 py-3 bg-accent-soft dark:bg-highlight-soft border-b border-accent-soft-border text-accent dark:text-ink text-[14px] font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-[#15803D] dark:text-accent shrink-0 stroke-[2.5]" />
              <span>{saveNotice}</span>
            </div>
          )}

          {error && (
            <div className="px-6 py-3 bg-[#FEF2F2] dark:bg-status-coral-soft border-b border-[#FECACA] dark:border-[#FCA5A5]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-[14px] font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Panel Body */}
          <div className="p-6 overflow-y-auto max-h-[calc(100vh-280px)] custom-scrollbar">
            {!selectedTask && !isNewMode ? (
              <ActionableEmptyState
                icon={<CheckSquare className="w-6 h-6" />}
                title="선택된 업무가 없습니다"
                description="왼쪽 목록에서 업무를 클릭하거나 새 준비 과제를 등록해 팀원들과 체크리스트를 공유하세요."
                primaryAction={
                  canEdit
                    ? {
                        label: '첫 준비 과제 추가',
                        onClick: handleStartNew,
                        icon: <Plus className="w-4 h-4 stroke-[2.25]" />,
                      }
                    : undefined
                }
                secondaryAction={
                  canEdit
                    ? {
                        label: isLoadingStarter ? '체크리스트 생성 중...' : '기본 준비 체크리스트 불러오기',
                        onClick: handleLoadStarterTasks,
                        disabled: isLoadingStarter,
                        icon: <ListChecks className="w-4 h-4" />,
                      }
                    : undefined
                }
              />
            ) : canEdit && (isEditing || isNewMode) ? (
              /* ================= EDIT MODE ================= */
              <form onSubmit={handleSave} className="space-y-6">
                {/* 1. 기본 업무 내용 */}
                <div>
                  <h4 className="text-[14px] font-extrabold text-ink uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-accent" />
                    기본 업무 정보
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                        할 일 제목 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="예: 행사장 음향 테스트 및 리허설 동선 체크"
                        className="w-full px-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted rounded-[4px] focus:outline-hidden focus:border-accent"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">진행 상태</label>
                        <select
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as Task['status'])}
                          className="w-full px-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink rounded-[4px] focus:outline-hidden focus:border-accent cursor-pointer"
                        >
                          <option value="대기" className="bg-white text-ink dark:bg-surface dark:text-ink">대기</option>
                          <option value="진행중" className="bg-white text-ink dark:bg-surface dark:text-ink">진행중</option>
                          <option value="완료" className="bg-white text-ink dark:bg-surface dark:text-ink">완료</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">우선순위</label>
                        <select
                          value={formPriority}
                          onChange={(e) => setFormPriority(e.target.value as Task['priority'])}
                          className="w-full px-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink rounded-[4px] focus:outline-hidden focus:border-accent cursor-pointer"
                        >
                          <option value="긴급" className="bg-white text-ink dark:bg-surface dark:text-ink">긴급</option>
                          <option value="높음" className="bg-white text-ink dark:bg-surface dark:text-ink">높음</option>
                          <option value="보통" className="bg-white text-ink dark:bg-surface dark:text-ink">보통</option>
                          <option value="낮음" className="bg-white text-ink dark:bg-surface dark:text-ink">낮음</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">업무 분야</label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value as Task['category'])}
                          className="w-full px-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink rounded-[4px] focus:outline-hidden focus:border-accent cursor-pointer"
                        >
                          <option value="영적훈련/기도" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('영적훈련/기도')}</option>
                          <option value="사역준비/대본" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('사역준비/대본')}</option>
                          <option value="행정/여권비자" className="bg-white text-ink dark:bg-surface dark:text-ink">행정/여권비자</option>
                          <option value="물품/패킹" className="bg-white text-ink dark:bg-surface dark:text-ink">물품/패킹</option>
                          <option value="미디어/보고" className="bg-white text-ink dark:bg-surface dark:text-ink">미디어/보고</option>
                          <option value="기타" className="bg-white text-ink dark:bg-surface dark:text-ink">기타</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. 일정 및 담당자 */}
                <div>
                  <h4 className="text-[14px] font-extrabold text-ink uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-accent" />
                    마감 기한 및 담당자
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">
                        마감일자 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formDueDate}
                        onChange={(e) => setFormDueDate(e.target.value)}
                        className="w-full px-3 py-2.5 text-[15px] font-mono tabular-nums bg-surface dark:bg-elevated border border-line-strong text-ink rounded-[4px] focus:outline-hidden focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">마감시간</label>
                      <input
                        type="time"
                        value={formDueTime}
                        onChange={(e) => setFormDueTime(e.target.value)}
                        className="w-full px-3 py-2.5 text-[15px] font-mono tabular-nums bg-surface dark:bg-elevated border border-line-strong text-ink rounded-[4px] focus:outline-hidden focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">담당자(스태프)</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={formAssignee}
                          onChange={(e) => setFormAssignee(e.target.value)}
                          placeholder="홍길동 실장"
                          className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink placeholder:text-ink-muted dark:placeholder:text-ink-muted rounded-[4px] focus:outline-hidden focus:border-accent"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. 연계 사역 일정 */}
                <div>
                  <h4 className="text-[14px] font-extrabold text-ink uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Link className="w-4 h-4 text-accent" />
                    {mask('연계 사역 일정')}
                  </h4>
                  <div>
                    <label className="block text-[13px] font-bold text-ink-secondary mb-1.5">{mask('연계 사역 일정')}</label>
                    <select
                      value={formRelatedEventId}
                      onChange={(e) => setFormRelatedEventId(e.target.value)}
                      className="w-full px-3 py-2.5 text-[15px] bg-surface dark:bg-elevated border border-line-strong text-ink rounded-[4px] focus:outline-hidden focus:border-accent cursor-pointer"
                    >
                      <option value="" className="bg-white text-ink dark:bg-surface dark:text-ink">{mask('연계 사역 없음 (일반 준비 과제)')}</option>
                      {events.map((evt) => (
                        <option key={evt.id} value={evt.id} className="bg-white text-ink dark:bg-surface dark:text-ink">
                          [{evt.date}] {mask(evt.title)} ({evt.startTime}~{evt.endTime})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. 마크다운 상세 업무 가이드 및 체크리스트 (Tiptap UniversalRichEditor) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[14px] font-extrabold text-ink uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-accent" />
                      세부 업무 가이드 및 체크리스트 (마크다운 지원)
                    </h4>
                    <span className="text-[13px] text-ink-muted font-medium">
                      '/' 입력 시 일정, 장소, 참가자 등 빠른 멘션
                    </span>
                  </div>

                  <div className="border border-line-strong rounded-[6px] overflow-hidden bg-white dark:bg-sub">
                    <UniversalRichEditor
                      content={formDescription}
                      onChange={setFormDescription}
                      placeholder={mask(`# 사역 준비 가이드\n- 점검 대상: VBS 음향 및 복음 팔찌 패킹\n- 담당: 박소연 팀장 (010-8831-2311)\n\n### 체크리스트\n- [ ] 5색 구슬 200세트 소분 패킹\n- [ ] 스킷드라마 탕자 의상 캐리어 수납\n- [ ] 찬양 음향 앰프 테스트`)}
                      attendees={attendees}
                      accommodations={accommodations}
                      venues={venues}
                      vendors={vendors}
                      minHeight="260px"
                    />
                  </div>
                </div>

                {/* Bottom Save Action Bar */}
                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <span className="text-[13px] text-ink-muted font-medium">* 표시된 항목은 필수 입력 항목입니다.</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        if (isNewMode && selectedTask) loadTask(selectedTask);
                      }}
                      className="w-9 h-9 rounded-[4px] text-ink bg-elevated hover:bg-surface-hover-strong border border-line-strong transition cursor-pointer flex items-center justify-center"
                      title="수정 취소"
                      aria-label="수정 취소"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
                      title={isNewMode ? '새 준비 과제 등록' : '변경사항 저장'}
                      aria-label={isNewMode ? '새 준비 과제 등록' : '변경사항 저장'}
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              /* ================= PREVIEW MODE ================= */
              <div className="space-y-6">
                {/* 1. 할 일 핵심 정보 카드 */}
                <div className="bg-elevated rounded-[6px] p-6 border border-line border-t-2 border-t-accent/70 dark:border-t-accent space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={(e) => selectedTask && handleQuickToggle(selectedTask.id, e)}
                        className={`mt-0.5 w-5 h-5 rounded-[3px] flex items-center justify-center border transition shrink-0 ${
                          canEdit ? 'cursor-pointer' : 'cursor-default opacity-80'
                        } ${
                          selectedTask?.status === '완료'
                            ? 'bg-accent border-accent text-accent-ink'
                            : 'border-[#94A3B8] dark:border-line-strong bg-white dark:bg-sub hover:border-accent'
                        }`}
                        title={!canEdit ? '열람 전용' : selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                        aria-label={!canEdit ? '열람 전용' : selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                      >
                        {selectedTask?.status === '완료' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          {selectedTask && <EditorialCategoryBadge category={selectedTask.category} />}
                          <h3
                            className={`text-[20px] font-extrabold tracking-tight ${
                              selectedTask?.status === '완료'
                                ? 'line-through text-ink-muted'
                                : 'text-ink'
                            }`}
                          >
                            {mask(selectedTask?.title)}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2.5 mt-2 flex-wrap text-[14px] text-ink-secondary">
                          {selectedTask && (() => {
                            const priority = getPriorityIndicator(selectedTask.priority);
                            return (
                              <span className={`inline-flex items-center gap-1.5 font-mono ${priority.text}`}>
                                <span className={`w-2 h-2 rounded-full ${priority.dot}`} />
                                우선순위 {selectedTask.priority}
                              </span>
                            );
                          })()}
                          <span className="text-[#CBD5E1] dark:text-ink" aria-hidden="true">|</span>
                          <span className="text-ink-secondary font-semibold">분야: {mask(selectedTask?.category)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {selectedTask && getStatusBadge(selectedTask.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[15px]">
                    <div className="bg-white dark:bg-sub p-4 rounded-[6px] border border-line">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">마감 기한</span>
                      <span className="font-extrabold text-ink flex items-center gap-1.5 font-mono tabular-nums">
                        <Clock className="w-4 h-4 text-accent" />
                        {selectedTask?.dueDate} {selectedTask?.dueTime || ''}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-sub p-4 rounded-[6px] border border-line">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">담당자(스태프)</span>
                      <span className="font-extrabold text-ink flex items-center gap-1.5">
                        <User className="w-4 h-4 text-accent" />
                        {selectedTask?.assignee || '미지정'}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-sub p-4 rounded-[6px] border border-line">
                      <span className="text-ink-muted block text-[13px] font-bold mb-1.5">
                        {selectedTask?.completedAt ? '완료 일시' : '상태'}
                      </span>
                      <span className="font-bold text-ink flex items-center gap-1.5 truncate">
                        {selectedTask?.completedAt ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#6EE7B7]" />
                            <span className="text-[13px] font-mono tabular-nums text-ink-secondary">
                              {new Date(selectedTask.completedAt).toLocaleString('ko-KR', {
                                month: 'numeric',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </>
                        ) : (
                          selectedTask?.status
                        )}
                      </span>
                    </div>
                  </div>

                  {/* 연계 행사 카드 */}
                  {relatedEvent && (
                    <div className="bg-white dark:bg-sub p-4 rounded-[6px] border border-line text-[15px]">
                      <div className="flex items-center gap-1.5 text-ink font-bold mb-2 text-[14px]">
                        <Calendar className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />
                        <span>연계된 행사 일정</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono tabular-nums text-highlight bg-highlight-soft border border-highlight-border px-2.5 py-0.5 rounded-[4px] font-bold text-[13px]">
                            {relatedEvent.date} {relatedEvent.startTime}~{relatedEvent.endTime}
                          </span>
                          <span className="font-extrabold text-ink">{mask(relatedEvent.title)}</span>
                        </div>
                        <span className="text-ink-secondary text-[13px] font-medium">{mask(relatedEvent.location)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. 마크다운 상세 업무 가이드 및 체크리스트 */}
                <div className="bg-elevated rounded-[6px] border border-line border-t-2 border-t-accent/70 dark:border-t-accent overflow-hidden">
                  <div className="px-6 py-4 bg-surface dark:bg-elevated border-b border-line flex items-center justify-between">
                    <h4 className="text-[14px] font-extrabold text-ink uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-accent" />
                      상세 업무 가이드 및 체크리스트
                    </h4>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="w-8 h-8 rounded-[4px] text-ink bg-elevated hover:bg-surface-hover-strong border border-line-strong hover:border-accent transition cursor-pointer flex items-center justify-center"
                        title="상세 업무 가이드 편집"
                        aria-label="상세 업무 가이드 편집"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="p-6 bg-white dark:bg-transparent">
                    <UniversalRichEditor
                      content={selectedTask?.description || ''}
                      editable={false}
                      className="border-0 shadow-none"
                      emptyMessage="작성된 세부 업무 가이드 또는 체크리스트가 없습니다."
                      minHeight="140px"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      )}

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesModal
        isOpen={Boolean(pendingNav)}
        targetName={pendingNav?.name}
        onStay={() => setPendingNav(null)}
        onDiscard={handleConfirmDiscard}
        onSaveAndProceed={handleSaveAndProceed}
      />
    </div>
  );
}
