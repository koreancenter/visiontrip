import { useState, useMemo, useEffect, useRef, FormEvent, MouseEvent } from 'react';
import {
  CheckSquare,
  Plus,
  Calendar,
  User,
  Clock,
  Trash2,
  Search,
  Filter,
  Check,
  Save,
  AlertCircle,
  Link,
  ArrowLeft,
  Sparkles,
  Pencil,
  FileText,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Task, ScheduleEvent, Attendee, Accommodation, Venue, Vendor } from '../types';
import { UniversalActionGroup } from './UniversalActionGroup';
import { ViewHeader } from './ViewHeader';
import { UniversalRichEditor } from './UniversalRichEditor';
import { UnsavedChangesModal } from './UnsavedChangesModal';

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

  const handleToggleCheckItem = async (lineIndex: number) => {
    if (!selectedTask || !selectedTask.description) return;
    const lines = selectedTask.description.split('\n');
    if (lines[lineIndex] !== undefined) {
      if (lines[lineIndex].startsWith('- [ ]')) {
        lines[lineIndex] = lines[lineIndex].replace('- [ ]', '- [x]');
      } else if (lines[lineIndex].startsWith('- [x]')) {
        lines[lineIndex] = lines[lineIndex].replace('- [x]', '- [ ]');
      }
      const updatedContent = lines.join('\n');
      setFormDescription(updatedContent);
      try {
        await onUpdateTask(selectedTask.id, { description: updatedContent });
      } catch (err) {
        console.error('Failed to update task checklist item:', err);
      }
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

  // Priority Indicator Helper - Zero-Pill Monochrome
  const getPriorityIndicator = (p: Task['priority']) => {
    switch (p) {
      case '긴급':
        return { dot: 'bg-[#F5F3ED]', text: 'text-[#F5F3ED] font-semibold' };
      case '높음':
        return { dot: 'bg-[#F5F3ED]/80', text: 'text-[#F5F3ED] font-medium' };
      case '보통':
        return { dot: 'bg-[#A29E94]', text: 'text-[#A29E94] font-medium' };
      default:
        return { dot: 'bg-[#6E6A62]', text: 'text-[#6E6A62] font-normal' };
    }
  };

  // Status Badge Helper - Zero-Pill Editorial Typography Monochrome
  const getStatusBadge = (status: Task['status']) => {
    switch (status) {
      case '완료':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F3ED]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F5F3ED]" />
            완료
          </span>
        );
      case '진행중':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F3ED]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A29E94] animate-pulse" />
            진행중
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A29E94]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6E6A62]" />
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
    <div className="space-y-4">
      {/* Minimalist Unified Header */}
      <ViewHeader
        id="tasks-view-header"
        icon={CheckSquare}
        title="준비 과제 및 사역 물품"
        badge={`총 ${totalTasks}건`}
        stats={
          <div className="flex items-center gap-2 text-[#A29E94]">
            <span>완료 <strong className="text-[#F5F3ED]">{completedTasks}건</strong></span>
            <span className="text-[#383842]">|</span>
            <span>진행중 <strong className="text-[#F5F3ED]">{inProgressTasks}건</strong></span>
            <span className="text-[#383842]">|</span>
            <span>대기 <strong className="text-[#F5F3ED]">{pendingTasks}건</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-task"
            onClick={handleNewClick}
            className="p-1.5 rounded-md text-xs font-semibold bg-[#F5F3ED] hover:bg-white text-[#0A0A0B] shadow-2xs transition cursor-pointer flex items-center justify-center"
            title="신규 준비 과제 등록"
            aria-label="신규 준비 과제 등록"
          >
            <Plus className="w-4 h-4" />
          </button>
        }
      />

      {/* Master-Detail Split Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* ============================================================ */}
        {/* LEFT PANEL: Master List */}
        {/* ============================================================ */}
        <div
          className={`w-full lg:w-[420px] lg:shrink-0 bg-[#121215] text-[#F5F3ED] rounded-xl border border-[#26262C] shadow-xs flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar */}
          <div className="p-3 border-b border-[#26262C] bg-[#0E0E11] space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#A29E94] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="업무명, 담당자, 세부내용 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] placeholder:text-[#6E6A62] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#F5F3ED]/40"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#0A0A0B] px-2 py-1 rounded-md border border-[#26262C] text-xs text-[#F5F3ED] focus:outline-hidden cursor-pointer"
              >
                <option value="전체">상태: 전체</option>
                <option value="대기">대기</option>
                <option value="진행중">진행중</option>
                <option value="완료">완료</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-[#0A0A0B] px-2 py-1 rounded-md border border-[#26262C] text-xs text-[#F5F3ED] focus:outline-hidden cursor-pointer"
              >
                <option value="전체">우선순위</option>
                <option value="긴급">긴급</option>
                <option value="높음">높음</option>
                <option value="보통">보통</option>
                <option value="낮음">낮음</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-[#0A0A0B] px-2 py-1 rounded-md border border-[#26262C] text-xs text-[#F5F3ED] focus:outline-hidden cursor-pointer"
              >
                <option value="전체">분야: 전체</option>
                <option value="영적훈련/기도">영적훈련/기도</option>
                <option value="사역준비/대본">사역준비/대본</option>
                <option value="행정/여권비자">행정/여권비자</option>
                <option value="물품/패킹">물품/패킹</option>
                <option value="미디어/보고">미디어/보고</option>
                <option value="기타">기타</option>
              </select>
            </div>

            <div className="text-[11px] text-[#A29E94] px-0.5">
              {filteredTasks.length}건의 업무
            </div>
          </div>

          {/* Tasks Scrollable List */}
          <div className="divide-y divide-[#26262C] max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredTasks.length === 0 ? (
              <div className="p-8 text-center text-[#6E6A62] space-y-2">
                <CheckSquare className="w-8 h-8 mx-auto text-[#6E6A62]" />
                <p className="text-xs font-medium">검색된 할 일이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="p-2 rounded-lg bg-[#F5F3ED] text-[#0A0A0B] hover:bg-[#E2DFD8] transition cursor-pointer inline-flex items-center justify-center"
                  title="새 할 일 등록"
                  aria-label="새 할 일 등록"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              filteredTasks.map((t) => {
                const isSelected = !isNewMode && selectedId === t.id;
                const isCompleted = t.status === '완료';

                return (
                  <div
                    key={t.id}
                    onClick={() => handleCardClick(t)}
                    className={`p-3 transition cursor-pointer select-none relative flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-[#18181D] border-l-3 border-[#F5F3ED]'
                        : 'hover:bg-[#18181D]/60 border-l-3 border-transparent'
                    }`}
                  >
                    {/* Quick Toggle Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickToggle(t.id, e)}
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition cursor-pointer shrink-0 ${
                        isCompleted
                          ? 'bg-[#F5F3ED] border-[#F5F3ED] text-[#0A0A0B]'
                          : 'border-[#383842] hover:border-[#6E6A62] bg-[#0A0A0B]'
                      }`}
                      title={isCompleted ? '완료 취소' : '완료 처리'}
                    >
                      {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      {/* Title & Priority Indicator */}
                      <div className="flex items-start justify-between gap-1.5">
                        <span
                          className={`font-semibold text-xs line-clamp-1 ${
                            isCompleted ? 'line-through text-[#6E6A62]' : 'text-[#F5F3ED]'
                          }`}
                        >
                          {t.title}
                        </span>
                        {(() => {
                          const priority = getPriorityIndicator(t.priority);
                          return (
                            <span className={`inline-flex items-center gap-1 text-[11px] shrink-0 font-mono ${priority.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                              {t.priority}
                            </span>
                          );
                        })()}
                      </div>

                      {/* Metadata Row: Category, Due Date, Assignee */}
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#A29E94] flex-wrap">
                        <span className="text-[#F5F3ED] font-medium">
                          {t.category}
                        </span>
                        <span className="text-[#383842]" aria-hidden="true">·</span>
                        <div className="flex items-center gap-1 font-mono text-[#A29E94]">
                          <Calendar className="w-3 h-3 text-[#A29E94]" />
                          <span>
                            {t.dueDate} {t.dueTime || ''}
                          </span>
                        </div>
                        {t.assignee && (
                          <>
                            <span className="text-[#383842]" aria-hidden="true">·</span>
                            <div className="flex items-center gap-0.5 text-[#A29E94] font-medium">
                              <User className="w-3 h-3 text-[#A29E94]" />
                              <span>{t.assignee}</span>
                            </div>
                          </>
                        )}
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
          className={`flex-1 w-full bg-[#121215] text-[#F5F3ED] rounded-xl border border-[#26262C] shadow-xs flex flex-col overflow-hidden ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Detail Header */}
          <div className="p-4 border-b border-[#26262C] bg-[#0E0E11] flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileShowDetail(false)}
                className="lg:hidden p-1.5 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] transition"
                title="목록으로 돌아가기"
                aria-label="목록으로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#A29E94] font-mono">
                    {isNewMode ? '신규 등록' : isEditing ? '편집 모드' : '상세 보기'}
                  </span>
                  <span className="text-[#383842]" aria-hidden="true">·</span>
                  <h3 className="text-sm sm:text-base font-bold text-[#F5F3ED]">
                    {isNewMode ? '새 할 일 등록' : formTitle || '업무 상세'}
                  </h3>
                </div>
                <p className="text-[11px] text-[#A29E94] mt-0.5">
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
                      className="p-1.5 rounded-md border border-[#26262C] bg-[#18181D] hover:bg-[#202026] text-[#A29E94] hover:text-[#F5F3ED] transition cursor-pointer flex items-center justify-center"
                      title={selectedTask.status === '완료' ? '완료 취소' : '업무 완료'}
                      aria-label={selectedTask.status === '완료' ? '완료 취소' : '업무 완료'}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  ) : null
                }
              />
            )}
          </div>

          {/* Feedback Toast Banner */}
          {saveNotice && (
            <div className="px-4 py-2 bg-[#18181D] border-b border-[#26262C] text-[#F5F3ED] text-xs font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-[#F5F3ED] shrink-0" />
              <span>{saveNotice}</span>
            </div>
          )}

          {error && (
            <div className="px-4 py-2 bg-[#18181D] border-b border-[#26262C] text-[#F5F3ED] text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#A29E94] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Panel Body */}
          <div className="p-5 overflow-y-auto max-h-[calc(100vh-280px)] custom-scrollbar">
            {!selectedTask && !isNewMode ? (
              <div className="text-center py-20 text-[#6E6A62] space-y-3">
                <CheckSquare className="w-12 h-12 mx-auto text-[#6E6A62]" />
                <p className="text-sm font-medium text-[#A29E94]">선택된 업무가 없습니다.</p>
                <p className="text-xs text-[#6E6A62]">
                  왼쪽 목록에서 업무를 클릭하거나 신규 업무를 등록해주세요.
                </p>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="w-9 h-9 mx-auto rounded-lg bg-[#F5F3ED] text-[#0A0A0B] shadow-xs hover:bg-white flex items-center justify-center cursor-pointer transition"
                  title="신규 할 일 등록"
                  aria-label="신규 할 일 등록"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : isEditing || isNewMode ? (
              /* ================= EDIT MODE ================= */
              <form onSubmit={handleSave} className="space-y-6">
                {/* 1. 기본 업무 내용 */}
                <div>
                  <h4 className="text-xs font-bold text-[#F5F3ED] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-[#A29E94]" />
                    기본 업무 정보
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#A29E94] mb-1">
                        할 일 제목 <span className="text-[#F5F3ED]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="예: 행사장 음향 테스트 및 리허설 동선 체크"
                        className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] placeholder:text-[#6E6A62] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#F5F3ED]/40"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#A29E94] mb-1">진행 상태</label>
                        <select
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as Task['status'])}
                          className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] rounded-lg focus:outline-hidden cursor-pointer"
                        >
                          <option value="대기">대기</option>
                          <option value="진행중">진행중</option>
                          <option value="완료">완료</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#A29E94] mb-1">우선순위</label>
                        <select
                          value={formPriority}
                          onChange={(e) => setFormPriority(e.target.value as Task['priority'])}
                          className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] rounded-lg focus:outline-hidden cursor-pointer"
                        >
                          <option value="긴급">긴급</option>
                          <option value="높음">높음</option>
                          <option value="보통">보통</option>
                          <option value="낮음">낮음</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#A29E94] mb-1">업무 분야</label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value as Task['category'])}
                          className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] rounded-lg focus:outline-hidden cursor-pointer"
                        >
                          <option value="영적훈련/기도">영적훈련/기도</option>
                          <option value="사역준비/대본">사역준비/대본</option>
                          <option value="행정/여권비자">행정/여권비자</option>
                          <option value="물품/패킹">물품/패킹</option>
                          <option value="미디어/보고">미디어/보고</option>
                          <option value="기타">기타</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. 일정 및 담당자 */}
                <div>
                  <h4 className="text-xs font-bold text-[#F5F3ED] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#A29E94]" />
                    마감 기한 및 담당자
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#A29E94] mb-1">
                        마감일자 <span className="text-[#F5F3ED]">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formDueDate}
                        onChange={(e) => setFormDueDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#F5F3ED]/40"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#A29E94] mb-1">마감시간</label>
                      <input
                        type="time"
                        value={formDueTime}
                        onChange={(e) => setFormDueTime(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#F5F3ED]/40"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#A29E94] mb-1">담당자(스태프)</label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-[#6E6A62] absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={formAssignee}
                          onChange={(e) => setFormAssignee(e.target.value)}
                          placeholder="홍길동 실장"
                          className="w-full pl-8 pr-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] placeholder:text-[#6E6A62] rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#F5F3ED]/40"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. 연계 사역 일정 */}
                <div>
                  <h4 className="text-xs font-bold text-[#F5F3ED] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Link className="w-3.5 h-3.5 text-[#A29E94]" />
                    연계 사역 일정
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-[#A29E94] mb-1">연계 사역 일정</label>
                    <select
                      value={formRelatedEventId}
                      onChange={(e) => setFormRelatedEventId(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-[#26262C] text-[#F5F3ED] rounded-lg focus:outline-hidden cursor-pointer"
                    >
                      <option value="">연계 사역 없음 (일반 준비 과제)</option>
                      {events.map((evt) => (
                        <option key={evt.id} value={evt.id}>
                          [{evt.date}] {evt.title} ({evt.startTime}~{evt.endTime})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. 마크다운 상세 업무 가이드 및 체크리스트 (Tiptap UniversalRichEditor) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-[#F5F3ED] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#A29E94]" />
                      세부 업무 가이드 및 체크리스트 (마크다운 지원)
                    </h4>
                    <span className="text-[11px] text-[#6E6A62]">
                      '/' 입력 시 일정, 장소, 참가자 등 빠른 멘션
                    </span>
                  </div>

                  <UniversalRichEditor
                    content={formDescription}
                    onChange={setFormDescription}
                    placeholder={`# 사역 준비 가이드\n- 점검 대상: VBS 음향 및 복음 팔찌 패킹\n- 담당: 박소연 팀장 (010-8831-2311)\n\n### 체크리스트\n- [ ] 5색 구슬 200세트 소분 패킹\n- [ ] 스킷드라마 탕자 의상 캐리어 수납\n- [ ] 찬양 음향 앰프 테스트`}
                    attendees={attendees}
                    accommodations={accommodations}
                    venues={venues}
                    vendors={vendors}
                    minHeight="260px"
                  />
                </div>

                {/* Bottom Save Action Bar */}
                <div className="pt-4 border-t border-[#26262C] flex items-center justify-between">
                  <span className="text-[11px] text-[#6E6A62]">* 표시된 항목은 필수 입력 항목입니다.</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        if (isNewMode && selectedTask) loadTask(selectedTask);
                      }}
                      className="p-2 rounded-lg text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-[#26262C] transition cursor-pointer flex items-center justify-center"
                      title="수정 취소"
                      aria-label="수정 취소"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="p-2 rounded-lg bg-[#F5F3ED] hover:bg-white text-[#0A0A0B] shadow-xs transition cursor-pointer disabled:opacity-30 flex items-center justify-center"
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
                <div className="bg-[#18181D] rounded-xl p-4 border border-[#26262C] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#26262C]">
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => selectedTask && handleQuickToggle(selectedTask.id, e)}
                        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition shrink-0 cursor-pointer ${
                          selectedTask?.status === '완료'
                            ? 'bg-[#F5F3ED] border-[#F5F3ED] text-[#0A0A0B]'
                            : 'border-[#383842] bg-[#121215] hover:border-[#6E6A62]'
                        }`}
                        title={selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                        aria-label={selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                      >
                        {selectedTask?.status === '완료' && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <h3
                          className={`text-base font-bold ${
                            selectedTask?.status === '완료'
                              ? 'line-through text-[#6E6A62]'
                              : 'text-[#F5F3ED]'
                          }`}
                        >
                          {selectedTask?.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap text-xs text-[#A29E94]">
                          {selectedTask && (() => {
                            const priority = getPriorityIndicator(selectedTask.priority);
                            return (
                              <span className={`inline-flex items-center gap-1 font-mono font-medium ${priority.text}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                                우선순위 {selectedTask.priority}
                              </span>
                            );
                          })()}
                          <span className="text-[#383842]" aria-hidden="true">·</span>
                          <span className="text-[#A29E94] font-medium">분야: {selectedTask?.category}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {selectedTask && getStatusBadge(selectedTask.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-[#121215] p-2.5 rounded-lg border border-[#26262C]">
                      <span className="text-[#6E6A62] block text-[11px] mb-0.5">마감 기한</span>
                      <span className="font-bold text-[#F5F3ED] flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-[#A29E94]" />
                        {selectedTask?.dueDate} {selectedTask?.dueTime || ''}
                      </span>
                    </div>

                    <div className="bg-[#121215] p-2.5 rounded-lg border border-[#26262C]">
                      <span className="text-[#6E6A62] block text-[11px] mb-0.5">담당자(스태프)</span>
                      <span className="font-bold text-[#F5F3ED] flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-[#A29E94]" />
                        {selectedTask?.assignee || '미지정'}
                      </span>
                    </div>

                    <div className="bg-[#121215] p-2.5 rounded-lg border border-[#26262C]">
                      <span className="text-[#6E6A62] block text-[11px] mb-0.5">
                        {selectedTask?.completedAt ? '완료 일시' : '상태'}
                      </span>
                      <span className="font-semibold text-[#F5F3ED] flex items-center gap-1 truncate">
                        {selectedTask?.completedAt ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#F5F3ED]" />
                            <span className="text-[11px] font-mono text-[#A29E94]">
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
                    <div className="bg-[#121215] p-2.5 rounded-lg border border-[#26262C] text-xs">
                      <div className="flex items-center gap-1.5 text-[#F5F3ED] font-semibold mb-1">
                        <Calendar className="w-3.5 h-3.5 text-[#A29E94]" />
                        <span>연계된 행사 일정</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[#F5F3ED] font-semibold text-[11px]">
                            {relatedEvent.date} {relatedEvent.startTime}~{relatedEvent.endTime}
                          </span>
                          <span className="font-bold text-[#F5F3ED]">{relatedEvent.title}</span>
                        </div>
                        <span className="text-[#A29E94] text-[11px]">{relatedEvent.location}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. 마크다운 상세 업무 가이드 및 체크리스트 */}
                <div className="bg-[#121215] rounded-xl border border-[#26262C] overflow-hidden shadow-2xs">
                  <div className="p-3 bg-[#0E0E11] border-b border-[#26262C] flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#F5F3ED] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#A29E94]" />
                      상세 업무 가이드 및 체크리스트
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="p-1 rounded-md text-[#A29E94] hover:text-[#F5F3ED] hover:bg-[#18181D] border border-transparent hover:border-[#26262C] transition cursor-pointer flex items-center justify-center"
                      title="상세 업무 가이드 편집"
                      aria-label="상세 업무 가이드 편집"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-3">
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
