import { useState, useMemo, useEffect, FormEvent, MouseEvent } from 'react';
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
} from 'lucide-react';
import { Task, ScheduleEvent, Attendee, Accommodation, Venue, Vendor } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { UniversalRichEditor } from './UniversalRichEditor';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { useSecurityCamouflage, CamouflageText } from '../context/SecurityCamouflageContext';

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
}: TasksViewProps) {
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
    if (window.confirm(`'${selectedTask.title}' 할 일을 삭제하시겠습니까?`)) {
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
          dot: 'bg-[#B45309] dark:bg-[#FCD34D]',
          text: inverted ? 'text-[#B45309] dark:text-[#FCD34D] font-bold' : 'text-[#B45309] dark:text-[#FCD34D] font-bold',
        };
      case '보통':
        return {
          dot: 'bg-[#1E3A8A] dark:bg-[#93C5FD]',
          text: inverted ? 'text-[#1E3A8A] dark:text-[#93C5FD] font-medium' : 'text-[#1E3A8A] dark:text-[#93C5FD] font-semibold',
        };
      default:
        return {
          dot: 'bg-[#64748B] dark:bg-[#948E82]',
          text: inverted ? 'text-[#475569] dark:text-[#C7C1B5] font-normal' : 'text-[#64748B] dark:text-[#948E82] font-normal',
        };
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status: Task['status']) => {
    switch (status) {
      case '완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#15803D] dark:text-[#F7F4ED]">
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
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] dark:text-[#C7C1B5]">
            <span className="w-2 h-2 rounded-full bg-[#B45309] dark:bg-[#FCD34D]" />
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
    <div className="space-y-8 text-[#0F172A] dark:text-[#F7F4ED]">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="tasks-view-header"
        icon={CheckSquare}
        title={mask('준비 과제 및 사역 물품')}
        badge={`총 ${totalTasks}건`}
        stats={
          <div className="flex items-center gap-3 text-[14px] text-[#475569] dark:text-[#C7C1B5] font-mono tabular-nums">
            <span>완료 <strong className="text-[#15803D] dark:text-[#6EE7B7] font-extrabold">{completedTasks}건</strong></span>
            <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">|</span>
            <span>진행중 <strong className="text-[#1E3A8A] dark:text-[#93C5FD] font-extrabold">{inProgressTasks}건</strong></span>
            <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/20">|</span>
            <span>대기 <strong className="text-[#0F172A] dark:text-[#F7F4ED] font-extrabold">{pendingTasks}건</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-task"
            onClick={handleNewClick}
            className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer flex items-center justify-center"
            title="신규 준비 과제 등록"
            aria-label="신규 준비 과제 등록"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* ============================================================ */}
        {/* LEFT PANEL: Master List */}
        {/* ============================================================ */}
        <div
          className={`w-full lg:w-[360px] lg:shrink-0 bg-white dark:bg-[#261C1A] text-[#0F172A] dark:text-[#F7F4ED] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-xs dark:shadow-none flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar */}
          <div className="p-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="업무명, 담당자, 세부내용 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[13px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white dark:bg-[#302422] px-2 py-2 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[13px] font-medium text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
              >
                <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">상태: 전체</option>
                <option value="대기" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">대기</option>
                <option value="진행중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">진행중</option>
                <option value="완료" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">완료</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-white dark:bg-[#302422] px-2 py-2 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[13px] font-medium text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
              >
                <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">우선순위</option>
                <option value="긴급" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">긴급</option>
                <option value="높음" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">높음</option>
                <option value="보통" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">보통</option>
                <option value="낮음" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">낮음</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white dark:bg-[#302422] px-2 py-2 rounded-[4px] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[13px] font-medium text-[#0F172A] dark:text-[#F7F4ED] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
              >
                <option value="전체" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">분야: 전체</option>
                <option value="영적훈련/기도" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('영적훈련/기도')}</option>
                <option value="사역준비/대본" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역준비/대본')}</option>
                <option value="행정/여권비자" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">행정/여권비자</option>
                <option value="물품/패킹" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">물품/패킹</option>
                <option value="미디어/보고" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미디어/보고</option>
                <option value="기타" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">기타</option>
              </select>
            </div>

            <div className="text-[13px] font-bold text-[#64748B] dark:text-[#948E82] font-mono tabular-nums px-0.5">
              {filteredTasks.length}건의 업무
            </div>
          </div>

          {/* Tasks Scrollable List */}
          <div className="flex flex-col divide-y divide-[#E2E8F0] dark:divide-[#F7F4ED]/10 max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredTasks.length === 0 ? (
              <div className="p-10 text-center text-[#64748B] dark:text-[#948E82] space-y-3">
                <CheckSquare className="w-9 h-9 mx-auto text-[#CBD5E1] dark:text-[#948E82]/50" />
                <p className="text-[15px] font-semibold text-[#475569] dark:text-[#C7C1B5]">검색된 할 일이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 할 일 등록"
                  aria-label="새 할 일 등록"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                </button>
              </div>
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
                        ? 'bg-[#ECFDF5] dark:bg-[#302422] text-[#0F172A] dark:text-[#F7F4ED] ring-1 ring-inset ring-[#1B4332]/25 dark:ring-[#E2C38B]/30'
                        : 'bg-white dark:bg-[#261C1A] hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/60 text-[#0F172A] dark:text-[#F7F4ED]'
                    }`}
                  >
                    {/* Quick Toggle Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickToggle(t.id, e)}
                      className={`w-4 h-4 rounded-[3px] border flex items-center justify-center transition cursor-pointer shrink-0 ${
                        isCompleted
                          ? 'bg-[#1B4332] border-[#1B4332] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                          : 'border-[#94A3B8] dark:border-[#F7F4ED]/30 hover:border-[#1B4332] dark:hover:border-[#E2C38B] bg-white dark:bg-[#211715]'
                      }`}
                      title={isCompleted ? '완료 취소' : '완료 처리'}
                      aria-label={isCompleted ? '완료 취소' : '완료 처리'}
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
                            isCompleted ? 'line-through text-[#64748B] dark:text-[#948E82]' : 'text-[#0F172A] dark:text-[#F7F4ED]'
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
          className={`flex-1 w-full bg-white dark:bg-[#261C1A] text-[#0F172A] dark:text-[#F7F4ED] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 shadow-xs dark:shadow-none flex flex-col overflow-hidden min-h-[550px] ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Detail Header */}
          <div className="p-6 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowDetail(false)}
                className="lg:hidden p-2 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] bg-white dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 transition cursor-pointer"
                title="목록으로 돌아가기"
                aria-label="목록으로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 text-[12px] font-extrabold bg-[#ECFDF5] text-[#1B4332] border border-[#A7F3D0] dark:bg-[#E2C38B]/15 dark:text-[#E2C38B] dark:border-[#E2C38B]/40 rounded-[4px] shrink-0">
                    {isNewMode ? '신규 등록' : isEditing ? '편집 모드' : '상세 보기'}
                  </span>
                  <h3 className="text-[20px] sm:text-[24px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                    {isNewMode
                      ? '새 할 일 등록'
                      : isEditing
                      ? formTitle || '업무 상세'
                      : mask(formTitle) || '업무 상세'}
                  </h3>
                </div>
                <p className="text-[13px] text-[#475569] dark:text-[#C7C1B5] mt-1 font-medium">
                  {isEditing
                    ? '내용을 편집한 후 우측 상단 체크 버튼을 누르면 즉시 저장됩니다.'
                    : '마크다운 기반의 세부 업무 가이드와 체크리스트를 확인하고 관리할 수 있습니다.'}
                </p>
              </div>
            </div>

            {/* Universal Action Buttons */}
            {isEditing || isNewMode ? (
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
                          ? 'bg-[#1B4332] border-[#1B4332] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                          : 'bg-white hover:bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1B4332] text-[#0F172A] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/20 dark:hover:border-[#E2C38B] dark:text-[#F7F4ED]'
                      }`}
                      title={selectedTask.status === '완료' ? '완료 취소' : '업무 완료'}
                      aria-label={selectedTask.status === '완료' ? '완료 취소' : '업무 완료'}
                    >
                      <Check className="w-4 h-4 stroke-[2.25]" />
                    </button>
                  ) : null
                }
              />
            )}
          </div>

          {/* Feedback Toast Banner */}
          {saveNotice && (
            <div className="px-6 py-3 bg-[#ECFDF5] dark:bg-[#2B2519] border-b border-[#A7F3D0] dark:border-[#E2C38B]/40 text-[#1B4332] dark:text-[#F7F4ED] text-[14px] font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-[#15803D] dark:text-[#E2C38B] shrink-0 stroke-[2.5]" />
              <span>{saveNotice}</span>
            </div>
          )}

          {error && (
            <div className="px-6 py-3 bg-[#FEF2F2] dark:bg-[#2D1919] border-b border-[#FECACA] dark:border-[#FCA5A5]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-[14px] font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Panel Body */}
          <div className="p-6 overflow-y-auto max-h-[calc(100vh-280px)] custom-scrollbar">
            {!selectedTask && !isNewMode ? (
              <div className="text-center py-20 text-[#64748B] dark:text-[#948E82] space-y-3">
                <CheckSquare className="w-12 h-12 mx-auto text-[#CBD5E1] dark:text-[#948E82]/50" />
                <p className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">선택된 업무가 없습니다.</p>
                <p className="text-[14px] text-[#475569] dark:text-[#C7C1B5]">
                  왼쪽 목록에서 업무를 클릭하거나 신규 업무를 등록해주세요.
                </p>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="w-10 h-10 mx-auto rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] flex items-center justify-center cursor-pointer transition"
                  title="신규 할 일 등록"
                  aria-label="신규 할 일 등록"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                </button>
              </div>
            ) : isEditing || isNewMode ? (
              /* ================= EDIT MODE ================= */
              <form onSubmit={handleSave} className="space-y-6">
                {/* 1. 기본 업무 내용 */}
                <div>
                  <h4 className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                    기본 업무 정보
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
                        할 일 제목 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="예: 행사장 음향 테스트 및 리허설 동선 체크"
                        className="w-full px-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">진행 상태</label>
                        <select
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as Task['status'])}
                          className="w-full px-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                        >
                          <option value="대기" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">대기</option>
                          <option value="진행중" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">진행중</option>
                          <option value="완료" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">완료</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">우선순위</label>
                        <select
                          value={formPriority}
                          onChange={(e) => setFormPriority(e.target.value as Task['priority'])}
                          className="w-full px-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                        >
                          <option value="긴급" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">긴급</option>
                          <option value="높음" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">높음</option>
                          <option value="보통" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">보통</option>
                          <option value="낮음" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">낮음</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">업무 분야</label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value as Task['category'])}
                          className="w-full px-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                        >
                          <option value="영적훈련/기도" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('영적훈련/기도')}</option>
                          <option value="사역준비/대본" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('사역준비/대본')}</option>
                          <option value="행정/여권비자" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">행정/여권비자</option>
                          <option value="물품/패킹" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">물품/패킹</option>
                          <option value="미디어/보고" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">미디어/보고</option>
                          <option value="기타" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">기타</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. 일정 및 담당자 */}
                <div>
                  <h4 className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                    마감 기한 및 담당자
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">
                        마감일자 <span className="text-[#B91C1C] dark:text-[#FCA5A5]">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formDueDate}
                        onChange={(e) => setFormDueDate(e.target.value)}
                        className="w-full px-3 py-2.5 text-[15px] font-mono tabular-nums bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">마감시간</label>
                      <input
                        type="time"
                        value={formDueTime}
                        onChange={(e) => setFormDueTime(e.target.value)}
                        className="w-full px-3 py-2.5 text-[15px] font-mono tabular-nums bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">담당자(스태프)</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#64748B] dark:text-[#948E82] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={formAssignee}
                          onChange={(e) => setFormAssignee(e.target.value)}
                          placeholder="홍길동 실장"
                          className="w-full pl-9 pr-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] placeholder:text-[#64748B] dark:placeholder:text-[#948E82] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. 연계 사역 일정 */}
                <div>
                  <h4 className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Link className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                    {mask('연계 사역 일정')}
                  </h4>
                  <div>
                    <label className="block text-[13px] font-bold text-[#334155] dark:text-[#C7C1B5] mb-1.5">{mask('연계 사역 일정')}</label>
                    <select
                      value={formRelatedEventId}
                      onChange={(e) => setFormRelatedEventId(e.target.value)}
                      className="w-full px-3 py-2.5 text-[15px] bg-white dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#F7F4ED]/18 text-[#0F172A] dark:text-[#F7F4ED] rounded-[4px] focus:outline-hidden focus:border-[#1B4332] dark:focus:border-[#E2C38B] cursor-pointer"
                    >
                      <option value="" className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">{mask('연계 사역 없음 (일반 준비 과제)')}</option>
                      {events.map((evt) => (
                        <option key={evt.id} value={evt.id} className="bg-white text-[#0F172A] dark:bg-[#261C1A] dark:text-[#F7F4ED]">
                          [{evt.date}] {mask(evt.title)} ({evt.startTime}~{evt.endTime})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. 마크다운 상세 업무 가이드 및 체크리스트 (Tiptap UniversalRichEditor) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                      세부 업무 가이드 및 체크리스트 (마크다운 지원)
                    </h4>
                    <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-medium">
                      '/' 입력 시 일정, 장소, 참가자 등 빠른 멘션
                    </span>
                  </div>

                  <div className="border border-[#CBD5E1] dark:border-[#F7F4ED]/18 rounded-[6px] overflow-hidden bg-white dark:bg-[#211715]">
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
                <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex items-center justify-between">
                  <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-medium">* 표시된 항목은 필수 입력 항목입니다.</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        if (isNewMode && selectedTask) loadTask(selectedTask);
                      }}
                      className="w-9 h-9 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] bg-[#F8FAFC] dark:bg-[#302422] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 transition cursor-pointer flex items-center justify-center"
                      title="수정 취소"
                      aria-label="수정 취소"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="w-9 h-9 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer disabled:opacity-40 flex items-center justify-center"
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
                <div className="bg-[#F8FAFC] dark:bg-[#302422] rounded-[6px] p-6 border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332]/70 dark:border-t-[#E2C38B]/60 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={(e) => selectedTask && handleQuickToggle(selectedTask.id, e)}
                        className={`mt-0.5 w-5 h-5 rounded-[3px] flex items-center justify-center border transition shrink-0 cursor-pointer ${
                          selectedTask?.status === '완료'
                            ? 'bg-[#1B4332] border-[#1B4332] text-white dark:bg-[#E2C38B] dark:border-[#E2C38B] dark:text-[#1A1110]'
                            : 'border-[#94A3B8] dark:border-[#F7F4ED]/30 bg-white dark:bg-[#211715] hover:border-[#1B4332] dark:hover:border-[#E2C38B]'
                        }`}
                        title={selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                        aria-label={selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                      >
                        {selectedTask?.status === '완료' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          {selectedTask && <EditorialCategoryBadge category={selectedTask.category} />}
                          <h3
                            className={`text-[20px] font-extrabold tracking-tight ${
                              selectedTask?.status === '완료'
                                ? 'line-through text-[#64748B] dark:text-[#948E82]'
                                : 'text-[#0F172A] dark:text-[#F7F4ED]'
                            }`}
                          >
                            {mask(selectedTask?.title)}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2.5 mt-2 flex-wrap text-[14px] text-[#475569] dark:text-[#C7C1B5]">
                          {selectedTask && (() => {
                            const priority = getPriorityIndicator(selectedTask.priority);
                            return (
                              <span className={`inline-flex items-center gap-1.5 font-mono ${priority.text}`}>
                                <span className={`w-2 h-2 rounded-full ${priority.dot}`} />
                                우선순위 {selectedTask.priority}
                              </span>
                            );
                          })()}
                          <span className="text-[#CBD5E1] dark:text-[#F7F4ED]/20" aria-hidden="true">|</span>
                          <span className="text-[#475569] dark:text-[#C7C1B5] font-semibold">분야: {mask(selectedTask?.category)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {selectedTask && getStatusBadge(selectedTask.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[15px]">
                    <div className="bg-white dark:bg-[#211715] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">마감 기한</span>
                      <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5 font-mono tabular-nums">
                        <Clock className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        {selectedTask?.dueDate} {selectedTask?.dueTime || ''}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-[#211715] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">담당자(스태프)</span>
                      <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5">
                        <User className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                        {selectedTask?.assignee || '미지정'}
                      </span>
                    </div>

                    <div className="bg-white dark:bg-[#211715] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/12">
                      <span className="text-[#64748B] dark:text-[#948E82] block text-[13px] font-bold mb-1.5">
                        {selectedTask?.completedAt ? '완료 일시' : '상태'}
                      </span>
                      <span className="font-bold text-[#0F172A] dark:text-[#F7F4ED] flex items-center gap-1.5 truncate">
                        {selectedTask?.completedAt ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#6EE7B7]" />
                            <span className="text-[13px] font-mono tabular-nums text-[#475569] dark:text-[#C7C1B5]">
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
                    <div className="bg-white dark:bg-[#211715] p-4 rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/12 text-[15px]">
                      <div className="flex items-center gap-1.5 text-[#0F172A] dark:text-[#F7F4ED] font-bold mb-2 text-[14px]">
                        <Calendar className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />
                        <span>연계된 행사 일정</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono tabular-nums text-[#B45309] dark:text-[#E2C38B] bg-[#FFFBEB] dark:bg-[#2B2519] border border-[#FDE68A] dark:border-[#E2C38B]/40 px-2.5 py-0.5 rounded-[4px] font-bold text-[13px]">
                            {relatedEvent.date} {relatedEvent.startTime}~{relatedEvent.endTime}
                          </span>
                          <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">{mask(relatedEvent.title)}</span>
                        </div>
                        <span className="text-[#475569] dark:text-[#C7C1B5] text-[13px] font-medium">{mask(relatedEvent.location)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. 마크다운 상세 업무 가이드 및 체크리스트 */}
                <div className="bg-[#F8FAFC] dark:bg-[#211715] rounded-[6px] border border-[#E2E8F0] dark:border-[#F7F4ED]/14 border-t-2 border-t-[#1B4332]/70 dark:border-t-[#E2C38B]/60 overflow-hidden">
                  <div className="px-6 py-4 bg-white dark:bg-[#302422] border-b border-[#E2E8F0] dark:border-[#F7F4ED]/12 flex items-center justify-between">
                    <h4 className="text-[14px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
                      상세 업무 가이드 및 체크리스트
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="w-8 h-8 rounded-[4px] text-[#0F172A] dark:text-[#F7F4ED] bg-[#F8FAFC] dark:bg-[#211715] hover:bg-[#F1F5F9] dark:hover:bg-[#3B2D2A] border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B] transition cursor-pointer flex items-center justify-center"
                      title="상세 업무 가이드 편집"
                      aria-label="상세 업무 가이드 편집"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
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
