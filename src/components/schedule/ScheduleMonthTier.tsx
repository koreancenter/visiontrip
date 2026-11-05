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
          className="hidden lg:flex flex-col items-center justify-between py-4 px-1.5 w-10 shrink-0 self-stretch min-h-[580px] bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] hover:border-[#2E333F] rounded-xl shadow-xs transition-all cursor-pointer group select-none relative mr-2"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#1C1E24] text-[#ECEEF2] flex items-center justify-center text-xs font-bold transition group-hover:bg-[#252831]">
              <CalendarIcon className="w-3.5 h-3.5" />
            </div>
            <PanelLeftOpen className="w-3.5 h-3.5 text-[#9BA1AE] group-hover:text-[#ECEEF2] transition" />
          </div>

          <div className="[writing-mode:vertical-rl] flex items-center gap-2 text-xs font-semibold text-[#9BA1AE] group-hover:text-[#ECEEF2] tracking-wider my-auto py-3">
            <span className="font-mono text-[11px] text-[#9BA1AE]">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>
          </div>

          <ChevronRight className="w-4 h-4 text-[#9BA1AE] group-hover:text-[#ECEEF2] group-hover:translate-x-0.5 transition" />
        </button>

        {/* Mobile Collapsed Banner */}
        <button
          type="button"
          onClick={() => onToggleMonthCollapse(false)}
          title="월간 캘린더 펼치기"
          aria-label="월간 캘린더 펼치기"
          className="lg:hidden w-full flex items-center justify-between p-3 bg-[#16181D] hover:bg-[#1C1E24] border border-[#23262F] rounded-xl shadow-xs text-xs font-semibold text-[#ECEEF2] transition cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#9BA1AE]" />
            <span>{currentYear}년 {currentMonth + 1}월 캘린더</span>
          </div>
          <PanelLeftOpen className="w-4 h-4 text-[#9BA1AE]" />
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
      className="w-full lg:min-w-[210px] bg-[#16181D] rounded-xl border border-[#23262F] shadow-xs overflow-hidden transition-[width] duration-75 relative select-none"
    >
      <div className="p-3">
        {/* Minimalist Month Navigation & Controls (Icon-only buttons per conventions) */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#23262F]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevMonth}
              className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-transparent hover:border-[#23262F] transition cursor-pointer"
              title="이전 달"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <span className="text-xs font-semibold text-[#ECEEF2] px-1 font-mono tracking-tight">
              {currentYear}.{String(currentMonth + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={onNextMonth}
              className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-transparent hover:border-[#23262F] transition cursor-pointer"
              title="다음 달"
              aria-label="다음 달"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="p-1 ml-0.5 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-transparent hover:border-[#23262F] transition cursor-pointer"
              title="오늘 날짜로 이동"
              aria-label="오늘 날짜로 이동"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleMonthCollapse(true)}
            className="p-1 rounded-md text-[#9BA1AE] hover:text-[#ECEEF2] hover:bg-white/[0.04] border border-transparent hover:border-[#23262F] transition cursor-pointer"
            title="월간 캘린더 접기"
            aria-label="월간 캘린더 접기"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 7-Day Header: Clean typography in muted tone */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-[#616773] mb-1">
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span>토</span>
          <span>일</span>
        </div>

        {/* Clean Week Rows */}
        <div className="space-y-0.5">
          {calendarWeeks.map((week, idx) => {
            const isSelectedWeek = selectedWeekIndex === idx;

            return (
              <div
                key={`week-${week.weekNumber}-${week.startDate}`}
                id={`week-row-${idx}`}
                onClick={() => onSelectWeek(idx)}
                className={`grid grid-cols-7 gap-1 py-0.5 px-0.5 rounded-lg transition-colors cursor-pointer ${
                  isSelectedWeek ? 'bg-[#1C1E24]' : 'hover:bg-[#1C1E24]/60'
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
                          ? 'bg-[#222631] text-[#ECEEF2] font-semibold ring-2 ring-[#ECEEF2] scale-105 z-10'
                          : isDaySelected
                          ? 'bg-[#2D3342] text-[#ECEEF2] font-semibold border border-[#444C5F] shadow-xs'
                          : day.isToday
                          ? 'text-[#ECEEF2] font-semibold ring-1 ring-[#5E6678] bg-[#1C1E24]'
                          : day.isCurrentMonth
                          ? 'text-[#ECEEF2] hover:bg-[#222631]'
                          : 'text-[#616773] hover:bg-[#1C1E24] hover:text-[#9BA1AE]'
                      }`}
                    >
                      <span className="leading-none">{day.dayOfMonth}</span>

                      {/* Minimal Event Indicator: subtle dot */}
                      {hasEvents && (
                        <span
                          className={`absolute bottom-0.5 w-1 h-1 rounded-full ${
                            isDaySelected ? 'bg-[#9BA1AE]' : 'bg-[#616773]'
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
