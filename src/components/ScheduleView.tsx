import { useState, useMemo, useEffect, useRef, useCallback, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent, DragEvent as ReactDragEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  CalendarCheck,
  CalendarDays,
  AlertTriangle,
  X,
  Trash2,
} from 'lucide-react';
import { ScheduleEvent, Venue, Vendor, Attendee, Accommodation, Task } from '../types';
import { ViewHeader } from './ViewHeader';
import { EventDocumentEditor } from './EventDocumentEditor';
import { WeekInfo, formatDateStr } from './schedule/types';
import { ScheduleMonthTier } from './schedule/ScheduleMonthTier';
import { ScheduleWeekTier } from './schedule/ScheduleWeekTier';
import { TierSplitter } from './schedule/TierSplitter';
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

  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(1);
  const [selectedDay, setSelectedDay] = useState<string>('2026-09-07');
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const prevSelectedDayRef = useRef(selectedDay);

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

  const interceptNavigation = (name: string, action: () => void) => {
    if (isEditorDirty) {
      setPendingScheduleNav({ name, action });
    } else {
      action();
    }
  };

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

  // Triggers for Right Editor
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

  // Balanced Resizable Tier Layout (24% Month / 34% Week / 42% Document Editor)
  const DEFAULT_WIDTHS: [number, number, number] = [24, 34, 42];
  const MIN_WIDTH = 18;
  const MAX_SINGLE_TIER = 100 - MIN_WIDTH * 2;

  const [tierWidths, setTierWidths] = useState<[number, number, number]>(() => {
    try {
      const saved = localStorage.getItem('schedule_tier_widths');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 3 && parsed.every((n) => typeof n === 'number')) {
          // Automatically upgrade legacy cramped equal thirds to balanced editorial ratio
          if (Math.abs(parsed[0] - 33.33) < 0.2 && Math.abs(parsed[1] - 33.33) < 0.2) {
            return DEFAULT_WIDTHS;
          }
          return parsed as [number, number, number];
        }
      }
    } catch {}
    return DEFAULT_WIDTHS;
  });

  const [isMonthCollapsed, setIsMonthCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('schedule_month_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleMonthCollapse = (forceState?: boolean) => {
    setIsMonthCollapsed((prev) => {
      const nextVal = typeof forceState === 'boolean' ? forceState : !prev;
      try {
        localStorage.setItem('schedule_month_collapsed', String(nextVal));
      } catch {}
      return nextVal;
    });
  };

  const twoTierWidths = useMemo((): [number, number] => {
    const sum = tierWidths[1] + tierWidths[2];
    if (sum <= 0) return [45, 55];
    const w1 = Math.round((tierWidths[1] / sum) * 1000) / 10;
    return [w1, Math.round((100 - w1) * 10) / 10];
  }, [tierWidths]);

  const applyPreset = (widths: [number, number, number]) => {
    setTierWidths(widths);
    try {
      localStorage.setItem('schedule_tier_widths', JSON.stringify(widths));
    } catch {}
  };

  const adjustTierWidth = (tierIndex: number, delta: number) => {
    if (isMonthCollapsed) {
      if (tierIndex === 0) {
        toggleMonthCollapse(false);
        return;
      }
      const available = 100 - tierWidths[0];
      const currentShare1 = (tierWidths[1] / available) * 100;
      let targetShare1 = tierIndex === 1 ? currentShare1 + delta : currentShare1 - delta;
      targetShare1 = Math.max(20, Math.min(80, targetShare1));
      const newW1 = Math.round(((targetShare1 / 100) * available) * 10) / 10;
      const newW2 = Math.round((available - newW1) * 10) / 10;
      applyPreset([tierWidths[0], newW1, newW2]);
      return;
    }

    const current = [...tierWidths] as [number, number, number];
    const targetNew = current[tierIndex] + delta;
    if (targetNew < MIN_WIDTH || targetNew > MAX_SINGLE_TIER) return;

    const otherIndices = [0, 1, 2].filter((i) => i !== tierIndex);
    const halfDelta = delta / 2;
    let newOther0 = current[otherIndices[0]] - halfDelta;
    let newOther1 = current[otherIndices[1]] - halfDelta;

    if (newOther0 < MIN_WIDTH) {
      const deficit = MIN_WIDTH - newOther0;
      newOther0 = MIN_WIDTH;
      newOther1 -= deficit;
    } else if (newOther1 < MIN_WIDTH) {
      const deficit = MIN_WIDTH - newOther1;
      newOther1 = MIN_WIDTH;
      newOther0 -= deficit;
    }

    const res: [number, number, number] = [0, 0, 0];
    res[tierIndex] = Math.round(targetNew * 10) / 10;
    res[otherIndices[0]] = Math.round(newOther0 * 10) / 10;
    res[otherIndices[1]] = Math.round((100 - res[tierIndex] - res[otherIndices[0]]) * 10) / 10;
    applyPreset(res);
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const handleStartDrag = (
    eOrIndex: ReactMouseEvent | ReactTouchEvent | number,
    indexOrE?: number | ReactMouseEvent | ReactTouchEvent
  ) => {
    let startEvent: ReactMouseEvent | ReactTouchEvent | undefined;
    let splitIndex = 0;

    if (typeof eOrIndex === 'number') {
      splitIndex = eOrIndex;
      startEvent = indexOrE as ReactMouseEvent | ReactTouchEvent;
    } else {
      startEvent = eOrIndex;
      splitIndex = typeof indexOrE === 'number' ? indexOrE : 0;
    }

    if (startEvent && typeof startEvent.preventDefault === 'function') {
      startEvent.preventDefault();
    }
    const container = containerRef.current;
    if (!container || !startEvent) return;

    const startX =
      'touches' in startEvent && startEvent.touches.length > 0
        ? startEvent.touches[0].clientX
        : 'clientX' in startEvent
        ? startEvent.clientX
        : 0;
    const startWidths = [...tierWidths];

    const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
      const currentX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const containerRect = container.getBoundingClientRect();
      const deltaPercent = ((currentX - startX) / containerRect.width) * 100;

      if (isMonthCollapsed) {
        const available = 100 - startWidths[0];
        let newW1 = startWidths[1] + deltaPercent;
        let newW2 = startWidths[2] - deltaPercent;
        if (newW1 < 15) {
          newW1 = 15;
          newW2 = available - 15;
        } else if (newW2 < 15) {
          newW2 = 15;
          newW1 = available - 15;
        }
        applyPreset([startWidths[0], newW1, newW2]);
        return;
      }

      if (splitIndex === 0) {
        let newW0 = startWidths[0] + deltaPercent;
        let newW1 = startWidths[1] - deltaPercent;
        if (newW0 < MIN_WIDTH) {
          newW0 = MIN_WIDTH;
          newW1 = startWidths[0] + startWidths[1] - MIN_WIDTH;
        } else if (newW1 < MIN_WIDTH) {
          newW1 = MIN_WIDTH;
          newW0 = startWidths[0] + startWidths[1] - MIN_WIDTH;
        }
        applyPreset([newW0, newW1, startWidths[2]]);
      } else {
        let newW1 = startWidths[1] + deltaPercent;
        let newW2 = startWidths[2] - deltaPercent;
        if (newW1 < MIN_WIDTH) {
          newW1 = MIN_WIDTH;
          newW2 = startWidths[1] + startWidths[2] - MIN_WIDTH;
        } else if (newW2 < MIN_WIDTH) {
          newW2 = MIN_WIDTH;
          newW1 = startWidths[1] + startWidths[2] - MIN_WIDTH;
        }
        applyPreset([startWidths[0], newW1, newW2]);
      }
    };

    const handleEnd = () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove);
    document.addEventListener('touchend', handleEnd);
  };

  // Calendar Weeks calculation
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

  useEffect(() => {
    if (!selectedDay) return;
    const foundWeekIdx = calendarWeeks.findIndex((w) => w.days.some((d) => d.dateStr === selectedDay));
    if (foundWeekIdx !== -1 && foundWeekIdx !== selectedWeekIndex) {
      setSelectedWeekIndex(foundWeekIdx);
    }
  }, [calendarWeeks, selectedDay, selectedWeekIndex]);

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
        const timeDiff = (a.startTime || '').localeCompare(b.startTime || '');
        if (timeDiff !== 0) return timeDiff;
        return (a.order ?? 9999) - (b.order ?? 9999);
      });
    });
    return map;
  }, [visibleEvents]);

  const dayEvents = useMemo(() => {
    if (!selectedDay) return [];
    const list = eventsByDate.get(selectedDay) || [];
    return [...list].sort((a, b) => {
      const orderA = typeof a.order === 'number' ? a.order : 9999;
      const orderB = typeof b.order === 'number' ? b.order : 9999;
      if (orderA !== orderB) return orderA - orderB;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [selectedDay, eventsByDate]);

  useEffect(() => {
    if (selectedDay !== prevSelectedDayRef.current) {
      prevSelectedDayRef.current = selectedDay;
      const dayList = eventsByDate.get(selectedDay) || [];
      if (dayList.length > 0) {
        if (!activeEventId || !dayList.some((e) => e.id === activeEventId)) {
          setActiveEventId(dayList[0].id);
        }
      } else {
        setActiveEventId(null);
      }
    }
  }, [selectedDay, eventsByDate, activeEventId]);

  const activeSelectedEvent = useMemo(() => {
    if (!activeEventId) return null;
    return (dayEvents || []).find((e) => e?.id === activeEventId) || null;
  }, [activeEventId, dayEvents]);

  const showReorderNotice = (msg: string) => {
    setReorderNotice(msg);
    setTimeout(() => {
      setReorderNotice(null);
    }, 3200);
  };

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
    const remaining = (dayEvents || []).filter((e) => e?.id !== id);
    if (remaining.length > 0) {
      setActiveEventId(remaining[0].id);
    } else {
      setActiveEventId(null);
    }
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

  // Active week
  const activeWeek = calendarWeeks[selectedWeekIndex] || calendarWeeks[0];

  return (
    <div className="space-y-8">
      {/* Crisp Editorial Unified Header */}
      <ViewHeader
        id="schedule-view-header"
        icon={CalendarDays}
        title={mask('사역 일정 & 묵상')}
        badge={`${currentYear}년 ${currentMonth + 1}월 · ${activeWeek ? `${activeWeek.weekNumber}주차` : ''}`}
        stats={
          pastUncompletedEvents.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#555555]">
              <span>미완료 지난일정 <strong className="text-[#E53E3E] font-extrabold">{pastUncompletedEvents.length}</strong>건</span>
            </span>
          ) : (
            <span className="text-[#555555] font-semibold">총 <strong className="text-[#111111] font-extrabold">{visibleEvents.length}</strong>개 일정</span>
          )
        }
        actions={
          <button
            type="button"
            id="btn-schedule-manage-past"
            onClick={() => setIsManagePastModalOpen(true)}
            className="w-9 h-9 bg-[#FFFFFF] hover:bg-[#FFE600] text-[#111111] border border-[#111111] transition cursor-pointer flex items-center justify-center"
            title={mask('지난 일정 자동 완료 및 보관함 관리')}
            aria-label={mask('지난 일정 자동 완료 및 보관함 관리')}
          >
            <CalendarCheck className="w-4 h-4" />
          </button>
        }
      />

      {/* 3-Tier Resizable Layout: Tier 1 (Month) <-> Tier 2 (Week) <-> Tier 3 (Document Editor) */}
      <div ref={containerRef} className="flex flex-col lg:flex-row items-stretch relative w-full gap-4 lg:gap-0">
        {/* Tier 1: Month View */}
        <ScheduleMonthTier
          currentYear={currentYear}
          currentMonth={currentMonth}
          calendarWeeks={calendarWeeks}
          selectedWeekIndex={selectedWeekIndex}
          selectedDay={selectedDay}
          isMonthCollapsed={isMonthCollapsed}
          tierWidth={tierWidths[0]}
          eventsByDate={eventsByDate}
          draggingEventId={draggingEventId}
          dragOverDate={dragOverDate}
          onToggleMonthCollapse={toggleMonthCollapse}
          onPrevMonth={() => {
            interceptNavigation('이전 달로 이동', () => {
              if (currentMonth === 0) {
                setCurrentYear((y) => y - 1);
                setCurrentMonth(11);
              } else {
                setCurrentMonth((m) => m - 1);
              }
            });
          }}
          onNextMonth={() => {
            interceptNavigation('다음 달로 이동', () => {
              if (currentMonth === 11) {
                setCurrentYear((y) => y + 1);
                setCurrentMonth(0);
              } else {
                setCurrentMonth((m) => m + 1);
              }
            });
          }}
          onGoToToday={() => interceptNavigation('오늘 일정 보기', () => handleSelectDateAndSync(todayStr))}
          onSelectWeek={(idx) => {
            interceptNavigation(`${idx + 1}주차 선택`, () => {
              setSelectedWeekIndex(idx);
              const w = calendarWeeks[idx];
              if (w && w.days[0]) handleSelectDateAndSync(w.days[0].dateStr);
            });
          }}
          onSelectDay={(dateStr, weekIdx) => {
            interceptNavigation(`'${dateStr}' 날짜 선택`, () => {
              setSelectedWeekIndex(weekIdx);
              handleSelectDateAndSync(dateStr);
            });
          }}
          onDropOnDate={handleDropOnDate}
          setDragOverDate={setDragOverDate}
        />

        {/* Splitter 0 (between Tier 1 and Tier 2) */}
        {!isMonthCollapsed && (
          <TierSplitter
            index={0}
            onDragStart={handleStartDrag}
            onAdjustWidth={adjustTierWidth}
            leftTierName="월간 뷰"
            rightTierName="주간 뷰"
          />
        )}

        {/* Tier 2: Week & Day View */}
        <ScheduleWeekTier
          activeWeek={activeWeek}
          eventsByDate={eventsByDate}
          selectedDay={selectedDay}
          activeEventId={activeEventId}
          draggingEventId={draggingEventId}
          dragOverDate={dragOverDate}
          isMonthCollapsed={isMonthCollapsed}
          tierWidth={isMonthCollapsed ? twoTierWidths[0] : tierWidths[1]}
          onSelectDay={(dateStr) => interceptNavigation(`'${dateStr}' 선택`, () => handleSelectDateAndSync(dateStr))}
          onSelectDateAndSync={(dateStr) => interceptNavigation(`'${dateStr}' 선택`, () => handleSelectDateAndSync(dateStr))}
          onAddEvent={(dateStr) => interceptNavigation('신규 일정 등록', () => {
            setActiveEventId(null);
            if (onAddEvent) onAddEvent(dateStr);
          })}
          onEventCardDragStart={handleEventCardDragStart}
          onEventCardDragEnd={handleEventCardDragEnd}
          onDropOnDate={handleDropOnDate}
          setDragOverDate={setDragOverDate}
          setActiveEventId={(id) => {
            const targetEvt = safeEvents.find((e) => e?.id === id);
            interceptNavigation(targetEvt ? `'${targetEvt.title}' 일정` : '일정 선택', () => setActiveEventId(id));
          }}
          setPreviewTrigger={setPreviewTrigger}
          setEditFocusTrigger={setEditFocusTrigger}
          setEventToDelete={setEventToDelete}
          showReorderNotice={showReorderNotice}
        />

        {/* Splitter 1 (between Tier 2 and Tier 3) */}
        <TierSplitter
          index={1}
          onDragStart={handleStartDrag}
          onAdjustWidth={adjustTierWidth}
          leftTierName="주간 뷰"
          rightTierName="일정 편집기"
        />

        {/* Tier 3: Event Document Editor */}
        <div
          style={{
            width: isMonthCollapsed ? `calc(${twoTierWidths[1]}% - 28px)` : `calc(${tierWidths[2]}% - 12px)`,
            flex: isMonthCollapsed ? `0 0 calc(${twoTierWidths[1]}% - 28px)` : `0 0 calc(${tierWidths[2]}% - 12px)`,
          }}
          className="w-full lg:min-w-[260px] bg-[#FFFFFF] border-t-2 border-t-[#111111] border-x border-b border-[#E2E8F0] overflow-hidden transition-all duration-150 flex flex-col min-h-[560px] lg:min-h-[680px]"
        >
          {/* Toast Notification */}
          <AnimatePresence>
            {reorderNotice && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-5 py-3 bg-[#FFE600] border-b border-[#111111] text-[#111111] text-[14px] font-bold flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-[#111111] shrink-0" />
                <span>{reorderNotice}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 overflow-hidden flex flex-col">
            <EventDocumentEditor
              selectedEvent={activeSelectedEvent}
              selectedDate={selectedDay}
              onSaveEvent={handleDocumentSave}
              onDeleteEvent={handleDocumentDelete}
              onSelectNewEvent={() => interceptNavigation('신규 일정 등록', () => setActiveEventId(null))}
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
        </div>
      </div>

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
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
