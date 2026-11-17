import { useState, useMemo, useEffect, useRef, useCallback, DragEvent as ReactDragEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  AlertTriangle,
  X,
  Trash2,
} from 'lucide-react';
import { ScheduleEvent, Venue, Vendor, Attendee, Accommodation, Task } from '../types';
import { ViewHeader } from './ViewHeader';
import { EventDocumentEditor } from './EventDocumentEditor';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { WeekInfo, formatDateStr } from './schedule/types';
import { PastEventsModal } from './schedule/PastEventsModal';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { useCamouflage } from '../context/CamouflageContext';

interface ScheduleViewProps {
  events: ScheduleEvent[];
  venues: Venue[];
  vendors: Vendor[];
  attendees?: Attendee[];
  accommodations?: Accommodation[];
  tasks?: Task[];
  onAddEvent?: (date?: string) => void;
  onEditEvent?: (event: ScheduleEvent) => void;
  onSaveEvent?: (data: Partial<ScheduleEvent>, isNew?: boolean) => void;
  onDeleteEvent: (id: string) => void;
  onReorderEvents?: (orderedIds: string[], date: string) => void;
  onResetEventsOrder?: (date: string) => void;
  onBatchUpdateEvents?: (updatedList: ScheduleEvent[]) => void;
  onToggleArchiveEvent?: (id: string, isArchived: boolean) => void;
  onAutoCompletePastEvents?: (targetDate?: string, targetTime?: string) => Promise<number>;
  onArchivePastEvents?: (params?: { targetDate?: string; targetTime?: string; onlyCompleted?: boolean }) => Promise<number>;
  onDirtyChange?: (isDirty: boolean, saveFn?: () => Promise<void> | void) => void;
}

const WEEKDAY_HEADERS = [
  { label: '월', isSunday: false, isSaturday: false },
  { label: '화', isSunday: false, isSaturday: false },
  { label: '수', isSunday: false, isSaturday: false },
  { label: '목', isSunday: false, isSaturday: false },
  { label: '금', isSunday: false, isSaturday: false },
  { label: '토', isSunday: false, isSaturday: true },
  { label: '일', isSunday: true, isSaturday: false },
];

