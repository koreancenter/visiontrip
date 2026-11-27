import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  ArrowRight,
  Users,
} from 'lucide-react';
import { MainTabType, MultiProjectCalendarEntry } from '../types';
import { useSecurityCamouflage } from '../context/SecurityCamouflageContext';
import {
  getProjectColor,
  getProjectShowcaseImage,
  getMatchesForDate,
  pickInitialCalendarDate,
  formatDateRangeDot,
  formatDateWithWeekdayKo,
  DayProjectMatch,
} from '../utils/projectShowcase';

interface ViTAMultiProjectCalendarProps {
  entries: MultiProjectCalendarEntry[];
  activeProjectId: string;
  onSelectProjectAndNavigate: (projectId: string, tab: MainTabType) => Promise<void> | void;
  onNavigateTab: (tab: MainTabType) => void;
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

export function ViTAMultiProjectCalendar({
  entries,
  activeProjectId,
  onSelectProjectAndNavigate,
  onNavigateTab,
}: ViTAMultiProjectCalendarProps) {
  const { mask } = useSecurityCamouflage();

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }, []);

  const initialDate = useMemo(
    () => pickInitialCalendarDate(entries, activeProjectId),
    [entries, activeProjectId]
  );

  const [selectedDate, setSelectedDate] = useState<string>(initialDate);
  const [viewYear, setViewYear] = useState<number>(() => Number(initialDate.slice(0, 4)) || 2026);
  const [viewMonth, setViewMonth] = useState<number>(() => (Number(initialDate.slice(5, 7)) || 9) - 1); // 0-indexed
  const [filterProjectId, setFilterProjectId] = useState<string>('ALL');
  const [listScope, setListScope] = useState<'day' | 'month'>('day');
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Project -> consistent color map based on original order
  const projectColorMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getProjectColor>>();
    entries.forEach((entry, idx) => {
      map.set(entry.project.id, getProjectColor(idx));
    });
    return map;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (filterProjectId === 'ALL') return entries;
    return entries.filter((e) => e.project.id === filterProjectId);
  }, [entries, filterProjectId]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToDate = (dateStr: string) => {
    const [y, m] = dateStr.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
    setSelectedDate(dateStr);
    setListScope('day');
    setIsPopoverOpen(true);
  };

  // Build 42-cell (or 35-cell) calendar grid
  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = firstDayOfWeek + daysInMonth > 35 ? 42 : 35;

    const cells: {
      dateStr: string | null;
      dayNum: number | null;
      dayOfWeek: number;
      matches: DayProjectMatch[];
    }[] = [];

    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - firstDayOfWeek + 1;
      const dayOfWeek = i % 7;
      if (dayNum < 1 || dayNum > daysInMonth) {
        cells.push({ dateStr: null, dayNum: null, dayOfWeek, matches: [] });
      } else {
        const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(
          dayNum
        ).padStart(2, '0')}`;
        const rawMatches = getMatchesForDate(dateStr, filteredEntries);
        // Preserve original global color index for each matched project
        const matches = rawMatches.map((m) => ({
          ...m,
          color: projectColorMap.get(m.entry.project.id) || m.color,
        }));
        cells.push({ dateStr, dayNum, dayOfWeek, matches });
      }
    }

    return cells;
  }, [viewYear, viewMonth, filteredEntries, projectColorMap]);

  // Selected date matches
  const selectedDayMatches = useMemo(() => {
    const raw = getMatchesForDate(selectedDate, filteredEntries);
    return raw.map((m) => ({
      ...m,
      color: projectColorMap.get(m.entry.project.id) || m.color,
    }));
  }, [selectedDate, filteredEntries, projectColorMap]);

  // Month-wide matches (all projects overlapping this YYYY-MM either via date range or events)
  const visibleMonthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthWideMatches = useMemo<DayProjectMatch[]>(() => {
    const monthStart = `${visibleMonthPrefix}-01`;
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const monthEnd = `${visibleMonthPrefix}-${String(lastDay).padStart(2, '0')}`;

    const list: DayProjectMatch[] = [];
    filteredEntries.forEach((entry, idx) => {
      const monthEvents = (entry.events || [])
        .filter((e) => e && e.date && e.date.startsWith(visibleMonthPrefix) && !e.isArchived)
        .sort((a, b) => a.date.localeCompare(b.date) || (a.startTime || '').localeCompare(b.startTime || ''));
      const start = entry.project.startDate;
      const end = entry.project.endDate;
      const overlapsWindow = Boolean(start && end && start <= monthEnd && end >= monthStart);

      if (overlapsWindow || monthEvents.length > 0) {
        list.push({
          entry,
          color: projectColorMap.get(entry.project.id) || getProjectColor(idx),
          dayEvents: monthEvents,
          isWithinTripWindow: overlapsWindow,
        });
      }
    });
    return list;
  }, [filteredEntries, visibleMonthPrefix, viewYear, viewMonth, projectColorMap]);

  const displayedCards = listScope === 'day' ? selectedDayMatches : monthWideMatches;

  return (
    <section aria-labelledby="vita-calendar-heading" className="w-full">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/16">
        <div>
          <p className="text-[13px] font-bold tracking-wider text-[#B45309] dark:text-[#E2C38B] uppercase mb-1">
            {mask('MULTI-PROJECT MISSION CALENDAR')}
          </p>
          <h2
            id="vita-calendar-heading"
            className="text-[24px] sm:text-[30px] font-extrabold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] leading-tight"
          >
            {mask('통합 비전트립 캘린더 · 다중 프로젝트 일정')}
          </h2>
        </div>

        {/* Quick Project Filter & Month Jump Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterProjectId('ALL')}
            className={`px-3 py-1.5 rounded-[4px] text-[13px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
              filterProjectId === 'ALL'
                ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:border-[#F7F4ED]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:text-[#0F172A] hover:border-[#94A3B8] dark:bg-[#302422] dark:text-[#C7C1B5] dark:border-[#F7F4ED]/18 dark:hover:text-[#F7F4ED] dark:hover:border-[#F7F4ED]/35'
            }`}
          >
            전체 ({entries.length})
          </button>
          {entries.map((entry, idx) => {
            const color = getProjectColor(idx);
            const isSelected = filterProjectId === entry.project.id;
            const shortLabel = entry.project.country || entry.project.name.slice(0, 8);
            const ymLabel = entry.project.startDate ? entry.project.startDate.slice(0, 7).replace('-', '.') : '';
            return (
              <button
                key={entry.project.id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setFilterProjectId('ALL');
                  } else {
                    setFilterProjectId(entry.project.id);
                    if (entry.project.startDate) {
                      jumpToDate(entry.project.startDate);
                    }
                  }
                }}
                className={`px-3 py-1.5 rounded-[4px] text-[13px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#ECFDF5] text-[#1B4332] border-[#1B4332]/50 dark:bg-[#E2C38B]/20 dark:text-[#E2C38B] dark:border-[#E2C38B]/60'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#94A3B8] dark:bg-[#302422] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#F7F4ED]/35'
                }`}
                title={`${mask(entry.project.name)} (${ymLabel}) 일정으로 이동`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: color.dot }}
                  aria-hidden="true"
                />
                <span>{mask(shortLabel)}</span>
                {ymLabel && <span className="text-[12px] text-[#64748B] dark:text-[#948E82] font-mono tabular-nums">{ymLabel}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column ViTA Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-8 items-start">
        {/* LEFT COLUMN: Monthly Calendar Grid + Floating Date Popover */}
        <div className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 border-t-2 border-t-[#1B4332] dark:border-t-[#E2C38B]/80 rounded-[6px] p-5 sm:p-6 shadow-xs dark:shadow-none">
          {/* Month Header Bar (< YYYY. MM > and +) */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] text-[#0F172A] dark:text-[#F7F4ED] transition cursor-pointer"
                title="이전 달"
                aria-label="이전 달"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="text-[26px] font-extrabold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] tabular-nums leading-none">
                {viewYear}. {String(viewMonth + 1).padStart(2, '0')}
              </h3>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] text-[#0F172A] dark:text-[#F7F4ED] transition cursor-pointer"
                title="다음 달"
                aria-label="다음 달"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToDate(todayStr)}
                className="px-2.5 h-8 rounded-[4px] text-[12px] font-bold border border-[#CBD5E1] dark:border-[#F7F4ED]/20 hover:border-[#1B4332] dark:hover:border-[#E2C38B] text-[#0F172A] dark:text-[#F7F4ED] bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] transition cursor-pointer whitespace-nowrap"
              >
                오늘
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('schedule')}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] transition cursor-pointer"
                title="전체 사역 일정 페이지로 이동"
                aria-label="전체 사역 일정 페이지로 이동"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Row */}
          <div className="grid grid-cols-7 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14 pb-2 mb-2 text-center">
            {WEEKDAYS.map((wd, idx) => (
              <div
                key={wd}
                className={`text-[12px] font-bold tracking-wider ${
                  idx === 0
                    ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    : idx === 6
                    ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                    : 'text-[#64748B] dark:text-[#948E82]'
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* 7-Column Numeric Date Grid with Multi-Project Dots */}
          <div className="grid grid-cols-7 gap-y-1">
            {calendarDays.map((cell, idx) => {
              if (!cell.dateStr || !cell.dayNum) {
                return <div key={`empty-${idx}`} className="h-[52px]" />;
              }

              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;
              const isSunday = cell.dayOfWeek === 0;
              const isSaturday = cell.dayOfWeek === 6;
              const matchCount = cell.matches.length;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.dateStr!);
                    setListScope('day');
                    setIsPopoverOpen(true);
                  }}
                  aria-label={`${cell.dateStr}, 진행 프로젝트 및 일정 ${matchCount}건`}
                  aria-pressed={isSelected}
                  className={`relative h-[52px] rounded-[4px] flex flex-col items-center justify-center pt-1 pb-1.5 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4332] dark:focus-visible:outline-[#E2C38B] ${
                    isSelected
                      ? 'bg-[#1B4332] text-white font-extrabold ring-1 ring-[#1B4332] dark:bg-[#F7F4ED] dark:text-[#1A1110] dark:ring-[#E2C38B]'
                      : matchCount > 0
                      ? 'hover:bg-[#F1F5F9] text-[#0F172A] dark:hover:bg-[#302422] dark:text-[#F7F4ED]'
                      : 'hover:bg-[#F8FAFC] text-[#64748B] dark:hover:bg-[#302422]/60 dark:text-[#948E82]'
                  }`}
                >
                  <span
                    className={`text-[15px] leading-none tabular-nums ${
                      isSelected
                        ? 'text-white dark:text-[#1A1110] font-extrabold'
                        : isSunday
                        ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold'
                        : isSaturday
                        ? 'text-[#1E3A8A] dark:text-[#93C5FD] font-bold'
                        : matchCount > 0
                        ? 'text-[#0F172A] dark:text-[#F7F4ED] font-bold'
                        : 'text-[#64748B] dark:text-[#948E82] font-medium'
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  {/* Multi-Project Indicator Dots below date number */}
                  <div className="flex items-center justify-center gap-1 mt-1.5 h-2">
                    {cell.matches.slice(0, 4).map((m) => (
                      <span
                        key={`${cell.dateStr}-${m.entry.project.id}`}
                        className="w-1.5 h-1.5 rounded-full shrink-0 ring-1 ring-white/50 dark:ring-0"
                        style={{ backgroundColor: m.color.dot }}
                        aria-hidden="true"
                      />
                    ))}
                    {cell.matches.length > 4 && (
                      <span className={`text-[10px] font-bold leading-none ${isSelected ? 'text-white dark:text-[#1A1110]' : 'text-[#0F172A] dark:text-[#F7F4ED]'}`}>+</span>
                    )}
                  </div>

                  {isToday && !isSelected && (
                    <span
                      className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#B45309] dark:bg-[#E2C38B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* ViTA Attached Date Detail Popover Box */}
          {isPopoverOpen && (
            <div
              className="mt-4 bg-[#F8FAFC] dark:bg-[#302422] border border-[#CBD5E1] dark:border-[#E2C38B]/45 rounded-[6px] p-4 shadow-sm dark:shadow-xl"
              role="region"
              aria-label={`${formatDateWithWeekdayKo(selectedDate)} 요약`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E2E8F0] dark:border-[#F7F4ED]/14">
                <div className="text-[14px] font-extrabold text-[#1B4332] dark:text-[#E2C38B] tabular-nums">
                  {formatDateWithWeekdayKo(selectedDate)}
                </div>
                <button
                  type="button"
                  onClick={() => setIsPopoverOpen(false)}
                  className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED] dark:hover:bg-[#3B2D2A] transition cursor-pointer"
                  title="날짜 요약 닫기"
                  aria-label="날짜 요약 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedDayMatches.length === 0 ? (
                <div className="py-3 text-[13px] text-[#475569] dark:text-[#C7C1B5] flex items-center justify-between gap-2">
                  <span>선택한 날짜에 배정된 프로젝트 일정이 없습니다.</span>
                  {monthWideMatches.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setListScope('month')}
                      className="text-[#1B4332] dark:text-[#E2C38B] font-bold underline underline-offset-4 shrink-0 cursor-pointer"
                    >
                      월간 보기
                    </button>
                  )}
                </div>
              ) : (
                <ul className="space-y-2.5 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                  {selectedDayMatches.map((m) => (
                    <li key={`pop-${m.entry.project.id}`} className="text-[13px]">
                      <button
                        type="button"
                        onClick={() => onSelectProjectAndNavigate(m.entry.project.id, 'schedule')}
                        className="w-full text-left hover:bg-[#E2E8F0]/60 dark:hover:bg-[#3B2D2A] rounded-[4px] p-1.5 -mx-1.5 transition cursor-pointer flex items-start gap-2"
                      >
                        <span
                          className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: m.color.dot }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-[#0F172A] dark:text-[#F7F4ED] truncate">
                            [{mask(m.entry.project.country)}] {mask(m.entry.project.name)}
                          </div>
                          {m.dayEvents.length > 0 ? (
                            <div className="text-[12.5px] text-[#334155] dark:text-[#C7C1B5] mt-0.5 space-y-0.5">
                              {m.dayEvents.slice(0, 2).map((evt) => (
                                <div key={evt.id} className="truncate tabular-nums">
                                  {evt.startTime ? `${evt.startTime} ` : ''}
                                  {mask(evt.title)}
                                </div>
                              ))}
                              {m.dayEvents.length > 2 && (
                                <div className="text-[12px] font-semibold text-[#B45309] dark:text-[#E2C38B]">
                                  외 {m.dayEvents.length - 2}건 더보기
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-[12px] text-[#64748B] dark:text-[#948E82] mt-0.5 tabular-nums">
                              사역 기간 진행 중 ({formatDateRangeDot(m.entry.project.startDate, m.entry.project.endDate)})
                            </div>
                          )}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Legend Strip */}
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/14 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#64748B] dark:text-[#948E82]">
            <span className="font-bold text-[#334155] dark:text-[#C7C1B5]">프로젝트 색상 범례</span>
            {entries.map((entry, idx) => {
              const color = getProjectColor(idx);
              return (
                <span key={`legend-${entry.project.id}`} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: color.dot }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#334155] dark:text-[#C7C1B5]">
                    {mask(entry.project.country || entry.project.name.slice(0, 6))}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Multi-Project Horizontal Card Stack */}
        <div className="space-y-4">
          {/* Right Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] px-5 py-3.5 shadow-xs dark:shadow-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <CalendarIcon className="w-4 h-4 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />
              <span className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED] truncate tabular-nums">
                {listScope === 'day'
                  ? `${formatDateWithWeekdayKo(selectedDate)} · 해당 프로젝트 ${displayedCards.length}건`
                  : `${viewYear}년 ${viewMonth + 1}월 전체 프로젝트 · ${displayedCards.length}건`}
              </span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#211715] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setListScope('day')}
                className={`px-3 py-1 rounded-[4px] text-[13px] font-bold transition cursor-pointer whitespace-nowrap ${
                  listScope === 'day'
                    ? 'bg-[#1B4332] text-white dark:bg-[#F7F4ED] dark:text-[#1A1110]'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]'
                }`}
              >
                선택일 보기
              </button>
              <button
                type="button"
                onClick={() => setListScope('month')}
                className={`px-3 py-1 rounded-[4px] text-[13px] font-bold transition cursor-pointer whitespace-nowrap ${
                  listScope === 'month'
                    ? 'bg-[#1B4332] text-white dark:bg-[#F7F4ED] dark:text-[#1A1110]'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-[#C7C1B5] dark:hover:text-[#F7F4ED]'
                }`}
              >
                월간 전체 ({monthWideMatches.length})
              </button>
            </div>
          </div>

          {/* Project Cards */}
          {displayedCards.length === 0 ? (
            <div className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[6px] p-10 text-center space-y-4 shadow-xs dark:shadow-none">
              <p className="text-[16px] font-bold text-[#0F172A] dark:text-[#F7F4ED]">
                {listScope === 'day'
                  ? `${formatDateWithWeekdayKo(selectedDate)}에는 예정된 사역 일정이 없습니다.`
                  : `${viewYear}년 ${viewMonth + 1}월에 등록된 비전트립 프로젝트가 없습니다.`}
              </p>
              <p className="text-[14px] text-[#475569] dark:text-[#C7C1B5]">
                상단 프로젝트 필터를 클릭하거나 캘린더의 점(•)이 표시된 날짜를 선택하면 여러 프로젝트의 일정을 한눈에 확인할 수 있습니다.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {listScope === 'day' && monthWideMatches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setListScope('month')}
                    className="px-4 py-2 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[14px] font-bold transition cursor-pointer"
                  >
                    {viewYear}년 {viewMonth + 1}월 전체 프로젝트 보기 ({monthWideMatches.length}건)
                  </button>
                )}
                {entries[0]?.project.startDate && (
                  <button
                    type="button"
                    onClick={() => jumpToDate(initialDate)}
                    className="px-4 py-2 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1] hover:border-[#1B4332] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 text-[14px] font-bold transition cursor-pointer"
                  >
                    가장 가까운 사역일로 이동
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedCards.map(({ entry, color, dayEvents, isWithinTripWindow }) => {
                const { project } = entry;
                const globalIndex = entries.findIndex((e) => e.project.id === project.id);
                const imageUrl = getProjectShowcaseImage(project, globalIndex);
                const isImageFailed = failedImages[project.id];
                const isCurrentWorkspace = project.id === activeProjectId;

                return (
                  <article
                    key={`card-${project.id}`}
                    className="bg-white dark:bg-[#261C1A] border border-[#E2E8F0] dark:border-[#F7F4ED]/16 hover:border-[#1B4332]/50 dark:hover:border-[#E2C38B]/60 rounded-[6px] shadow-xs dark:shadow-none transition grid grid-cols-1 md:grid-cols-[165px_1fr_170px] gap-5 p-5 sm:p-6"
                  >
                    {/* Left Column: Category / Country / Group */}
                    <div className="flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#E2E8F0] dark:border-[#F7F4ED]/12 pb-3 md:pb-0 md:pr-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[13px] font-extrabold text-[#0F172A] dark:text-[#F7F4ED]">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: color.dot }}
                            aria-hidden="true"
                          />
                          <span>{mask(project.country)}</span>
                          <span aria-hidden="true" className="text-[#94A3B8] dark:text-[#948E82]">·</span>
                          <span className="text-[#475569] dark:text-[#C7C1B5] font-bold">{project.status}</span>
                        </div>
                        <p className="text-[13px] text-[#334155] dark:text-[#C7C1B5] font-medium leading-snug">
                          {mask(project.targetGroup)}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/10 text-[12.5px] text-[#475569] dark:text-[#C7C1B5] tabular-nums space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#64748B] dark:text-[#948E82]" />
                          <span>목표 {project.targetAttendeesCount}명</span>
                        </div>
                        {isCurrentWorkspace && (
                          <div className="text-[12px] font-extrabold text-[#1B4332] dark:text-[#E2C38B]">
                            현재 작업 프로젝트
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Center Column: Title, Specs, Day Events, CTAs */}
                    <div className="flex flex-col justify-between min-w-0">
                      <div>
                        <h3 className="text-[19px] sm:text-[21px] font-extrabold tracking-tight text-[#0F172A] dark:text-[#F7F4ED] leading-snug break-keep">
                          {mask(project.name)}
                        </h3>

                        <dl className="mt-3 space-y-1 text-[14px] text-[#334155] dark:text-[#C7C1B5]">
                          <div className="flex items-baseline gap-3">
                            <dt className="w-12 shrink-0 text-[#64748B] dark:text-[#948E82] font-bold text-[13px]">장소</dt>
                            <dd className="truncate font-medium flex items-center gap-1.5 text-[#0F172A] dark:text-[#F7F4ED]">
                              <MapPin className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#E2C38B] shrink-0" />
                              <span className="truncate">{mask(project.destination)}</span>
                            </dd>
                          </div>
                          <div className="flex items-baseline gap-3">
                            <dt className="w-12 shrink-0 text-[#64748B] dark:text-[#948E82] font-bold text-[13px]">기간</dt>
                            <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F7F4ED]">
                              {formatDateRangeDot(project.startDate, project.endDate)}
                            </dd>
                          </div>
                        </dl>

                        {/* Matched Events on Selected Date or Month */}
                        {dayEvents.length > 0 ? (
                          <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12 space-y-1">
                            <p className="text-[12.5px] font-bold text-[#B45309] dark:text-[#E2C38B]">
                              {listScope === 'day' ? '선택일 세부 일정' : `${viewMonth + 1}월 주요 일정 (${dayEvents.length}건)`}
                            </p>
                            {dayEvents.slice(0, 2).map((evt) => (
                              <div
                                key={evt.id}
                                className="text-[13px] text-[#334155] dark:text-[#C7C1B5] flex items-center gap-2 truncate tabular-nums"
                              >
                                <Clock className="w-3.5 h-3.5 text-[#64748B] dark:text-[#948E82] shrink-0" />
                                <span className="font-mono text-[12px] text-[#64748B] dark:text-[#948E82] shrink-0">
                                  {listScope === 'month' ? `${evt.date.slice(5).replace('-', '.')} ` : ''}
                                  {evt.startTime || ''}
                                </span>
                                <span className="truncate font-medium text-[#0F172A] dark:text-[#F7F4ED]">{mask(evt.title)}</span>
                              </div>
                            ))}
                            {dayEvents.length > 2 && (
                              <p className="text-[12px] text-[#64748B] dark:text-[#948E82] font-medium">
                                외 {dayEvents.length - 2}건의 사역 일정 등록됨
                              </p>
                            )}
                          </div>
                        ) : (
                          isWithinTripWindow && (
                            <p className="mt-3 pt-2.5 border-t border-[#E2E8F0] dark:border-[#F7F4ED]/12 text-[13px] text-[#475569] dark:text-[#C7C1B5] line-clamp-1">
                              {mask(project.description || project.theme)}
                            </p>
                          )
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProjectAndNavigate(project.id, 'dashboard')}
                          className="px-4 py-2 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-white dark:bg-[#F7F4ED] dark:hover:bg-[#FFFFFF] dark:text-[#1A1110] text-[13.5px] font-bold transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <span>프로젝트 열기</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProjectAndNavigate(project.id, 'schedule')}
                          className="px-4 py-2 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1] hover:border-[#1B4332] dark:bg-[#302422] dark:hover:bg-[#3B2D2A] dark:text-[#F7F4ED] dark:border-[#F7F4ED]/18 dark:hover:border-[#E2C38B]/60 text-[13.5px] font-bold transition cursor-pointer whitespace-nowrap"
                        >
                          일정표 보기 ({entry.events?.length || project.stats?.totalEvents || 0}건)
                        </button>
                      </div>
                    </div>

                    {/* Right Column: Thumbnail */}
                    <div className="relative bg-[#F1F5F9] dark:bg-[#1A1110] overflow-hidden border border-[#E2E8F0] dark:border-[#F7F4ED]/16 rounded-[4px] aspect-[4/3] md:aspect-auto md:h-full min-h-[120px]">
                      {!isImageFailed ? (
                        <img
                          src={imageUrl}
                          alt={mask(project.name)}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((prev) => ({ ...prev, [project.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0] dark:from-[#261C1A] dark:to-[#302422] flex flex-col items-center justify-center p-3 text-center text-[#0F172A] dark:text-[#F7F4ED]">
                          <CalendarIcon className="w-6 h-6 text-[#1B4332] dark:text-[#E2C38B] mb-1.5" />
                          <span className="text-[12px] font-bold leading-tight">{mask(project.country)}</span>
                        </div>
                      )}

                      {(selectedDate === todayStr || isWithinTripWindow) && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] bg-[#0F172A]/85 text-[#FCD34D] border border-[#FCD34D]/40 text-[11px] font-extrabold tracking-tight backdrop-blur-sm">
                          {selectedDate === todayStr ? 'TODAY' : 'ACTIVE'}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
