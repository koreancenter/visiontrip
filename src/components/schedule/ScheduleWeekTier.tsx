import { useState, DragEvent as ReactDragEvent, MouseEvent as ReactMouseEvent, Dispatch, SetStateAction } from 'react';
import { Plus, GripVertical, Pencil, Minus, ChevronDown, ChevronUp, ChevronsDown, ChevronsUp } from 'lucide-react';
import { ScheduleEvent } from '../../types';
import { WeekInfo, DAY_NAMES_KOR } from './types';

interface ScheduleWeekTierProps {
  activeWeek?: WeekInfo;
  eventsByDate: Map<string, ScheduleEvent[]>;
  selectedDay: string;
  activeEventId: string | null;
  draggingEventId: string | null;
  dragOverDate: string | null;
  isMonthCollapsed: boolean;
  tierWidth: number;
  onSelectDay: (dateStr: string) => void;
  onSelectDateAndSync: (dateStr: string) => void;
  onAddEvent?: (dateStr: string) => void;
  onEventCardDragStart: (e: ReactDragEvent, event: ScheduleEvent) => void;
  onEventCardDragEnd: () => void;
  onDropOnDate: (dateStr: string, e: ReactDragEvent) => void;
  setDragOverDate: (dateStr: string | null) => void;
  setActiveEventId: (id: string | null) => void;
  setPreviewTrigger: Dispatch<SetStateAction<number>>;
  setEditFocusTrigger: Dispatch<SetStateAction<number>>;
  setEventToDelete: (event: ScheduleEvent | null) => void;
  showReorderNotice: (msg: string) => void;
}

