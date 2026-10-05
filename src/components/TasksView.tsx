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
  tasks,
  events,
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
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.assignee && t.assignee.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === '전체' || t.status === statusFilter;
      const matchesPriority = priorityFilter === '전체' || t.priority === priorityFilter;
      const matchesCategory = categoryFilter === '전체' || t.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  // Selected task
  const selectedTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedId) || null;
  }, [tasks, selectedId]);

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
    return events.find((e) => e.id === selectedTask.relatedEventId) || null;
  }, [selectedTask, events]);

  // Quick Status Toggle from List Checkbox
  const handleQuickToggle = async (taskId: string, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    const task = tasks.find((t) => t.id === taskId);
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

    const updatedTask = tasks.find((t) => t.id === taskId);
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

  // Priority Badge Helper
  const getPriorityBadge = (p: Task['priority']) => {
    switch (p) {
      case '긴급':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case '높음':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case '보통':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Category Badge Helper
  const getCategoryBadge = (cat: Task['category']) => {
    switch (cat) {
      case '영적훈련/기도':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case '사역준비/대본':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case '행정/여권비자':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case '물품/패킹':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case '미디어/보고':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status: Task['status']) => {
    switch (status) {
      case '완료':
        return (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            완료
          </span>
        );
      case '진행중':
        return (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            진행중
          </span>
        );
      default:
        return (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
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
          <div className="flex items-center gap-2">
            <span>완료 <strong className="text-emerald-700">{completedTasks}건</strong></span>
            <span className="text-slate-300">|</span>
            <span>진행중 <strong className="text-teal-700">{inProgressTasks}건</strong></span>
            <span className="text-slate-300">|</span>
            <span>대기 <strong className="text-amber-700">{pendingTasks}건</strong></span>
          </div>
        }
        actions={
          <button
            type="button"
            id="btn-new-task"
            onClick={handleNewClick}
            className="p-1.5 rounded-md text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-2xs transition cursor-pointer flex items-center justify-center"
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
          className={`w-full lg:w-[420px] lg:shrink-0 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* List Toolbar */}
          <div className="p-3 border-b border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="업무명, 담당자, 세부내용 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white px-2 py-1 rounded-md border border-slate-200 text-xs text-slate-700 focus:outline-hidden cursor-pointer"
              >
                <option value="전체">상태: 전체</option>
                <option value="대기">대기</option>
                <option value="진행중">진행중</option>
                <option value="완료">완료</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-white px-2 py-1 rounded-md border border-slate-200 text-xs text-slate-700 focus:outline-hidden cursor-pointer"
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
                className="bg-white px-2 py-1 rounded-md border border-slate-200 text-xs text-slate-700 focus:outline-hidden cursor-pointer"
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

            <div className="text-[11px] text-slate-500 px-0.5">
              {filteredTasks.length}건의 업무
            </div>
          </div>

          {/* Tasks Scrollable List */}
          <div className="divide-y divide-slate-100 max-h-[calc(100vh-280px)] min-h-[420px] overflow-y-auto custom-scrollbar">
            {filteredTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <CheckSquare className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium">검색된 할 일이 없습니다.</p>
                <button
                  type="button"
                  onClick={handleNewClick}
                  className="text-xs text-indigo-600 font-semibold hover:underline"
                >
                  새 할 일 등록하기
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
                        ? 'bg-indigo-50/80 border-l-4 border-indigo-600'
                        : 'hover:bg-slate-50 border-l-4 border-transparent'
                    }`}
                  >
                    {/* Quick Toggle Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickToggle(t.id, e)}
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition cursor-pointer shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 hover:border-indigo-500 bg-white'
                      }`}
                      title={isCompleted ? '완료 취소' : '완료 처리'}
                    >
                      {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1.5">
                        <span
                          className={`font-bold text-xs line-clamp-1 ${
                            isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {t.title}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border shrink-0 ${getPriorityBadge(
                            t.priority
                          )}`}
                        >
                          {t.priority}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
                        <span
                          className={`px-1.5 py-0.2 rounded border text-[10px] ${getCategoryBadge(
                            t.category
                          )}`}
                        >
                          {t.category}
                        </span>
                        <div className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>
                            {t.dueDate} {t.dueTime || ''}
                          </span>
                        </div>
                        {t.assignee && (
                          <div className="flex items-center gap-0.5 text-slate-600 font-medium">
                            <User className="w-3 h-3 text-slate-400" />
                            <span>{t.assignee}</span>
                          </div>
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
          className={`flex-1 w-full bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden ${
            !mobileShowDetail ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Detail Header */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileShowDetail(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 transition"
                title="목록으로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                      isNewMode
                        ? 'bg-emerald-100 text-emerald-800'
                        : isEditing
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {isNewMode ? '신규 등록' : isEditing ? '편집 모드' : '상세 보기'}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {isNewMode ? '새 할 일 등록' : formTitle || '업무 상세'}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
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
                      className={`p-1.5 rounded-md border transition cursor-pointer flex items-center justify-center ${
                        selectedTask.status === '완료'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                      }`}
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
            <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveNotice}</span>
            </div>
          )}

          {error && (
            <div className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Panel Body */}
          <div className="p-5 overflow-y-auto max-h-[calc(100vh-280px)] custom-scrollbar">
            {!selectedTask && !isNewMode ? (
              <div className="text-center py-20 text-slate-400 space-y-3">
                <CheckSquare className="w-12 h-12 mx-auto text-slate-300" />
                <p className="text-sm font-medium">선택된 업무가 없습니다.</p>
                <p className="text-xs text-slate-500">
                  왼쪽 목록에서 업무를 클릭하거나 신규 업무를 등록해주세요.
                </p>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg shadow-xs hover:bg-indigo-700"
                >
                  신규 할 일 등록
                </button>
              </div>
            ) : isEditing || isNewMode ? (
              /* ================= EDIT MODE ================= */
              <form onSubmit={handleSave} className="space-y-6">
                {/* 1. 기본 업무 내용 */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-indigo-600" />
                    기본 업무 정보
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        할 일 제목 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="예: 행사장 음향 테스트 및 리허설 동선 체크"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">진행 상태</label>
                        <select
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as Task['status'])}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="대기">대기</option>
                          <option value="진행중">진행중</option>
                          <option value="완료">완료</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">우선순위</label>
                        <select
                          value={formPriority}
                          onChange={(e) => setFormPriority(e.target.value as Task['priority'])}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                        >
                          <option value="긴급">긴급</option>
                          <option value="높음">높음</option>
                          <option value="보통">보통</option>
                          <option value="낮음">낮음</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">업무 분야</label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value as Task['category'])}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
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
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    마감 기한 및 담당자
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        마감일자 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formDueDate}
                        onChange={(e) => setFormDueDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">마감시간</label>
                      <input
                        type="time"
                        value={formDueTime}
                        onChange={(e) => setFormDueTime(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">담당자(스태프)</label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={formAssignee}
                          onChange={(e) => setFormAssignee(e.target.value)}
                          placeholder="홍길동 실장"
                          className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. 연계 사역 일정 */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Link className="w-3.5 h-3.5 text-teal-600" />
                    연계 사역 일정
                  </h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">연계 사역 일정</label>
                    <select
                      value={formRelatedEventId}
                      onChange={(e) => setFormRelatedEventId(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 cursor-pointer"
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
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      세부 업무 가이드 및 체크리스트 (마크다운 지원)
                    </h4>
                    <span className="text-[11px] text-slate-400">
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
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">* 표시된 항목은 필수 입력 항목입니다.</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        if (isNewMode && selectedTask) loadTask(selectedTask);
                      }}
                      className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer flex items-center justify-center"
                      title="수정 취소"
                      aria-label="수정 취소"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="p-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition cursor-pointer disabled:opacity-50 flex items-center justify-center"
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
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200/80">
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => selectedTask && handleQuickToggle(selectedTask.id, e)}
                        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition shrink-0 cursor-pointer ${
                          selectedTask?.status === '완료'
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 bg-white hover:border-indigo-400'
                        }`}
                        title={selectedTask?.status === '완료' ? '완료 취소' : '업무 완료 처리'}
                      >
                        {selectedTask?.status === '완료' && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <h3
                          className={`text-base font-bold ${
                            selectedTask?.status === '완료'
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {selectedTask?.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span
                            className={`text-xs px-2 py-0.5 rounded border font-semibold ${
                              selectedTask ? getPriorityBadge(selectedTask.priority) : ''
                            }`}
                          >
                            우선순위: {selectedTask?.priority}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded border font-semibold ${
                              selectedTask ? getCategoryBadge(selectedTask.category) : ''
                            }`}
                          >
                            분야: {selectedTask?.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {selectedTask && getStatusBadge(selectedTask.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[11px] mb-0.5">마감 기한</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        {selectedTask?.dueDate} {selectedTask?.dueTime || ''}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[11px] mb-0.5">담당자(스태프)</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        {selectedTask?.assignee || '미지정'}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[11px] mb-0.5">
                        {selectedTask?.completedAt ? '완료 일시' : '상태'}
                      </span>
                      <span className="font-semibold text-slate-800 flex items-center gap-1 truncate">
                        {selectedTask?.completedAt ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-[11px] font-mono">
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
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
                      <div className="flex items-center gap-1.5 text-indigo-600 font-semibold mb-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>연계된 행사 일정</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-indigo-700 font-semibold text-[11px]">
                            {relatedEvent.date} {relatedEvent.startTime}~{relatedEvent.endTime}
                          </span>
                          <span className="font-bold text-slate-800">{relatedEvent.title}</span>
                        </div>
                        <span className="text-slate-500 text-[11px]">{relatedEvent.location}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. 마크다운 상세 업무 가이드 및 체크리스트 */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="p-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      상세 업무 가이드 및 체크리스트
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      편집하기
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
