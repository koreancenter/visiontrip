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
          className="hidden lg:flex flex-col items-center justify-between py-4 px-1.5 w-11 shrink-0 self-stretch min-h-[600px] bg-[#F8F9FA] hover:bg-[#FFE600]/40 border-t-2 border-t-[#111111] border-x border-b border-[#E2E8F0] hover:border-[#111111] transition-all cursor-pointer group select-none relative mr-2"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 bg-[#FFFFFF] border border-[#111111] text-[#111111] flex items-center justify-center text-[13px] font-bold transition group-hover:bg-[#FFE600]">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <PanelLeftOpen className="w-4 h-4 text-[#555555] group-hover:text-[#111111] transition" />
          </div>

          <div className="[writing-mode:vertical-rl] flex items-center gap-2 text-[13px] font-extrabold text-[#111111] tracking-wider my-auto py-3">
            <span className="font-mono text-[13px] text-[#111111] tabular-nums">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>
          </div>

          <ChevronRight className="w-4 h-4 text-[#111111] group-hover:translate-x-0.5 transition" />
        </button>

        {/* Mobile Collapsed Banner */}
        <button
          type="button"
          onClick={() => onToggleMonthCollapse(false)}
          title="월간 캘린더 펼치기"
          aria-label="월간 캘린더 펼치기"
          className="lg:hidden w-full flex items-center justify-between p-4 bg-[#F8F9FA] hover:bg-[#FFE600]/30 border-t-2 border-t-[#111111] border-x border-b border-[#E2E8F0] text-[15px] font-bold text-[#111111] transition cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#111111]" />
            <span>{currentYear}년 {currentMonth + 1}월 캘린더</span>
          </div>
          <PanelLeftOpen className="w-4 h-4 text-[#111111]" />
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
      className="w-full lg:min-w-[230px] bg-[#FFFFFF] border-t-2 border-t-[#111111] border-x border-b border-[#E2E8F0] overflow-hidden transition-[width] duration-75 relative select-none"
    >
      <div className="p-6">
        {/* Month Navigation & Controls (Icon-only buttons per RULE[AGENTS_md]) */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevMonth}
              className="w-8 h-8 text-[#111111] hover:bg-[#FFE600] border border-transparent hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-[20px] font-extrabold text-[#111111] px-2 font-mono tabular-nums tracking-tight">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={onNextMonth}
              className="w-7 h-7 text-[#111111] hover:bg-[#FFE600] border border-transparent hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="w-7 h-7 ml-0.5 text-[#555555] hover:text-[#111111] hover:bg-[#FFE600] border border-transparent hover:border-[#111111] transition cursor-pointer flex items-center justify-center"
              title="오늘 날짜로 이동"
              aria-label="오늘 날짜로 이동"
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleMonthCollapse(true)}
            className="w-7 h-7 text-[#555555] hover:text-[#111111] hover:bg-[#F8F9FA] border border-transparent hover:border-[#E2E8F0] transition cursor-pointer flex items-center justify-center"
            title="월간 캘린더 접기"
            aria-label="월간 캘린더 접기"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Day Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-bold text-[#555555] mb-2">
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span className="text-[#3182CE]">토</span>
          <span className="text-[#E53E3E]">일</span>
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
                className={`grid grid-cols-7 gap-1 py-1 px-0.5 transition-colors cursor-pointer border ${
                  isSelectedWeek
                    ? 'bg-[#F8F9FA] border-[#111111]'
                    : 'border-transparent hover:bg-[#F8F9FA]'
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
                      className={`relative w-9 h-9 mx-auto flex flex-col items-center justify-center text-[13px] font-mono tabular-nums transition cursor-pointer ${
                        dragOverDate === day.dateStr
                          ? 'bg-[#FFE600] text-[#111111] font-extrabold border-2 border-[#111111] scale-105 z-10'
                          : isDaySelected
                          ? 'bg-[#5BC2E7] text-[#111111] font-extrabold border border-[#111111]'
                          : day.isToday
                          ? 'bg-[#FFE600] text-[#111111] font-extrabold border border-[#111111]'
                          : day.isCurrentMonth
                          ? 'text-[#111111] font-semibold hover:bg-[#E2E8F0]/60'
                          : 'text-[#94A3B8] hover:bg-[#F8F9FA] hover:text-[#555555]'
                      }`}
                    >
                      <span className="leading-none">{day.dayOfMonth}</span>

                      {/* Crisp Event Indicator dot */}
                      {hasEvents && (
                        <span
                          className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                            isDaySelected || day.isToday ? 'bg-[#111111]' : 'bg-[#3182CE]'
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