export function ScheduleView({
  events = [],
  venues = [],
  vendors = [],
  attendees = [],
  accommodations = [],
  tasks = [],
  onAddEvent,
  onEditEvent,
  onSaveEvent,
  onDeleteEvent,
  onBatchUpdateEvents,
  onAutoCompletePastEvents,
  onArchivePastEvents,
  onDirtyChange,
}: ScheduleViewProps) {
  const { mask } = useCamouflage();
  const safeEvents = Array.isArray(events) ? events : [];

  // Current reference year and month (Default to Sep 2026 per current context)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(8); // 8 is September (0-indexed)

  const [selectedDay, setSelectedDay] = useState<string>('2026-09-07');
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Unsaved changes tracking in EventDocumentEditor
  const [isEditorDirty, setIsEditorDirty] = useState(false);
  const editorSaveFnRef = useRef<(() => void) | null>(null);

  const [pendingScheduleNav, setPendingScheduleNav] = useState<{
    action: () => void;
    name: string;
  } | null>(null);

  const handleEditorDirtyChange = useCallback((dirty: boolean, saveFn?: () => void) => {
    editorSaveFnRef.current = dirty && saveFn ? saveFn : null;
    setIsEditorDirty((prev) => (prev !== dirty ? dirty : prev));
  }, []);

  const forwardSaveFn = useCallback(() => {
    editorSaveFnRef.current?.();
  }, []);

  useEffect(() => {
    onDirtyChange?.(isEditorDirty, forwardSaveFn);
  }, [isEditorDirty, onDirtyChange, forwardSaveFn]);

  useEffect(() => {
    return () => {
      onDirtyChange?.(false);
    };
  }, [onDirtyChange]);

  const interceptNavigation = useCallback(
    (name: string, action: () => void) => {
      if (isEditorDirty) {
        setPendingScheduleNav({ name, action });
      } else {
        action();
      }
    },
    [isEditorDirty]
  );

  const handleConfirmDiscard = () => {
    if (!pendingScheduleNav) return;
    setIsEditorDirty(false);
    pendingScheduleNav.action();
    setPendingScheduleNav(null);
  };

  const handleSaveAndProceed = async () => {
    if (!pendingScheduleNav) return;
    if (editorSaveFnRef.current) {
      await editorSaveFnRef.current();
    }
    setIsEditorDirty(false);
    pendingScheduleNav.action();
    setPendingScheduleNav(null);
  };

  // Archive filter: 'active', 'archived_only', 'all'
  const [archiveFilter] = useState<'active' | 'archived_only' | 'all'>('active');

  // Automation modal & flags
  const [isManagePastModalOpen, setIsManagePastModalOpen] = useState(false);
  const [reorderNotice, setReorderNotice] = useState<string | null>(null);
  const [draggingEventId, setDraggingEventId] = useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  // Triggers for Slide-Over Editor Drawer
  const [editFocusTrigger, setEditFocusTrigger] = useState(0);
  const [previewTrigger, setPreviewTrigger] = useState(0);
  const [eventToDelete, setEventToDelete] = useState<ScheduleEvent | null>(null);

  const todayStr = '2026-09-07';
  const currentTimeStr = '11:34';

  const [autoCompleteOnLoad, setAutoCompleteOnLoad] = useState<boolean>(() => {
    try {
      return localStorage.getItem('schedule_auto_complete_past') === 'true';
    } catch {
      return false;
    }
  });

  const [autoArchiveOnLoad, setAutoArchiveOnLoad] = useState<boolean>(() => {
    try {
      return localStorage.getItem('schedule_auto_archive_past') === 'true';
    } catch {
      return false;
    }
  });

  const isEventPast = (evt: ScheduleEvent) => {
    if (evt.date < todayStr) return true;
    if (evt.date === todayStr && evt.endTime <= currentTimeStr) return true;
    return false;
  };

  const pastEvents = useMemo(() => safeEvents.filter(isEventPast), [safeEvents]);
  const pastUncompletedEvents = useMemo(
    () => pastEvents.filter((e) => e && e.status !== '완료' && !e.isArchived),
    [pastEvents]
  );
  const pastCompletedUnarchivedEvents = useMemo(
    () => pastEvents.filter((e) => e && e.status === '완료' && !e.isArchived),
    [pastEvents]
  );
  const archivedEvents = useMemo(() => safeEvents.filter((e) => Boolean(e?.isArchived)), [safeEvents]);

  const visibleEvents = useMemo(() => {
    if (archiveFilter === 'archived_only') return safeEvents.filter((e) => Boolean(e?.isArchived));
    if (archiveFilter === 'active') return safeEvents.filter((e) => !e?.isArchived);
    return safeEvents;
  }, [safeEvents, archiveFilter]);

  // Calendar Weeks calculation (Monday - Sunday 7-column grid)
  const calendarWeeks = useMemo(() => {
    const weeks: WeekInfo[] = [];
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    const start = new Date(firstDayOfMonth);
    const dayOfWeek = start.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    start.setDate(start.getDate() + diffToMonday);

    const curr = new Date(start);
    let weekCount = 1;

    while (true) {
      const days = [];
      const weekStart = new Date(curr);

      for (let i = 0; i < 7; i++) {
        const dateStr = formatDateStr(curr);
        days.push({
          dateStr,
          dayOfMonth: curr.getDate(),
          dayOfWeek: curr.getDay(),
          isCurrentMonth: curr.getMonth() === currentMonth,
          isToday: dateStr === todayStr,
        });
        curr.setDate(curr.getDate() + 1);
      }

      const weekEnd = new Date(curr);
      weekEnd.setDate(curr.getDate() - 1);

      weeks.push({
        weekNumber: weekCount,
        label: `${weekCount}주차`,
        startDate: formatDateStr(weekStart),
        endDate: formatDateStr(weekEnd),
        days,
      });

      weekCount++;
      if (curr.getMonth() !== currentMonth && curr > lastDayOfMonth) {
        break;
      }
    }

    return weeks;
  }, [currentYear, currentMonth]);

  const handleSelectDateAndSync = (newDateStr: string) => {
    setSelectedDay(newDateStr);
    const [y, m] = newDateStr.split('-').map(Number);
    if (y !== currentYear || m - 1 !== currentMonth) {
      setCurrentYear(y);
      setCurrentMonth(m - 1);
    }
  };

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>();
    visibleEvents.forEach((evt) => {
      const list = map.get(evt.date) || [];
      list.push(evt);
      map.set(evt.date, list);
    });
    map.forEach((list) => {
      list.sort((a, b) => {
        const orderA = typeof a.order === 'number' ? a.order : 9999;
        const orderB = typeof b.order === 'number' ? b.order : 9999;
        const timeDiff = (a.startTime || '').localeCompare(b.startTime || '');
        if (timeDiff !== 0) return timeDiff;
        return orderA - orderB;
      });
    });
    return map;
  }, [visibleEvents]);

  const activeSelectedEvent = useMemo(() => {
    if (!activeEventId) return null;
    return safeEvents.find((e) => e?.id === activeEventId) || null;
  }, [activeEventId, safeEvents]);

  const showReorderNotice = (msg: string) => {
    setReorderNotice(msg);
    setTimeout(() => {
      setReorderNotice(null);
    }, 3200);
  };

  const handleOpenEventDrawer = (evt: ScheduleEvent) => {
    interceptNavigation(`'${evt.title}' 일정 보기`, () => {
      handleSelectDateAndSync(evt.date);
      setActiveEventId(evt.id);
      setPreviewTrigger((c) => c + 1);
      setIsDrawerOpen(true);
    });
  };

  const handleOpenNewEventDrawer = (dateStr: string) => {
    interceptNavigation('신규 일정 등록', () => {
      handleSelectDateAndSync(dateStr);
      setActiveEventId(null);
      setEditFocusTrigger((c) => c + 1);
      setIsDrawerOpen(true);
      if (onAddEvent) onAddEvent(dateStr);
    });
  };

  const handleCloseDrawer = useCallback(() => {
    interceptNavigation('일정 상세 창 닫기', () => {
      setIsDrawerOpen(false);
    });
  }, [interceptNavigation]);

  // Escape key closes drawer safely through unsaved changes check
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pendingScheduleNav && !eventToDelete && !isManagePastModalOpen) {
        handleCloseDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, pendingScheduleNav, eventToDelete, isManagePastModalOpen, handleCloseDrawer]);

  const handleDocumentSave = (data: Partial<ScheduleEvent>, isNew?: boolean) => {
    if (onSaveEvent) {
      onSaveEvent(data, isNew);
    } else if (onEditEvent && data.id) {
      const target = safeEvents.find((e) => e?.id === data.id);
      if (target) onEditEvent({ ...target, ...data } as ScheduleEvent);
    }
    if (data.id) setActiveEventId(data.id);
    if (data.date && data.date !== selectedDay) {
      handleSelectDateAndSync(data.date);
    }
  };

  const handleDocumentDelete = (id: string) => {
    const target = safeEvents.find((e) => e?.id === id);
    onDeleteEvent(id);
    setActiveEventId(null);
    setIsDrawerOpen(false);
    if (target) showReorderNotice(`'${target.title}' 일정을 삭제했습니다.`);
  };

  const handleEventCardDragStart = (e: ReactDragEvent, event: ScheduleEvent) => {
    e.stopPropagation();
    setDraggingEventId(event.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', event.id);
  };

  const handleEventCardDragEnd = () => {
    setDraggingEventId(null);
    setDragOverDate(null);
  };

  const handleDropOnDate = (targetDate: string, e: ReactDragEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    setDragOverDate(null);
    const eventId = (e?.dataTransfer ? e.dataTransfer.getData('text/plain') : null) || draggingEventId;
    setDraggingEventId(null);
    if (!eventId) return;

    const target = safeEvents.find((ev) => ev?.id === eventId);
    if (!target) return;
    if (target.date === targetDate) {
      showReorderNotice(`'${target.title}' 일정은 이미 ${targetDate}에 있습니다.`);
      return;
    }

    const updatedEvent: ScheduleEvent = { ...target, date: targetDate };
    handleDocumentSave(updatedEvent, false);
    showReorderNotice(`'${target.title}' 일정을 ${targetDate}로 이동했습니다.`);
  };

  // Automation handlers
  const handleAutoCompleteAllPast = async (isAutomated = false) => {
    if (pastUncompletedEvents.length === 0) {
      showReorderNotice('완료 처리할 지난 일정이 없습니다.');
      return;
    }
    if (onAutoCompletePastEvents) {
      const count = await onAutoCompletePastEvents(todayStr, currentTimeStr);
      showReorderNotice(
        isAutomated
          ? `[자동 완료] 지난 일정 ${count}건을 '완료' 상태로 변경했습니다.`
          : `지난 일정 ${count}건을 '완료' 상태로 일괄 변경했습니다.`
      );
    } else if (onBatchUpdateEvents) {
      const updated = pastUncompletedEvents.map((e) => ({ ...e, status: '완료' as const }));
      onBatchUpdateEvents(updated);
      showReorderNotice(`지난 일정 ${updated.length}건을 '완료' 상태로 일괄 변경했습니다.`);
    }
  };

  const handleArchivePast = async (scope: 'completed_only' | 'all_past') => {
    const targetList =
      scope === 'completed_only' ? pastCompletedUnarchivedEvents : pastEvents.filter((e) => !e.isArchived);

    if (targetList.length === 0) {
      showReorderNotice('보관함으로 이동할 지난 일정이 없습니다.');
      return;
    }

    if (onArchivePastEvents) {
      const count = await onArchivePastEvents({
        targetDate: todayStr,
        targetTime: currentTimeStr,
        onlyCompleted: scope === 'completed_only',
      });
      showReorderNotice(`지난 일정 ${count}건을 보관함으로 이동했습니다.`);
    } else if (onBatchUpdateEvents) {
      const nowIso = new Date().toISOString();
      const updated = targetList.map((e) => ({ ...e, isArchived: true, archivedAt: nowIso }));
      onBatchUpdateEvents(updated);
      showReorderNotice(`지난 일정 ${updated.length}건을 보관함으로 이동했습니다.`);
    }
  };

  const handleRestoreAllArchived = async () => {
    if (archivedEvents.length === 0) {
      showReorderNotice('보관함에 저장된 일정이 없습니다.');
      return;
    }
    if (onBatchUpdateEvents) {
      const updated = archivedEvents.map((e) => ({ ...e, isArchived: false, archivedAt: undefined }));
      onBatchUpdateEvents(updated);
      showReorderNotice(`보관함의 일정 ${updated.length}건을 모두 복원했습니다.`);
    }
  };

  const handleToggleAutoCompleteSetting = (val: boolean) => {
    setAutoCompleteOnLoad(val);
    try {
      localStorage.setItem('schedule_auto_complete_past', String(val));
    } catch {}
    showReorderNotice(val ? '화면 접속 시 자동 완료가 활성화되었습니다.' : '자동 완료가 비활성화되었습니다.');
  };

  const handleToggleAutoArchiveSetting = (val: boolean) => {
    setAutoArchiveOnLoad(val);
    try {
      localStorage.setItem('schedule_auto_archive_past', String(val));
    } catch {}
    showReorderNotice(val ? '화면 접속 시 자동 보관이 활성화되었습니다.' : '자동 보관이 비활성화되었습니다.');
  };

  const monthEventsCount = useMemo(() => {
    const prefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    return visibleEvents.filter((e) => e?.date?.startsWith(prefix)).length;
  }, [visibleEvents, currentYear, currentMonth]);

  return (
    <div className="space-y-8">
      {/* Crisp Editorial Unified Header */}
      <ViewHeader
        id="schedule-view-header"
        icon={CalendarDays}
        title={mask('사역 일정 & 묵상')}
        badge={`${currentYear}년 ${currentMonth + 1}월`}
        stats={
          pastUncompletedEvents.length > 0 ? (
            <span className="inline-flex items-center gap-2 font-semibold text-[#555555]">
              <span>
                이번 달 <strong className="text-[#111111] font-extrabold font-mono tabular-nums">{monthEventsCount}</strong>건
              </span>
              <span className="text-[#CBD5E1]">|</span>
              <span>
                미완료 지난일정 <strong className="text-[#E53E3E] font-extrabold font-mono tabular-nums">{pastUncompletedEvents.length}</strong>건
              </span>
            </span>
          ) : (
            <span className="text-[#555555] font-semibold">
              이번 달 <strong className="text-[#111111] font-extrabold font-mono tabular-nums">{monthEventsCount}</strong>건 · 전체{' '}
              <strong className="text-[#111111] font-extrabold font-mono tabular-nums">{visibleEvents.length}</strong>개 일정
            </span>
          )
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="btn-schedule-manage-past"
              onClick={() => setIsManagePastModalOpen(true)}
              className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center"
              title={mask('지난 일정 자동 완료 및 보관함 관리')}
              aria-label={mask('지난 일정 자동 완료 및 보관함 관리')}
            >
              <CalendarCheck className="w-4 h-4" />
            </button>
            <button
              type="button"
              id="btn-schedule-new-event"
              onClick={() => handleOpenNewEventDrawer(selectedDay || todayStr)}
              className="w-9 h-9 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="선택한 날짜에 새 일정 등록"
              aria-label="선택한 날짜에 새 일정 등록"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
            </button>
          </div>
        }
      />

      {/* Top Feedback Toast Banner */}
      <AnimatePresence>
        {reorderNotice && !isDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="px-5 py-3.5 bg-[#FFE600] border border-[#111111] text-[#111111] text-[15px] font-bold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[#111111] shrink-0 stroke-[2.5]" />
              <span>{reorderNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setReorderNotice(null)}
              className="text-[#111111] hover:opacity-70 cursor-pointer"
              title="알림 닫기"
              aria-label="알림 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-WIDTH EDITORIAL CALENDAR CONTROLS BAR */}
      <div className="bg-[#FFFFFF] border-t-2 border-t-[#111111] border-x border-b border-gray-200 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Month Navigation Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="btn-prev-month"
              onClick={() =>
                interceptNavigation('이전 달로 이동', () => {
                  if (currentMonth === 0) {
                    setCurrentYear((y) => y - 1);
                    setCurrentMonth(11);
                  } else {
                    setCurrentMonth((m) => m - 1);
                  }
                })
              }
              className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#111111] tracking-tight tabular-nums min-w-[140px] text-center">
              {currentYear}년 {currentMonth + 1}월
            </h2>

            <button
              type="button"
              id="btn-next-month"
              onClick={() =>
                interceptNavigation('다음 달로 이동', () => {
                  if (currentMonth === 11) {
                    setCurrentYear((y) => y + 1);
                    setCurrentMonth(0);
                  } else {
                    setCurrentMonth((m) => m + 1);
                  }
                })
              }
              className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              id="btn-goto-today"
              onClick={() =>
                interceptNavigation('오늘 일정 보기', () => {
                  handleSelectDateAndSync(todayStr);
                })
              }
              className="ml-1 px-3.5 py-1.5 bg-[#FFE600] hover:bg-[#F5DC00] text-[#111111] border border-[#111111] text-[14px] font-bold transition cursor-pointer"
            >
              오늘 ({todayStr.slice(5)})
            </button>
          </div>

          {/* Crisp Editorial Category Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[13px] font-semibold text-[#555555]">
            <div className="flex items-center gap-1.5">
              <EditorialCategoryBadge code="S" bg="#E53E3E" title="현지사역" />
              <span>{mask('현지사역')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <EditorialCategoryBadge code="M" bg="#3182CE" title="이동/행정" />
              <span>이동·행정</span>
            </div>
            <div className="flex items-center gap-1.5">
              <EditorialCategoryBadge code="G" bg="#38A169" title="훈련/기도" />
              <span>{mask('훈련·기도')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <EditorialCategoryBadge code="CH" bg="#DD6B20" title="탐방/교제" />
              <span>{mask('탐방·교제')}</span>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH 7-COLUMN EDITORIAL CALENDAR GRID */}
        <div className="overflow-x-auto custom-scrollbar -mx-2 px-2">
          <div className="min-w-[920px] lg:min-w-0">
            {/* Weekday Column Headers */}
            <div className="grid grid-cols-7 gap-3 pb-3">
              {WEEKDAY_HEADERS.map((col) => (
                <div
                  key={col.label}
                  className={`pt-2.5 border-t-2 text-[14px] font-extrabold tracking-wide flex items-center justify-between ${
                    col.isSunday
                      ? 'border-t-[#E53E3E] text-[#E53E3E]'
                      : col.isSaturday
                      ? 'border-t-[#111111] text-[#3182CE]'
                      : 'border-t-[#111111] text-[#111111]'
                  }`}
                >
                  <span>{col.label}</span>
                  {col.isSunday && <span className="text-[13px] font-bold">SUN</span>}
                </div>
              ))}
            </div>

            {/* Calendar Weeks Matrix */}
            <div className="space-y-4">
              {calendarWeeks.map((week) => (
                <div key={week.weekNumber} className="grid grid-cols-7 gap-3 items-stretch">
                  {week.days.map((day) => {
                    const dayEvts = eventsByDate.get(day.dateStr) || [];
                    const isSunday = day.dayOfWeek === 0;
                    const isSaturday = day.dayOfWeek === 6;
                    const isSelected = selectedDay === day.dateStr;
                    const isDragTarget = dragOverDate === day.dateStr;

                    return (
                      <div
                        key={day.dateStr}
                        onClick={() => handleSelectDateAndSync(day.dateStr)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverDate !== day.dateStr) setDragOverDate(day.dateStr);
                        }}
                        onDragLeave={() => {
                          if (dragOverDate === day.dateStr) setDragOverDate(null);
                        }}
                        onDrop={(e) => handleDropOnDate(day.dateStr, e)}
                        className={`min-h-[164px] p-3 flex flex-col border-t-2 border-b border-gray-200 transition ${
                          isSunday ? 'border-t-[#E53E3E]' : 'border-t-[#111111]'
                        } ${
                          isDragTarget
                            ? 'bg-[#FFE600]/25 ring-2 ring-inset ring-[#111111]'
                            : isSelected
                            ? 'bg-[#F8F9FA]'
                            : day.isCurrentMonth
                            ? 'bg-[#FFFFFF]'
                            : 'bg-[#F8F9FA]/60'
                        }`}
                      >
                        {/* Day Cell Top Bar: Clear 15px Date Number + Icon-Only Add Button */}
                        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-gray-200">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[15px] font-extrabold font-mono tabular-nums ${
                                !day.isCurrentMonth
                                  ? 'text-[#94A3B8]'
                                  : isSunday
                                  ? 'text-[#E53E3E]'
                                  : isSaturday
                                  ? 'text-[#3182CE]'
                                  : 'text-[#111111]'
                              }`}
                            >
                              {day.dayOfMonth}
                            </span>
                            {day.isToday && (
                              <span className="px-1.5 py-0.5 bg-[#FFE600] border border-[#111111] text-[#111111] text-[13px] font-extrabold leading-none">
                                오늘
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenNewEventDrawer(day.dateStr);
                            }}
                            className="w-7 h-7 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-gray-200 hover:border-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
                            title={`${day.dateStr} 새 일정 추가`}
                            aria-label={`${day.dateStr} 새 일정 추가`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Day Events Stack (Full readable titles with circular badges) */}
                        <div className="flex-1 space-y-2">
                          {dayEvts.map((evt) => {
                            const isEventActive = activeEventId === evt.id && isDrawerOpen;
                            return (
                              <div
                                key={evt.id}
                                draggable
                                onDragStart={(e) => handleEventCardDragStart(e, evt)}
                                onDragEnd={handleEventCardDragEnd}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenEventDrawer(evt);
                                }}
                                className={`group p-2.5 border text-left transition cursor-pointer select-none ${
                                  isEventActive
                                    ? 'border-[#111111] border-l-4 border-l-[#111111] bg-[#FFFBEB]'
                                    : 'border-gray-200 bg-[#FFFFFF] hover:border-[#111111] hover:bg-[#F8F9FA]'
                                } ${draggingEventId === evt.id ? 'opacity-40' : ''}`}
                              >
                                <div className="flex items-start gap-2">
                                  <EditorialCategoryBadge
                                    category={evt.category}
                                    className="mt-0.5 !min-w-[20px] !h-[20px] !text-[13px]"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1 text-[13px] font-mono tabular-nums text-[#555555]">
                                      <span>{evt.startTime}</span>
                                      {evt.status === '완료' && (
                                        <Check className="w-3.5 h-3.5 text-[#38A169] shrink-0" />
                                      )}
                                    </div>
                                    <p
                                      className={`mt-0.5 text-[14px] font-bold leading-snug break-keep ${
                                        evt.status === '완료'
                                          ? 'line-through text-[#555555]'
                                          : 'text-[#111111]'
                                      }`}
                                    >
                                      {mask(evt.title)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SLIDE-OVER EVENT DETAIL & EDITOR DRAWER */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseDrawer}
              className="fixed inset-0 bg-black/45"
              aria-hidden="true"
            />

            {/* Right Slide-Over Panel */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-label="사역 일정 상세 및 편집"
              className="relative z-10 w-full max-w-2xl h-full bg-[#FFFFFF] border-l-2 border-[#111111] flex flex-col overflow-hidden"
            >
              {/* Slim Editorial Drawer Header Bar */}
              <div className="shrink-0 px-6 py-4 bg-[#F8F9FA] border-b border-gray-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {activeSelectedEvent ? (
                    <EditorialCategoryBadge category={activeSelectedEvent.category} />
                  ) : (
                    <span className="px-2.5 py-0.5 bg-[#FFE600] border border-[#111111] text-[#111111] text-[13px] font-extrabold">
                      신규 일정
                    </span>
                  )}
                  <span className="text-[15px] font-extrabold text-[#111111] font-mono tabular-nums">
                    {activeSelectedEvent?.date || selectedDay}
                  </span>
                  <span className="text-[13px] font-semibold text-[#555555] truncate">
                    {activeSelectedEvent ? mask(activeSelectedEvent.category) : '새 일정 문서 작성'}
                  </span>
                </div>

                <button
                  type="button"
                  id="btn-close-schedule-drawer"
                  onClick={handleCloseDrawer}
                  className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center shrink-0"
                  title="일정 상세 닫기"
                  aria-label="일정 상세 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Notice Toast */}
              <AnimatePresence>
                {reorderNotice && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-6 py-3 bg-[#FFE600] border-b border-[#111111] text-[#111111] text-[14px] font-bold flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 text-[#111111] shrink-0" />
                    <span>{reorderNotice}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Drawer Main Editor Body */}
              <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <EventDocumentEditor
                  selectedEvent={activeSelectedEvent}
                  selectedDate={selectedDay}
                  onSaveEvent={handleDocumentSave}
                  onDeleteEvent={(id) => {
                    const target = safeEvents.find((e) => e?.id === id);
                    if (target) setEventToDelete(target);
                    else handleDocumentDelete(id);
                  }}
                  onSelectNewEvent={() =>
                    interceptNavigation('신규 일정 등록', () => {
                      setActiveEventId(null);
                      setEditFocusTrigger((c) => c + 1);
                    })
                  }
                  onDirtyChange={handleEditorDirtyChange}
                  focusTrigger={editFocusTrigger}
                  previewTrigger={previewTrigger}
                  attendees={attendees}
                  accommodations={accommodations}
                  venues={venues}
                  vendors={vendors}
                  tasks={tasks}
                />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesModal
        isOpen={Boolean(pendingScheduleNav)}
        targetName={pendingScheduleNav?.name}
        onStay={() => setPendingScheduleNav(null)}
        onDiscard={handleConfirmDiscard}
        onSaveAndProceed={handleSaveAndProceed}
      />

      {/* Delete Confirmation Modal */}
      {eventToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
          <div className="bg-[#FFFFFF] max-w-sm w-full p-6 space-y-4 border-2 border-[#111111] text-[#111111]">
            <div className="flex items-center gap-2.5 text-[#111111]">
              <AlertTriangle className="w-5 h-5 text-[#E53E3E]" />
              <h4 className="text-[20px] font-extrabold text-[#111111]">일정 삭제 확인</h4>
            </div>
            <p className="text-[15px] text-[#555555] leading-relaxed">
              정말로 <strong className="text-[#111111]">'{eventToDelete.title}'</strong> 일정을 삭제하시겠습니까?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEventToDelete(null)}
                className="w-9 h-9 border border-[#E2E8F0] hover:border-[#111111] bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#555555] hover:text-[#111111] transition cursor-pointer flex items-center justify-center"
                title="취소"
                aria-label="취소"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDocumentDelete(eventToDelete.id);
                  setEventToDelete(null);
                }}
                className="w-9 h-9 bg-[#E53E3E] hover:bg-[#C53030] border border-[#111111] text-white transition cursor-pointer flex items-center justify-center"
                title="삭제하기"
                aria-label="삭제하기"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Past Events & Automation Modal */}
      <PastEventsModal
        isOpen={isManagePastModalOpen}
        onClose={() => setIsManagePastModalOpen(false)}
        events={events}
        pastEvents={pastEvents}
        pastUncompletedEvents={pastUncompletedEvents}
        pastCompletedUnarchivedEvents={pastCompletedUnarchivedEvents}
        archivedEvents={archivedEvents}
        autoCompleteOnLoad={autoCompleteOnLoad}
        autoArchiveOnLoad={autoArchiveOnLoad}
        onToggleAutoCompleteSetting={handleToggleAutoCompleteSetting}
        onToggleAutoArchiveSetting={handleToggleAutoArchiveSetting}
        onAutoCompleteAllPast={handleAutoCompleteAllPast}
        onArchivePast={handleArchivePast}
        onRestoreAllArchived={handleRestoreAllArchived}
      />
    </div>
  );
}
