import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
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
  getEffectiveProjectStatus,
  DayProjectMatch,
} from '../utils/projectShowcase';

interface ViTAMultiProjectCalendarProps {
  entries: MultiProjectCalendarEntry[];
  activeProjectId: string;
  onSelectProjectAndNavigate: (projectId: string, tab: MainTabType) => Promise<void> | void;
  onNavigateTab: (tab: MainTabType) => void;
  primaryActionTab?: MainTabType;
  primaryActionLabel?: string;
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

export function ViTAMultiProjectCalendar({
  entries,
  activeProjectId,
  onSelectProjectAndNavigate,
  onNavigateTab,
  primaryActionTab = 'dashboard',
  primaryActionLabel = '프로젝트 열기',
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
    <section aria-labelledby="vita-calendar-heading" className="w-full space-y-5">
      {/* Minimalist Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
        <h2
          id="vita-calendar-heading"
          className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-ink leading-tight"
        >
          {mask('통합 캘린더')}
        </h2>

        {/* Project Region Dropdown Filter */}
        <select
          value={filterProjectId}
          onChange={(e) => {
            const nextId = e.target.value;
            setFilterProjectId(nextId);
            if (nextId !== 'ALL') {
              const target = entries.find((item) => item.project.id === nextId);
              if (target?.project.startDate) {
                jumpToDate(target.project.startDate);
              }
            }
          }}
          aria-label="프로젝트 지역 필터"
          className="h-9 min-w-[190px] px-3 rounded-[4px] bg-surface dark:bg-elevated border border-line-strong text-[13px] font-semibold text-ink focus:outline-none focus:border-accent cursor-pointer"
        >
          <option value="ALL" className="bg-white text-ink dark:bg-surface dark:text-ink">
            전체 프로젝트 ({entries.length})
          </option>
          {entries.map((entry) => {
            const shortLabel = entry.project.country || entry.project.name.slice(0, 10);
            const ymLabel = entry.project.startDate
              ? entry.project.startDate.slice(0, 7).replace('-', '.')
              : '';
            return (
              <option
                key={entry.project.id}
                value={entry.project.id}
                className="bg-white text-ink dark:bg-surface dark:text-ink"
              >
                {mask(shortLabel)}
                {ymLabel ? ` · ${ymLabel}` : ''}
              </option>
            );
          })}
        </select>
      </div>

      {/* Main 2-Column ViTA Calendar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
        {/* LEFT COLUMN: Monthly Calendar Grid */}
        <div className="bg-surface border border-line rounded-[6px] p-5 shadow-xs dark:shadow-none">
          {/* Month Header Bar (< YYYY. MM > and +) */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-line-strong hover:border-accent bg-[#F8FAFC] hover:bg-sub dark:hover:bg-surface-hover-strong text-ink transition cursor-pointer"
                title="이전 달"
                aria-label="이전 달"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="text-[26px] font-extrabold tracking-tight text-ink tabular-nums leading-none">
                {viewYear}. {String(viewMonth + 1).padStart(2, '0')}
              </h3>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center border border-line-strong hover:border-accent bg-[#F8FAFC] hover:bg-sub dark:hover:bg-surface-hover-strong text-ink transition cursor-pointer"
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
                className="px-2.5 h-8 rounded-[4px] text-[12px] font-bold border border-line-strong hover:border-accent text-ink bg-[#F8FAFC] hover:bg-sub dark:hover:bg-surface-hover-strong transition cursor-pointer whitespace-nowrap"
              >
                오늘
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('schedule')}
                className="w-8 h-8 rounded-[4px] flex items-center justify-center bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer"
                title="전체 사역 일정 페이지로 이동"
                aria-label="전체 사역 일정 페이지로 이동"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Row */}
          <div className="grid grid-cols-7 border-b border-line pb-2 mb-2 text-center">
            {WEEKDAYS.map((wd, idx) => (
              <div
                key={wd}
                className={`text-[12px] font-bold tracking-wider ${
                  idx === 0
                    ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    : idx === 6
                    ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                    : 'text-ink-muted'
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
                  }}
                  aria-label={`${cell.dateStr}, 진행 프로젝트 및 일정 ${matchCount}건`}
                  aria-pressed={isSelected}
                  className={`relative h-[52px] rounded-[4px] flex flex-col items-center justify-center pt-1 pb-1.5 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-accent ${
                    isSelected
                      ? 'bg-accent text-accent-ink font-extrabold ring-1 ring-accent dark:ring-accent/30'
                      : matchCount > 0
                      ? 'hover:bg-[#F1F5F9] text-ink dark:hover:bg-surface-hover dark:text-ink'
                      : 'hover:bg-[#F8FAFC] text-ink-muted dark:hover:bg-surface-hover dark:text-ink-muted'
                  }`}
                >
                  <span
                    className={`text-[15px] leading-none tabular-nums ${
                      isSelected
                        ? 'text-accent-ink font-extrabold'
                        : isSunday
                        ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold'
                        : isSaturday
                        ? 'text-[#1E3A8A] dark:text-[#93C5FD] font-bold'
                        : matchCount > 0
                        ? 'text-ink font-bold'
                        : 'text-ink-muted font-medium'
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
                      <span className={`text-[10px] font-bold leading-none ${isSelected ? 'text-white dark:text-accent-ink' : 'text-ink'}`}>+</span>
                    )}
                  </div>

                  {isToday && !isSelected && (
                    <span
                      className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-highlight dark:bg-accent"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend Strip */}
          <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px] text-ink-muted">
            {entries.map((entry, idx) => {
              const color = getProjectColor(idx);
              return (
                <span key={`legend-${entry.project.id}`} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: color.dot }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-ink-secondary">
                    {mask(entry.project.country || entry.project.name.slice(0, 6))}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Minimalist Project List for Selected Date / Month */}
        <div className="space-y-3.5">
          {/* Right Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface border border-line rounded-[6px] px-4 py-2.5 shadow-xs dark:shadow-none">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarIcon className="w-4 h-4 text-accent shrink-0" />
              <span className="text-[14px] font-bold text-ink truncate tabular-nums">
                {listScope === 'day'
                  ? `${formatDateWithWeekdayKo(selectedDate)} · ${displayedCards.length}건`
                  : `${viewYear}년 ${viewMonth + 1}월 전체 · ${displayedCards.length}건`}
              </span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-sub border border-line rounded-[5px] shrink-0">
              <button
                type="button"
                onClick={() => setListScope('day')}
                className={`px-2.5 py-1 rounded-[4px] text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap ${
                  listScope === 'day'
                    ? 'bg-accent text-accent-ink'
                    : 'text-ink-secondary hover:text-ink dark:text-ink-secondary dark:hover:text-ink'
                }`}
              >
                선택일
              </button>
              <button
                type="button"
                onClick={() => setListScope('month')}
                className={`px-2.5 py-1 rounded-[4px] text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap ${
                  listScope === 'month'
                    ? 'bg-accent text-accent-ink'
                    : 'text-ink-secondary hover:text-ink dark:text-ink-secondary dark:hover:text-ink'
                }`}
              >
                월간 전체 ({monthWideMatches.length})
              </button>
            </div>
          </div>

          {/* Minimalist Project Cards */}
          {displayedCards.length === 0 ? (
            <div className="bg-surface border border-line rounded-[6px] p-8 text-center space-y-3.5 shadow-xs dark:shadow-none">
              <p className="text-[15px] font-bold text-ink">
                {listScope === 'day'
                  ? `${formatDateWithWeekdayKo(selectedDate)}에는 예정된 사역 일정이 없습니다.`
                  : `${viewYear}년 ${viewMonth + 1}월에 등록된 비전트립 프로젝트가 없습니다.`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {listScope === 'day' && monthWideMatches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setListScope('month')}
                    className="px-3.5 py-1.5 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink text-[13px] font-bold transition cursor-pointer"
                  >
                    {viewYear}년 {viewMonth + 1}월 전체 보기 ({monthWideMatches.length}건)
                  </button>
                )}
                {entries[0]?.project.startDate && (
                  <button
                    type="button"
                    onClick={() => jumpToDate(initialDate)}
                    className="px-3.5 py-1.5 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent text-[13px] font-bold transition cursor-pointer"
                  >
                    가장 가까운 사역일로 이동
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedCards.map(({ entry, color }) => {
                const { project } = entry;
                const globalIndex = entries.findIndex((e) => e.project.id === project.id);
                const imageUrl = getProjectShowcaseImage(project, globalIndex);
                const isImageFailed = failedImages[project.id];
                const isCurrentWorkspace = project.id === activeProjectId;

                return (
                  <article
                    key={`card-${project.id}`}
                    className="bg-surface border border-line hover:border-accent rounded-[6px] shadow-xs dark:shadow-none transition flex flex-col sm:flex-row items-stretch justify-between gap-4 p-4 sm:p-5"
                  >
                    {/* Main Project Info */}
                    <div className="flex flex-col justify-between min-w-0 flex-1 gap-3">
                      <div className="space-y-2">
                        {/* Single-Line Meta Strip */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-bold text-ink-secondary">
                          <span className="inline-flex items-center gap-1.5 text-ink">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: color.dot }}
                              aria-hidden="true"
                            />
                            <span>{mask(project.country)}</span>
                          </span>
                          <span aria-hidden="true" className="text-ink-muted">·</span>
                          <span>{getEffectiveProjectStatus(project)}</span>
                          {project.targetGroup && (
                            <>
                              <span aria-hidden="true" className="text-ink-muted">·</span>
                              <span className="font-medium truncate">{mask(project.targetGroup)}</span>
                            </>
                          )}
                          <span aria-hidden="true" className="text-ink-muted">·</span>
                          <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                            <Users className="w-3 h-3 text-ink-muted" />
                            목표 {project.targetAttendeesCount}명
                          </span>
                          {isCurrentWorkspace && (
                            <span className="px-1.5 py-0.5 rounded-[3px] bg-accent-soft text-accent border border-accent-soft-border text-[11px] font-bold">
                              현재 작업
                            </span>
                          )}
                        </div>

                        <h3 className="text-[17px] sm:text-[18px] font-extrabold tracking-tight text-ink leading-snug break-keep">
                          {mask(project.name)}
                        </h3>

                        <dl className="space-y-1 text-[13.5px] text-ink-secondary">
                          <div className="flex items-baseline gap-3">
                            <dt className="w-10 shrink-0 text-ink-muted font-bold text-[12.5px]">장소</dt>
                            <dd className="truncate font-medium text-ink">
                              {mask(project.destination)}
                            </dd>
                          </div>
                          <div className="flex items-baseline gap-3">
                            <dt className="w-10 shrink-0 text-ink-muted font-bold text-[12.5px]">기간</dt>
                            <dd className="font-semibold tabular-nums text-ink font-mono text-[13px]">
                              {formatDateRangeDot(project.startDate, project.endDate)}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectProjectAndNavigate(project.id, primaryActionTab)}
                          title={primaryActionLabel}
                          aria-label={primaryActionLabel}
                          className="w-8 h-8 rounded-[4px] bg-accent hover:bg-accent-hover text-accent-ink transition cursor-pointer inline-flex items-center justify-center shrink-0"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProjectAndNavigate(project.id, 'schedule')}
                          title={`일정표 보기 (${entry.events?.length || project.stats?.totalEvents || 0}건)`}
                          aria-label={`일정표 보기 (${entry.events?.length || project.stats?.totalEvents || 0}건)`}
                          className="w-8 h-8 rounded-[4px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-ink border border-line-strong hover:border-accent dark:bg-elevated dark:hover:bg-surface-hover-strong dark:text-ink dark:border-line-strong dark:hover:border-accent transition cursor-pointer inline-flex items-center justify-center shrink-0"
                        >
                          <CalendarIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Clean Minimalist Thumbnail */}
                    <div className="relative bg-[#F1F5F9] dark:bg-canvas overflow-hidden border border-line rounded-[4px] w-full sm:w-[136px] shrink-0 aspect-[16/9] sm:aspect-auto min-h-[104px]">
                      {!isImageFailed ? (
                        <img
                          src={imageUrl}
                          alt={mask(project.name)}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((prev) => ({ ...prev, [project.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-sub to-line dark:from-surface dark:to-elevated flex flex-col items-center justify-center p-3 text-center text-ink">
                          <CalendarIcon className="w-5 h-5 text-accent mb-1" />
                          <span className="text-[11.5px] font-bold leading-tight">{mask(project.country)}</span>
                        </div>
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
