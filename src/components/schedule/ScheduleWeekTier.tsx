import { useState, DragEvent as ReactDragEvent, MouseEvent as ReactMouseEvent, Dispatch, SetStateAction } from 'react';
import { Plus, GripVertical, Pencil, Minus, ChevronDown, ChevronUp, ChevronsDown, ChevronsUp } from 'lucide-react';
import { ScheduleEvent } from '../../types';
import { WeekInfo, DAY_NAMES_KOR } from './types';
import { useCamouflage } from '../../context/CamouflageContext';
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';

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
  const { mask } = useCamouflage();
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
      className="w-full lg:min-w-[260px] bg-white dark:bg-[#261C1A] border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 border-x border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] overflow-hidden transition-[width] duration-75 flex flex-col text-[#0F172A] dark:text-[#F7F4ED] shadow-xs dark:shadow-none"
    >
      {/* Tier 2 Header with Week Summary & Accordion Global Controls */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 bg-[#F8FAFC] dark:bg-[#211715] shrink-0 select-none">
        <div className="flex items-center gap-2.5 font-medium">
          <span className="font-extrabold text-[#0F172A] dark:text-[#F7F4ED] text-[20px]">주간 일정</span>
          {activeWeek && (
            <span className="text-[13px] text-[#64748B] dark:text-[#948E82] font-mono tabular-nums font-semibold">
              {activeWeek.days[0]?.dateStr.slice(5).replace('-', '/')} ~ {activeWeek.days[6]?.dateStr.slice(5).replace('-', '/')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={expandAllDays}
            className="w-7 h-7 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#948E82] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/18 rounded-[4px] transition cursor-pointer flex items-center justify-center"
            title="모든 요일 펼치기"
            aria-label="모든 요일 펼치기"
          >
            <ChevronsDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={collapseAllDays}
            className="w-7 h-7 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 dark:text-[#948E82] dark:hover:text-[#F7F4ED] dark:hover:bg-[#302422] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/18 rounded-[4px] transition cursor-pointer flex items-center justify-center"
            title="모든 요일 접기"
            aria-label="모든 요일 접기"
          >
            <ChevronsUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List of 7 Days in Selected Week */}
      <div className="p-6 space-y-3 max-h-[680px] overflow-y-auto custom-scrollbar flex-1 bg-white dark:bg-[#261C1A]">
        {activeWeek?.days.map((day) => {
          const dayEvts = eventsByDate.get(day.dateStr) || [];
          const isSelected = selectedDay === day.dateStr;
          const isCollapsed = !!collapsedDays[day.dateStr];
          const dayName = DAY_NAMES_KOR[day.dayOfWeek];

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
              className={`p-4 rounded-[6px] border transition cursor-pointer ${
                dragOverDate === day.dateStr
                  ? 'bg-[#FFFBEB] border-[#B45309] dark:bg-[#2B2519] dark:border-[#E2C38B]'
                  : isSelected
                  ? 'bg-[#ECFDF5]/60 border-[#1B4332]/50 dark:bg-[#302422] dark:border-[#E2C38B]/60'
                  : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] border-[#E2E8F0] hover:border-[#CBD5E1] dark:bg-[#211715] dark:hover:bg-[#302422]/70 dark:border-[#F7F4ED]/14 dark:hover:border-[#F7F4ED]/28'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-[4px] flex items-center justify-center text-[13px] font-mono tabular-nums shrink-0 transition ${
                      isSelected
                        ? 'bg-[#1B4332] text-white dark:bg-[#E2C38B] dark:text-[#1A1110] font-extrabold'
                        : day.isToday
                        ? 'bg-[#FFFBEB] text-[#B45309] border border-[#F59E0B] dark:bg-[#2B2519] dark:text-[#E2C38B] font-extrabold dark:border-[#E2C38B]'
                        : 'bg-white border border-[#CBD5E1] text-[#0F172A] dark:bg-[#302422] dark:border-[#F7F4ED]/16 dark:text-[#F7F4ED] font-bold'
                    }`}
                  >
                    {day.dayOfMonth}
                  </span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`text-[15px] truncate ${
                        isSelected
                          ? 'font-extrabold text-[#0F172A] dark:text-[#F7F4ED]'
                          : 'font-bold text-[#0F172A] dark:text-[#F7F4ED]'
                      }`}
                    >
                      {day.dateStr.slice(5).replace('-', '월 ')}일 ({dayName})
                    </span>
                    {day.isToday && (
                      <span className="text-[13px] font-extrabold text-[#B45309] dark:text-[#E2C38B] shrink-0">
                        · 오늘
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isCollapsed && dayEvts.length > 0 && (
                    <span
                      className="text-[13px] font-mono tabular-nums px-2 py-0.5 rounded-[4px] bg-white text-[#475569] border border-[#CBD5E1] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/14 font-bold"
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
                    className="w-7 h-7 text-[#475569] hover:text-white hover:bg-[#1B4332] border border-transparent hover:border-[#1B4332] dark:text-[#C7C1B5] dark:hover:text-[#1A1110] dark:hover:bg-[#E2C38B] dark:hover:border-[#E2C38B] rounded-[4px] transition cursor-pointer flex items-center justify-center"
                    title={`${day.dateStr}에 새 일정 등록`}
                    aria-label={`${day.dateStr}에 새 일정 등록`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  {/* Day Accordion Toggle (Icon-only) */}
                  <button
                    type="button"
                    onClick={(e) => toggleDayCollapse(day.dateStr, e)}
                    className="w-7 h-7 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] dark:text-[#948E82] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] border border-transparent hover:border-[#CBD5E1] dark:hover:border-[#F7F4ED]/16 rounded-[4px] transition cursor-pointer flex items-center justify-center"
                    title={isCollapsed ? `${dayName}요일 일정 펼치기` : `${dayName}요일 일정 접기`}
                    aria-label={isCollapsed ? `${dayName}요일 일정 펼치기` : `${dayName}요일 일정 접기`}
                  >
                    {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {dragOverDate === day.dateStr && draggingEventId && (
                <div className="mt-2.5 py-2.5 px-3 rounded-[4px] text-center text-[13px] font-bold text-[#B45309] dark:text-[#E2C38B] bg-[#FFFBEB] dark:bg-[#2B2519] border border-dashed border-[#B45309] dark:border-[#E2C38B]">
                  여기에 놓아 {day.dateStr}로 날짜 변경
                </div>
              )}

              {/* Day Events Accordion Body */}
              {!isCollapsed && dayEvts.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12 space-y-2.5 transition-all">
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
                        className={`group flex items-start justify-between gap-2 px-3.5 py-3 min-h-[54px] rounded-[4px] border transition cursor-grab active:cursor-grabbing select-none ${
                          isBeingDragged
                            ? 'opacity-40 border-dashed border-[#B45309] bg-[#FFFBEB] dark:border-[#E2C38B] dark:bg-[#2B2519]'
                            : isThisActive
                            ? 'bg-[#ECFDF5] border-[#1B4332] text-[#0F172A] dark:bg-[#2B2519] dark:border-[#E2C38B] dark:text-[#F7F4ED]'
                            : 'bg-white hover:bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1] text-[#0F172A] dark:bg-[#261C1A] dark:hover:bg-[#3B2D2A] dark:border-[#F7F4ED]/14 dark:hover:border-[#F7F4ED]/28 dark:text-[#F7F4ED]'
                        }`}
                        title="드래그하여 다른 날짜로 이동하거나 클릭하여 일정 상세 편집"
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <GripVertical className={`w-4 h-4 shrink-0 mt-1 ${isThisActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#94A3B8] group-hover:text-[#0F172A] dark:text-[#948E82] dark:group-hover:text-[#F7F4ED]'}`} />
                          <EditorialCategoryBadge category={e.category} className="mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-[13px] font-mono tabular-nums font-bold">
                              <span className={isThisActive ? 'text-[#1B4332] dark:text-[#E2C38B]' : 'text-[#64748B] dark:text-[#948E82]'}>
                                {e.startTime}
                              </span>
                            </div>
                            <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F7F4ED] leading-snug line-clamp-2 break-keep mt-0.5" title={mask(e.title)}>
                              {mask(e.title)}
                            </p>
                          </div>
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
                            className="w-7 h-7 text-[#475569] hover:text-white hover:bg-[#1B4332] border border-transparent hover:border-[#1B4332] dark:text-[#C7C1B5] dark:hover:text-[#1A1110] dark:hover:bg-[#E2C38B] dark:hover:border-[#E2C38B] rounded-[4px] transition cursor-pointer flex items-center justify-center"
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
                            className="w-7 h-7 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] border border-transparent hover:border-[#FECACA] dark:text-[#948E82] dark:hover:text-[#FCA5A5] dark:hover:bg-[#2D1919] dark:hover:border-[#FCA5A5]/40 rounded-[4px] transition cursor-pointer flex items-center justify-center"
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
