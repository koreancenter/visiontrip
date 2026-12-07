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
  Eye,
} from 'lucide-react';
import { ScheduleEvent, Venue, Vendor, Attendee, Accommodation, Task } from '../types';
import { ViewHeader } from './ViewHeader';
import { EventDocumentEditor } from './EventDocumentEditor';
import { EditorialCategoryBadge } from './EditorialCategoryBadge';
import { WeekInfo, formatDateStr } from './schedule/types';
import { PastEventsModal } from './schedule/PastEventsModal';
import { UnsavedChangesModal } from './UnsavedChangesModal';
import { useCamouflage } from '../context/CamouflageContext';
import { BaseModal, ModalIconActionButton } from './BaseModal';

interface ScheduleViewProps {
  projectId?: string;
  projectStartDate?: string;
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
  canEdit?: boolean;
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

function isValidDateStr(d?: string | null): d is string {
  return Boolean(d && /^\d{4}-\d{2}-\d{2}$/.test(d));
}

function resolveProjectAnchorDate(
  projectStartDate: string | undefined,
  events: ScheduleEvent[],
  fallbackToday: string
): string {
  if (isValidDateStr(projectStartDate)) {
    return projectStartDate;
  }
  const datedEvents = (events || [])
    .filter((e) => e && !e.isArchived && isValidDateStr(e.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (datedEvents.length > 0) {
    return datedEvents[0].date;
  }
  return fallbackToday;
}

export function ScheduleView({
  projectId,
  projectStartDate,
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
  canEdit = true,
}: ScheduleViewProps) {
  const { mask } = useCamouflage();
  const safeEvents = useMemo(() => (Array.isArray(events) ? events : []), [events]);

  const todayStr = useMemo(() => formatDateStr(new Date()), []);
  const currentTimeStr = useMemo(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }, []);

  const initialAnchorDate = useMemo(
    () => resolveProjectAnchorDate(projectStartDate, safeEvents, todayStr),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Current reference year and month synced to the active project's schedule window
  const [currentYear, setCurrentYear] = useState<number>(() => Number(initialAnchorDate.slice(0, 4)));
  const [currentMonth, setCurrentMonth] = useState<number>(() => Number(initialAnchorDate.slice(5, 7)) - 1);

  const [selectedDay, setSelectedDay] = useState<string>(initialAnchorDate);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const lastSyncedKeyRef = useRef<string>(`${projectId || ''}|${projectStartDate || ''}`);
  const waitingForEventsFallbackRef = useRef<boolean>(!isValidDateStr(projectStartDate) && safeEvents.length === 0);

  useEffect(() => {
    const syncKey = `${projectId || ''}|${projectStartDate || ''}`;
    const keyChanged = lastSyncedKeyRef.current !== syncKey;
    const shouldLateSyncEvents =
      waitingForEventsFallbackRef.current && !isValidDateStr(projectStartDate) && safeEvents.length > 0;

    if (!keyChanged && !shouldLateSyncEvents) return;

    lastSyncedKeyRef.current = syncKey;
    waitingForEventsFallbackRef.current = !isValidDateStr(projectStartDate) && safeEvents.length === 0;

    const anchor = resolveProjectAnchorDate(projectStartDate, safeEvents, todayStr);
    const [y, m] = anchor.split('-').map(Number);
    if (y && m) {
      setCurrentYear(y);
      setCurrentMonth(m - 1);
      setSelectedDay(anchor);
    }
    if (keyChanged) {
      setActiveEventId(null);
      setIsDrawerOpen(false);
    }
  }, [projectId, projectStartDate, safeEvents, todayStr]);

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
    if (!canEdit) return;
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
    if (!canEdit) return;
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
    if (!canEdit) return;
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
      {/* Editorial Unified Header */}
      <ViewHeader
        id="schedule-view-header"
        icon={CalendarDays}
        title={mask('사역 일정 & 묵상')}
        badge={`${currentYear}년 ${currentMonth + 1}월`}
        stats={
          pastUncompletedEvents.length > 0 ? (
            <span className="inline-flex items-center gap-2 font-semibold text-ink-secondary">
              <span>
                이번 달 <strong className="text-ink font-extrabold font-mono tabular-nums">{monthEventsCount}</strong>건
              </span>
              <span className="text-[#CBD5E1] dark:text-ink">|</span>
              <span>
                미완료 지난일정 <strong className="text-[#B91C1C] dark:text-[#FCA5A5] font-extrabold font-mono tabular-nums">{pastUncompletedEvents.length}</strong>건
              </span>
            </span>
          ) : (
            <span className="text-ink-secondary font-semibold">
              이번 달 <strong className="text-ink font-extrabold font-mono tabular-nums">{monthEventsCount}</strong>건 · 전체{' '}
              <strong className="text-ink font-extrabold font-mono tabular-nums">{visibleEvents.length}</strong>개 일정
            </span>
          )
        }
        actions={
          canEdit ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="btn-schedule-manage-past"
                onClick={() => setIsManagePastModalOpen(true)}
                className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
                title={mask('지난 일정 자동 완료 및 보관함 관리')}
                aria-label={mask('지난 일정 자동 완료 및 보관함 관리')}
              >
                <CalendarCheck className="w-4 h-4 text-highlight" />
              </button>
              <button
                type="button"
                id="btn-schedule-new-event"
                onClick={() => handleOpenNewEventDrawer(selectedDay || todayStr)}
                className="w-9 h-9 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer flex items-center justify-center"
                title="선택한 날짜에 새 일정 등록"
                aria-label="선택한 날짜에 새 일정 등록"
              >
                <Plus className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-elevated border border-line text-[12px] font-bold text-ink-secondary">
              열람 전용
            </span>
          )
        }
      />

      {!canEdit && (
        <div
          role="status"
          id="schedule-readonly-notice"
          className="px-4 py-2.5 rounded-[6px] bg-elevated border border-line text-[13px] font-medium text-ink-secondary flex items-center gap-2"
        >
          <Eye className="w-4 h-4 text-ink-muted shrink-0" />
          <span>팀 멤버 열람 전용 화면입니다. 일정이나 배정 수정은 팀 리더에게 문의하세요.</span>
        </div>
      )}

      {/* Top Feedback Toast Banner */}
      <AnimatePresence>
        {reorderNotice && !isDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="px-5 py-3.5 rounded-[6px] bg-highlight-soft border border-highlight-border text-ink dark:bg-highlight-soft dark:border-accent dark:text-ink text-[15px] font-bold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-highlight shrink-0 stroke-[2.5]" />
              <span>{reorderNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setReorderNotice(null)}
              className="text-ink-muted hover:text-ink dark:text-ink-secondary dark:hover:text-ink cursor-pointer"
              title="알림 닫기"
              aria-label="알림 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-WIDTH EDITORIAL CALENDAR CONTROLS BAR */}
      <div className="bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] p-6 space-y-6 shadow-xs dark:shadow-none">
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
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <h2 className="text-[22px] sm:text-[24px] font-extrabold text-ink tracking-tight tabular-nums min-w-[140px] text-center">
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
              className="w-9 h-9 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent transition cursor-pointer flex items-center justify-center"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {isValidDateStr(projectStartDate) && (
              <button
                type="button"
                id="btn-goto-project-start"
                onClick={() =>
                  interceptNavigation('사역 시작일 보기', () => {
                    handleSelectDateAndSync(projectStartDate);
                  })
                }
                className="ml-1 px-3 py-1.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[13.5px] font-bold transition cursor-pointer whitespace-nowrap"
              >
                사역 시작일 ({projectStartDate.slice(5)})
              </button>
            )}

            <button
              type="button"
              id="btn-goto-today"
              onClick={() =>
                interceptNavigation('오늘 일정 보기', () => {
                  handleSelectDateAndSync(todayStr);
                })
              }
              className={`px-3 py-1.5 rounded-[4px] text-[13.5px] font-bold transition cursor-pointer whitespace-nowrap ${
                isValidDateStr(projectStartDate)
                  ? 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink'
                  : 'ml-1 bg-accent hover:bg-accent-hover text-accent-ink'
              }`}
            >
              오늘 ({todayStr.slice(5)})
            </button>
          </div>

          {/* Crisp Editorial Category Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[13px] font-semibold text-ink-secondary">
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
                      ? 'border-t-[#B91C1C] text-[#B91C1C] dark:border-t-[#FCA5A5] dark:text-[#FCA5A5]'
                      : col.isSaturday
                      ? 'border-t-[#1E3A8A] text-[#1E3A8A] dark:border-t-[#93C5FD] dark:text-[#93C5FD]'
                      : 'border-t-[#CBD5E1] text-ink dark:border-t-line-strong dark:text-ink'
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
                          if (!canEdit) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverDate !== day.dateStr) setDragOverDate(day.dateStr);
                        }}
                        onDragLeave={() => {
                          if (!canEdit) return;
                          if (dragOverDate === day.dateStr) setDragOverDate(null);
                        }}
                        onDrop={(e) => {
                          if (!canEdit) return;
                          handleDropOnDate(day.dateStr, e);
                        }}
                        className={`min-h-[164px] p-3 flex flex-col border-t-2 border-b border-x border-line dark:border-x-transparent dark:border-b-line rounded-b-[4px] transition ${
                          isSunday
                            ? 'border-t-[#B91C1C]/70 dark:border-t-[#FCA5A5]/70'
                            : isSaturday
                            ? 'border-t-[#1E3A8A]/60 dark:border-t-[#93C5FD]/60'
                            : 'border-t-[#CBD5E1] dark:border-t-line-strong'
                        } ${
                          isDragTarget
                            ? 'bg-highlight-soft ring-2 ring-inset ring-highlight dark:ring-accent/40'
                            : isSelected
                            ? 'bg-accent-soft dark:bg-elevated'
                            : day.isCurrentMonth
                            ? 'bg-elevated'
                            : 'bg-[#F1F5F9]/70 dark:bg-canvas/70'
                        }`}
                      >
                        {/* Day Cell Top Bar: Clear 15px Date Number + Icon-Only Add Button */}
                        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-line">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[15px] font-extrabold font-mono tabular-nums ${
                                !day.isCurrentMonth
                                  ? 'text-ink-muted/60'
                                  : isSunday
                                  ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                                  : isSaturday
                                  ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                                  : 'text-ink'
                              }`}
                            >
                              {day.dayOfMonth}
                            </span>
                            {day.isToday && (
                              <span className="px-1.5 py-0.5 rounded-[3px] bg-highlight-soft border border-highlight-border text-highlight dark:border-line-strong text-[12px] font-extrabold leading-none">
                                오늘
                              </span>
                            )}
                          </div>

                          {canEdit && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenNewEventDrawer(day.dateStr);
                              }}
                              className="w-7 h-7 rounded-[4px] bg-white hover:bg-accent text-ink-secondary hover:text-accent-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-accent-hover dark:text-ink-secondary dark:hover:text-accent-ink dark:border-line-strong transition cursor-pointer flex items-center justify-center shrink-0"
                              title={`${day.dateStr} 새 일정 추가`}
                              aria-label={`${day.dateStr} 새 일정 추가`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Day Events Stack (Full readable titles with circular badges) */}
                        <div className="flex-1 space-y-2">
                          {dayEvts.map((evt) => {
                            const isEventActive = activeEventId === evt.id && isDrawerOpen;
                            return (
                              <div
                                key={evt.id}
                                draggable={canEdit}
                                onDragStart={(e) => canEdit && handleEventCardDragStart(e, evt)}
                                onDragEnd={handleEventCardDragEnd}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenEventDrawer(evt);
                                }}
                                className={`group p-2.5 rounded-[4px] border text-left transition cursor-pointer select-none ${
                                  isEventActive
                                    ? 'border-accent ring-1 ring-accent/25 bg-accent-soft dark:border-accent dark:ring-accent/30 dark:bg-highlight-soft'
                                    : 'border-line bg-white hover:border-accent hover:bg-[#F8FAFC] dark:border-line-strong dark:bg-surface dark:hover:border-accent dark:hover:bg-surface-hover'
                                } ${draggingEventId === evt.id ? 'opacity-40' : ''}`}
                              >
                                <div className="flex items-start gap-2">
                                  <EditorialCategoryBadge
                                    category={evt.category}
                                    className="mt-0.5 !min-w-[20px] !h-[20px] !text-[13px]"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1 text-[13px] font-mono tabular-nums text-ink-secondary">
                                      <span>{evt.startTime}</span>
                                      {evt.status === '완료' && (
                                        <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#6EE7B7] shrink-0" />
                                      )}
                                    </div>
                                    <p
                                      className={`mt-0.5 text-[14px] font-bold leading-snug break-keep ${
                                        evt.status === '완료'
                                          ? 'line-through text-ink-muted'
                                          : 'text-ink'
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
              className="fixed inset-0 bg-[#0F172A]/45 dark:bg-black/65"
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
              className="relative z-10 w-full max-w-2xl h-full bg-surface border-l border-line-strong flex flex-col overflow-hidden shadow-2xl"
            >
              {/* Slim Editorial Drawer Header Bar */}
              <div className="shrink-0 px-6 py-4 bg-elevated border-b border-line flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {activeSelectedEvent ? (
                    <EditorialCategoryBadge category={activeSelectedEvent.category} />
                  ) : (
                    <span className="px-2.5 py-0.5 bg-highlight-soft border border-highlight-border text-highlight dark:border-line-strong text-[13px] font-bold rounded-[4px]">
                      신규 일정
                    </span>
                  )}
                  <span className="text-[15px] font-extrabold text-ink font-mono tabular-nums">
                    {activeSelectedEvent?.date || selectedDay}
                  </span>
                  <span className="text-[13px] font-semibold text-ink-secondary truncate">
                    {activeSelectedEvent ? mask(activeSelectedEvent.category) : '새 일정 문서 작성'}
                  </span>
                </div>

                <button
                  type="button"
                  id="btn-close-schedule-drawer"
                  onClick={handleCloseDrawer}
                  className="w-9 h-9 bg-white hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent rounded-[4px] transition cursor-pointer flex items-center justify-center shrink-0"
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
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className="shrink-0 px-6 py-3 bg-highlight-soft border-b border-highlight-border text-ink dark:bg-highlight-soft dark:border-accent dark:text-ink text-[14px] font-bold flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 text-highlight shrink-0" />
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
                  canEdit={canEdit}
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
      <BaseModal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        size="sm"
        zIndexClass="z-[60]"
        icon={<AlertTriangle className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5]" />}
        title="일정 삭제 확인"
        subtitle="선택한 사역 일정을 영구적으로 삭제합니다"
        footerActions={
          <>
            <ModalIconActionButton
              variant="secondary"
              onClick={() => setEventToDelete(null)}
              icon={<X className="w-4 h-4" />}
              label="취소"
            />
            <ModalIconActionButton
              variant="danger"
              onClick={() => {
                if (eventToDelete) {
                  handleDocumentDelete(eventToDelete.id);
                  setEventToDelete(null);
                }
              }}
              icon={<Trash2 className="w-4 h-4" />}
              label="삭제하기"
            />
          </>
        }
      >
        <p className="text-sm text-ink-secondary leading-relaxed">
          정말로 <strong className="text-ink">'{eventToDelete?.title}'</strong> 일정을 삭제하시겠습니까?
        </p>
      </BaseModal>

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
