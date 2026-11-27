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
          className="hidden lg:flex flex-col items-center justify-between py-4 px-1.5 w-11 shrink-0 self-stretch min-h-[600px] bg-white hover:bg-[#F8FAFC] dark:bg-[#261C1A] dark:hover:bg-[#302422] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 hover:border-[#1B4332]/60 dark:hover:border-[#E2C38B]/60 rounded-[6px] transition-all cursor-pointer group select-none relative mr-2"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 bg-[#F8FAFC] border border-[#CBD5E1] text-[#1B4332] dark:bg-[#302422] dark:border-[#F7F4ED]/18 dark:text-[#E2C38B] rounded-[4px] flex items-center justify-center text-[13px] font-bold transition group-hover:bg-[#1B4332] group-hover:text-white dark:group-hover:bg-[#E2C38B] dark:group-hover:text-[#1A1110]">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <PanelLeftOpen className="w-4 h-4 text-[#64748B] group-hover:text-[#0F172A] dark:text-[#948E82] dark:group-hover:text-[#F7F4ED] transition" />
          </div>

          <div className="[writing-mode:vertical-rl] flex items-center gap-2 text-[13px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] tracking-wider my-auto py-3">
            <span className="font-mono text-[13px] text-[#1B4332] dark:text-[#E2C38B] tabular-nums">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>
          </div>

          <ChevronRight className="w-4 h-4 text-[#475569] group-hover:text-[#1B4332] dark:text-[#C7C1B5] dark:group-hover:text-[#E2C38B] group-hover:translate-x-0.5 transition" />
        </button>

        {/* Mobile Collapsed Banner */}
        <button
          type="button"
          onClick={() => onToggleMonthCollapse(false)}
          title="월간 캘린더 펼치기"
          aria-label="월간 캘린더 펼치기"
          className="lg:hidden w-full flex items-center justify-between p-4 bg-white hover:bg-[#F8FAFC] dark:bg-[#261C1A] dark:hover:bg-[#302422] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED] transition cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B]" />
            <span>{currentYear}년 {currentMonth + 1}월 캘린더</span>
          </div>
          <PanelLeftOpen className="w-4 h-4 text-[#475569] dark:text-[#C7C1B5]" />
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
      className="w-full lg:min-w-[230px] bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden transition-[width] duration-75 relative select-none shadow-xs dark:shadow-none"
    >
      <div className="p-6">
        {/* Month Navigation & Controls (Icon-only buttons per RULE[AGENTS_md]) */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevMonth}
              className="w-8 h-8 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/18 rounded-[4px] transition cursor-pointer flex items-center justify-center"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-[20px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] px-2 font-mono tabular-nums tracking-tight">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={onNextMonth}
              className="w-7 h-7 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/18 rounded-[4px] transition cursor-pointer flex items-center justify-center"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="w-7 h-7 ml-0.5 text-[#64748B] hover:text-[#1B4332] hover:bg-[#ECFDF5] dark:text-[#948E82] dark:hover:text-[#E2C38B] dark:hover:bg-[#302422] border border-transparent hover:border-[#1B4332]/40 dark:hover:border-[#E2C38B]/40 rounded-[4px] transition cursor-pointer flex items-center justify-center"
              title="오늘 날짜로 이동"
              aria-label="오늘 날짜로 이동"
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleMonthCollapse(true)}
            className="w-7 h-7 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#948E82] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/18 rounded-[4px] transition cursor-pointer flex items-center justify-center"
            title="월간 캘린더 접기"
            aria-label="월간 캘린더 접기"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Day Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-bold text-[#64748B] dark:text-[#948E82] mb-2">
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
                    ? 'bg-[#F1F5F9] border-[#1B4332]/40 dark:bg-[#302422] dark:border-[#E2C38B]/50'
                    : 'border-transparent hover:bg-[#F8FAFC] dark:hover:bg-[#302422]/50'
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
                          ? 'bg-[#1B4332] text-white font-extrabold border border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#F7F4ED] scale-105 z-10'
                          : isDaySelected
                          ? 'bg-[#1B4332] text-white font-extrabold border border-[#1B4332] dark:bg-[#E2C38B] dark:text-[#1A1110] dark:border-[#E2C38B]'
                          : day.isToday
                          ? 'bg-[#FFFBEB] text-[#B45309] font-extrabold border border-[#F59E0B] dark:bg-[#2B2519] dark:text-[#E2C38B] dark:border-[#E2C38B]'
                          : day.isCurrentMonth
                          ? 'text-[#0F172A] dark:text-[#F7F4ED] font-semibold hover:bg-[#E2E8F0]/70 dark:hover:bg-[#3B2D2A]'
                          : 'text-[#94A3B8] dark:text-[#948E82]/50 hover:bg-[#F1F5F9] hover:text-[#475569] dark:hover:bg-[#302422] dark:hover:text-[#C7C1B5]'
                      }`}
                    >
                      <span className="leading-none">{day.dayOfMonth}</span>

                      {/* Crisp Event Indicator dot */}
                      {hasEvents && (
                        <span
                          className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                            isDaySelected
                              ? 'bg-white dark:bg-[#1A1110]'
                              : day.isToday
                              ? 'bg-[#B45309] dark:bg-[#E2C38B]'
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