export function ScheduleWeekTier({
  activeWeek,
  eventsByDate,
  selectedDay,
  activeEventId,
  draggingEventId,
  dragOverDate,
  isMonthCollapsed,
  tierWidth,
  onSelectDay,
  onSelectDateAndSync,
  onAddEvent,
  onEventCardDragStart,
  onEventCardDragEnd,
  onDropOnDate,
  setDragOverDate,
  setActiveEventId,
  setPreviewTrigger,
  setEditFocusTrigger,
  setEventToDelete,
  showReorderNotice,
}: ScheduleWeekTierProps) {
  // Map of collapsed days: key is dateStr (e.g. '2026-09-07'), value is true if collapsed
  const [collapsedDays, setCollapsedDays] = useState<Record<string, boolean>>({});

  const toggleDayCollapse = (dateStr: string, e?: ReactMouseEvent) => {
    if (e) e.stopPropagation();
    setCollapsedDays((prev) => ({
      ...prev,
      [dateStr]: !prev[dateStr],
    }));
  };

  const collapseAllDays = () => {
    if (!activeWeek) return;
    const newMap: Record<string, boolean> = {};
    activeWeek.days.forEach((d) => {
      newMap[d.dateStr] = true;
    });
    setCollapsedDays(newMap);
  };

  const expandAllDays = () => {
    setCollapsedDays({});
  };

  return (
    <div
      style={{
        width: isMonthCollapsed ? `calc(${tierWidth}% - 28px)` : `calc(${tierWidth}% - 12px)`,
        flex: isMonthCollapsed ? `0 0 calc(${tierWidth}% - 28px)` : `0 0 calc(${tierWidth}% - 12px)`,
      }}
      className="w-full lg:min-w-[210px] bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden transition-[width] duration-75 flex flex-col"
    >
      {/* Tier 2 Header with Week Summary & Accordion Global Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 text-xs bg-slate-50/50 shrink-0 select-none">
        <div className="flex items-center gap-1.5 font-medium">
          <span className="font-semibold text-slate-800 text-[11px]">주간 일정</span>
          {activeWeek && (
            <span className="text-[10px] text-slate-400 font-mono">
              ({activeWeek.days[0]?.dateStr.slice(5).replace('-', '/')} ~ {activeWeek.days[6]?.dateStr.slice(5).replace('-', '/')})
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={expandAllDays}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
            title="모든 요일 펼치기"
            aria-label="모든 요일 펼치기"
          >
            <ChevronsDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={collapseAllDays}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
            title="모든 요일 접기"
            aria-label="모든 요일 접기"
          >
            <ChevronsUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* List of 7 Days in Selected Week */}
      <div className="p-3 pr-2 space-y-2 max-h-[640px] overflow-y-auto custom-scrollbar flex-1">
        {activeWeek?.days.map((day) => {
          const dayEvts = eventsByDate.get(day.dateStr) || [];
          const isSelected = selectedDay === day.dateStr;
          const isCollapsed = !!collapsedDays[day.dateStr];
          const dayName = DAY_NAMES_KOR[day.dayOfWeek];
          const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;

          return (
            <div
              key={`tier2-day-${day.dateStr}`}
              id={`week-day-card-${day.dateStr}`}
              onClick={() => {
                onSelectDay(day.dateStr);
                if (isCollapsed) {
                  setCollapsedDays((prev) => ({ ...prev, [day.dateStr]: false }));
                }
              }}
              onDragOver={(e) => {
                if (!draggingEventId) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverDate !== day.dateStr) {
                  setDragOverDate(day.dateStr);
                }
                if (isCollapsed) {
                  setCollapsedDays((prev) => ({ ...prev, [day.dateStr]: false }));
                }
              }}
              onDragLeave={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                if (dragOverDate === day.dateStr) {
                  setDragOverDate(null);
                }
              }}
              onDrop={(e) => onDropOnDate(day.dateStr, e)}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                dragOverDate === day.dateStr
                  ? 'bg-slate-100 border-slate-400 ring-2 ring-slate-400/50 shadow-sm'
                  : isSelected
                  ? 'bg-slate-50/90 border-slate-300 ring-1 ring-slate-300/60 shadow-xs'
                  : 'bg-white hover:bg-slate-50/70 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono transition ${
                      isSelected
                        ? 'bg-slate-900 text-white font-semibold shadow-xs'
                        : day.isToday
                        ? 'text-indigo-600 font-bold ring-1.5 ring-indigo-500/80 bg-indigo-50/60'
                        : 'bg-slate-100 text-slate-700 font-medium'
                    }`}
                  >
                    {day.dayOfMonth}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs ${
                          isSelected
                            ? 'font-bold text-slate-900'
                            : 'font-semibold text-slate-700'
                        }`}
                      >
                        {day.dateStr.slice(5).replace('-', '월 ')}일 ({dayName}요일)
                      </span>
                      {day.isToday && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-600 border border-indigo-200/60">
                          오늘
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Event Count Badge when collapsed */}
                  {isCollapsed && dayEvts.length > 0 && (
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/60 font-semibold"
                      title={`${dayEvts.length}건의 일정`}
                    >
                      {dayEvts.length}건
                    </span>
                  )}

                  {/* Add Event Button (Icon-only) */}
                  <button
                    type="button"
                    id={`add-event-btn-${day.dateStr}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDateAndSync(day.dateStr);
                      setActiveEventId(null);
                      if (isCollapsed) {
                        setCollapsedDays((prev) => ({ ...prev, [day.dateStr]: false }));
                      }
                      if (onAddEvent) onAddEvent(day.dateStr);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 border border-transparent hover:border-slate-200 transition cursor-pointer flex items-center justify-center"
                    title={`${day.dateStr}에 새 일정 등록`}
                    aria-label={`${day.dateStr}에 새 일정 등록`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>

                  {/* Day Accordion Toggle (Icon-only) */}
                  <button
                    type="button"
                    onClick={(e) => toggleDayCollapse(day.dateStr, e)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 border border-transparent hover:border-slate-200 transition cursor-pointer flex items-center justify-center"
                    title={isCollapsed ? `${dayName}요일 일정 펼치기` : `${dayName}요일 일정 접기`}
                    aria-label={isCollapsed ? `${dayName}요일 일정 펼치기` : `${dayName}요일 일정 접기`}
                  >
                    {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {dragOverDate === day.dateStr && draggingEventId && (
                <div className="mt-2 py-1.5 px-2 text-center text-[10px] font-medium text-slate-700 bg-slate-100/90 border border-dashed border-slate-300 rounded-lg animate-pulse">
                  여기에 놓아 {day.dateStr}로 날짜 변경
                </div>
              )}

              {/* Day Events Accordion Body */}
              {!isCollapsed && dayEvts.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/60 space-y-1.5 transition-all">
                  {dayEvts.map((e) => {
                    const isThisActive = activeEventId === e.id && selectedDay === day.dateStr;
                    const isBeingDragged = draggingEventId === e.id;
                    return (
                      <div
                        key={e.id}
                        id={`event-preview-card-${e.id}`}
                        draggable={true}
                        onDragStart={(ev) => onEventCardDragStart(ev, e)}
                        onDragEnd={onEventCardDragEnd}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onSelectDateAndSync(day.dateStr);
                          setActiveEventId(e.id);
                          setPreviewTrigger((prev) => prev + 1);
                        }}
                        className={`group flex items-center justify-between gap-1.5 text-[11px] px-2 py-1.5 rounded-lg border transition cursor-grab active:cursor-grabbing select-none ${
                          isBeingDragged
                            ? 'opacity-40 ring-1 ring-slate-400 border-dashed border-slate-400 bg-slate-50'
                            : isThisActive
                            ? 'bg-slate-100 border-slate-300 text-slate-900 font-medium ring-1 ring-slate-300/70 shadow-2xs'
                            : 'text-slate-700 bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                        }`}
                        title="드래그하여 다른 날짜로 이동하거나 클릭하여 일정 상세 편집"
                      >
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <GripVertical className="w-3 h-3 text-slate-300 group-hover:text-slate-500 shrink-0" />
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 group-hover:bg-slate-200/80 group-hover:text-slate-800 shrink-0 border border-slate-200/60">
                            [{e.startTime}]
                          </span>
                          <span className="truncate font-medium text-slate-800 group-hover:text-slate-950 flex-1">
                            {e.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            id={`btn-edit-event-${e.id}`}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              onSelectDateAndSync(day.dateStr);
                              setActiveEventId(e.id);
                              setEditFocusTrigger((prev) => prev + 1);
                              showReorderNotice(`'${e.title}' 일정을 오른쪽 창에서 수정합니다.`);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 transition cursor-pointer"
                            title="오른쪽 창에서 바로 수정"
                            aria-label="오른쪽 창에서 바로 수정"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            id={`btn-delete-event-${e.id}`}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setEventToDelete(e);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="일정 삭제"
                            aria-label="일정 삭제"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
