import { DragEvent as ReactDragEvent } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { WeekInfo } from './types';
import { ScheduleEvent } from '../../types';

interface ScheduleMonthTierProps {
  currentYear: number;
  currentMonth: number;
  calendarWeeks: WeekInfo[];
  selectedWeekIndex: number;
  selectedDay: string;
  isMonthCollapsed: boolean;
  tierWidth: number;
  eventsByDate: Map<string, ScheduleEvent[]>;
  draggingEventId: string | null;
  dragOverDate: string | null;
  onToggleMonthCollapse: (forceState?: boolean) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onGoToToday: () => void;
  onSelectWeek: (weekIdx: number) => void;
  onSelectDay: (dateStr: string, weekIdx: number) => void;
  onDropOnDate: (targetDate: string, e: ReactDragEvent) => void;
  setDragOverDate: (dateStr: string | null) => void;
}

export function ScheduleMonthTier({
  currentYear,
  currentMonth,
  calendarWeeks,
  selectedWeekIndex,
  selectedDay,
  isMonthCollapsed,
  tierWidth,
  eventsByDate,
  draggingEventId,
  dragOverDate,
  onToggleMonthCollapse,
  onPrevMonth,
  onNextMonth,
  onGoToToday,
  onSelectWeek,
  onSelectDay,
  onDropOnDate,
  setDragOverDate,
}: ScheduleMonthTierProps) {
  if (isMonthCollapsed) {
    return (
      <>
        {/* Desktop Left Sliding Collapsed Handle Bar */}
        <button
          type="button"
          onClick={() => onToggleMonthCollapse(false)}
          title="월간 캘린더 열기"
          aria-label="월간 캘린더 열기"
          className="hidden lg:flex flex-col items-center justify-between py-4 px-1.5 w-11 shrink-0 self-stretch min-h-[600px] bg-white hover:bg-[#F8FAFC] dark:bg-surface dark:hover:bg-surface-hover border-t-2 border-t-accent border-x border-b border-line hover:border-accent rounded-[6px] transition-all cursor-pointer group select-none relative mr-2"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 bg-[#F8FAFC] border border-line-strong text-accent dark:bg-elevated dark:border-line-strong dark:text-accent rounded-[4px] flex items-center justify-center text-[13px] font-bold transition group-hover:bg-accent group-hover:text-accent-ink">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <PanelLeftOpen className="w-4 h-4 text-ink-muted group-hover:text-ink dark:text-ink-muted dark:group-hover:text-ink transition" />
          </div>

          <div className="[writing-mode:vertical-rl] flex items-center gap-2 text-[13px] font-extrabold text-ink tracking-wider my-auto py-3">
            <span className="font-mono text-[13px] text-accent tabular-nums">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>
          </div>

          <ChevronRight className="w-4 h-4 text-ink-secondary group-hover:text-accent dark:text-ink-secondary dark:group-hover:text-accent group-hover:translate-x-0.5 transition" />
        </button>

        {/* Mobile Collapsed Banner */}
        <button
          type="button"
          onClick={() => onToggleMonthCollapse(false)}
          title="월간 캘린더 펼치기"
          aria-label="월간 캘린더 펼치기"
          className="lg:hidden w-full flex items-center justify-between p-4 bg-white hover:bg-[#F8FAFC] dark:bg-surface dark:hover:bg-surface-hover border-t-2 border-t-accent border-x border-b border-line rounded-[6px] text-[15px] font-bold text-ink transition cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-accent" />
            <span>{currentYear}년 {currentMonth + 1}월 캘린더</span>
          </div>
          <PanelLeftOpen className="w-4 h-4 text-ink-secondary" />
        </button>
      </>
    );
  }

  return (
    <div
      style={{
        width: `calc(${tierWidth}% - 12px)`,
        flex: `0 0 calc(${tierWidth}% - 12px)`,
      }}
      className="w-full lg:min-w-[230px] bg-surface border-t-2 border-t-accent border-x border-b border-line rounded-[6px] overflow-hidden transition-[width] duration-75 relative select-none shadow-xs dark:shadow-none"
    >
      <div className="p-6">
        {/* Month Navigation & Controls (Icon-only buttons per RULE[AGENTS_md]) */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-line">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevMonth}
              className="w-8 h-8 text-ink-secondary hover:text-ink hover:bg-[#F1F5F9] dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover border border-transparent hover:border-line-strong dark:hover:border-line-strong rounded-[4px] transition cursor-pointer flex items-center justify-center"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-[20px] font-extrabold text-ink px-2 font-mono tabular-nums tracking-tight">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={onNextMonth}
              className="w-7 h-7 text-ink-secondary hover:text-ink hover:bg-[#F1F5F9] dark:text-ink-secondary dark:hover:text-ink dark:hover:bg-surface-hover border border-transparent hover:border-line-strong dark:hover:border-line-strong rounded-[4px] transition cursor-pointer flex items-center justify-center"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="w-7 h-7 ml-0.5 text-ink-muted hover:text-accent hover:bg-accent-soft dark:text-ink-muted dark:hover:text-accent dark:hover:bg-surface-hover border border-transparent hover:border-accent rounded-[4px] transition cursor-pointer flex items-center justify-center"
              title="오늘 날짜로 이동"
              aria-label="오늘 날짜로 이동"
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleMonthCollapse(true)}
            className="w-7 h-7 text-ink-muted hover:text-ink hover:bg-[#F1F5F9] dark:text-ink-muted dark:hover:text-ink dark:hover:bg-surface-hover border border-transparent hover:border-line-strong dark:hover:border-line-strong rounded-[4px] transition cursor-pointer flex items-center justify-center"
            title="월간 캘린더 접기"
            aria-label="월간 캘린더 접기"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Day Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-bold text-ink-muted mb-2">
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span className="text-[#1E3A8A] dark:text-[#93C5FD]">토</span>
          <span className="text-[#B91C1C] dark:text-[#FCA5A5]">일</span>
        </div>

        {/* Week Rows */}
        <div className="space-y-1">
          {calendarWeeks.map((week, idx) => {
            const isSelectedWeek = selectedWeekIndex === idx;

            return (
              <div
                key={`week-${week.weekNumber}-${week.startDate}`}
                id={`week-row-${idx}`}
                onClick={() => onSelectWeek(idx)}
                className={`grid grid-cols-7 gap-1 py-1 px-0.5 rounded-[4px] transition-colors cursor-pointer border ${
                  isSelectedWeek
                    ? 'bg-[#F1F5F9] border-accent dark:bg-elevated dark:border-accent'
                    : 'border-transparent hover:bg-surface-hover'
                }`}
              >
                {week.days.map((day) => {
                  const dayEvents = eventsByDate.get(day.dateStr) || [];
                  const hasEvents = dayEvents.length > 0;
                  const isDaySelected = selectedDay === day.dateStr;

                  return (
                    <button
                      key={day.dateStr}
                      id={`day-cell-${day.dateStr}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDay(day.dateStr, idx);
                      }}
                      onDragOver={(e) => {
                        if (!draggingEventId) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverDate !== day.dateStr) {
                          setDragOverDate(day.dateStr);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverDate === day.dateStr) {
                          setDragOverDate(null);
                        }
                      }}
                      onDrop={(e) => onDropOnDate(day.dateStr, e)}
                      title={
                        hasEvents
                          ? `${day.dateStr} (${dayEvents.length}건 일정)`
                          : day.dateStr
                      }
                      aria-label={`${day.dateStr}${day.isToday ? ' (오늘)' : ''}${
                        hasEvents ? ` (${dayEvents.length}건 일정)` : ''
                      }`}
                      className={`relative w-9 h-9 mx-auto flex flex-col items-center justify-center rounded-[4px] text-[13px] font-mono tabular-nums transition cursor-pointer ${
                        dragOverDate === day.dateStr
                          ? 'bg-accent text-accent-ink font-extrabold border border-accent scale-105 z-10'
                          : isDaySelected
                          ? 'bg-accent text-accent-ink font-extrabold border border-accent'
                          : day.isToday
                          ? 'bg-highlight-soft text-highlight font-extrabold border border-highlight-border dark:text-accent dark:border-accent'
                          : day.isCurrentMonth
                          ? 'text-ink font-semibold hover:bg-surface-hover-strong'
                          : 'text-ink-muted/50 hover:bg-[#F1F5F9] hover:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink-secondary'
                      }`}
                    >
                      <span className="leading-none">{day.dayOfMonth}</span>

                      {/* Crisp Event Indicator dot */}
                      {hasEvents && (
                        <span
                          className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                            isDaySelected
                              ? 'bg-accent-ink'
                              : day.isToday
                              ? 'bg-highlight dark:bg-accent'
                              : 'bg-[#1E3A8A] dark:bg-[#93C5FD]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
