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
          className="hidden lg:flex flex-col items-center justify-between py-4 px-1.5 w-10 shrink-0 self-stretch min-h-[580px] bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl shadow-xs transition-all cursor-pointer group select-none relative mr-2"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold transition group-hover:bg-indigo-50 group-hover:text-indigo-600">
              <CalendarIcon className="w-3.5 h-3.5" />
            </div>
            <PanelLeftOpen className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition" />
          </div>

          <div className="[writing-mode:vertical-rl] flex items-center gap-2 text-xs font-semibold text-slate-600 group-hover:text-slate-900 tracking-wider my-auto py-3">
            <span className="font-mono text-[11px] text-slate-500">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>
          </div>

          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition" />
        </button>

        {/* Mobile Collapsed Banner */}
        <button
          type="button"
          onClick={() => onToggleMonthCollapse(false)}
          title="월간 캘린더 펼치기"
          aria-label="월간 캘린더 펼치기"
          className="lg:hidden w-full flex items-center justify-between p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs text-xs font-semibold text-slate-700 transition cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-slate-500" />
            <span>{currentYear}년 {currentMonth + 1}월 캘린더</span>
          </div>
          <PanelLeftOpen className="w-4 h-4 text-slate-500" />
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
      className="w-full lg:min-w-[210px] bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden transition-[width] duration-75 relative select-none"
    >
      <div className="p-3">
        {/* Minimalist Month Navigation & Controls (Icon-only buttons per conventions) */}
        <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevMonth}
              className="p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <span className="text-xs font-bold text-slate-800 px-1 font-mono tracking-tight">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={onNextMonth}
              className="p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="p-1 ml-0.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/80 transition cursor-pointer"
              title="오늘 날짜로 이동"
              aria-label="오늘 날짜로 이동"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleMonthCollapse(true)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            title="월간 캘린더 접기"
            aria-label="월간 캘린더 접기"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 7-Day Header: Clean typography without aggressive weekend colors */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400 mb-1">
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span>토</span>
          <span>일</span>
        </div>

        {/* Clean Week Rows: Zero border clutter, pure typography spacing */}
        <div className="space-y-0.5">
          {calendarWeeks.map((week, idx) => {
            const isSelectedWeek = selectedWeekIndex === idx;

            return (
              <div
                key={`week-${week.weekNumber}-${week.startDate}`}
                id={`week-row-${idx}`}
                onClick={() => onSelectWeek(idx)}
                className={`grid grid-cols-7 gap-1 py-0.5 px-0.5 rounded-lg transition-colors cursor-pointer ${
                  isSelectedWeek ? 'bg-slate-50/90' : 'hover:bg-slate-50/50'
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
                      className={`relative w-7 h-7 mx-auto rounded-md flex flex-col items-center justify-center text-[11px] font-mono transition cursor-pointer ${
                        dragOverDate === day.dateStr
                          ? 'bg-indigo-100 text-indigo-900 font-bold ring-2 ring-indigo-500 scale-105 z-10'
                          : isDaySelected
                          ? 'bg-slate-900 text-white font-semibold shadow-xs'
                          : day.isToday
                          ? 'text-indigo-600 font-bold ring-1.5 ring-indigo-500/80 bg-indigo-50/60'
                          : day.isCurrentMonth
                          ? 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                          : 'text-slate-300 hover:bg-slate-100 hover:text-slate-400'
                      }`}
                    >
                      <span className="leading-none">{day.dayOfMonth}</span>

                      {/* Minimal Event Indicator: subtle dot */}
                      {hasEvents && (
                        <span
                          className={`absolute bottom-0.5 w-1 h-1 rounded-full ${
                            isDaySelected ? 'bg-white/80' : 'bg-slate-400'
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
