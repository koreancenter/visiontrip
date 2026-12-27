import { MultiProjectCalendarEntry, ScheduleEvent, VisionTripProject } from '../types';

export interface ProjectCalendarColor {
  dot: string;
  text: string;
  border: string;
  softBg: string;
  label: string;
}

export const PROJECT_CALENDAR_COLORS: readonly ProjectCalendarColor[] = [
  {
    dot: '#B45309',
    text: '#B45309',
    border: '#D97706',
    softBg: '#FFFBEB',
    label: '앰버 골드',
  },
  {
    dot: '#DC2626',
    text: '#B91C1C',
    border: '#EF4444',
    softBg: '#FEF2F2',
    label: '크림슨 레드',
  },
  {
    dot: '#2563EB',
    text: '#1D4ED8',
    border: '#3B82F6',
    softBg: '#EFF6FF',
    label: '코발트 블루',
  },
  {
    dot: '#059669',
    text: '#047857',
    border: '#10B981',
    softBg: '#ECFDF5',
    label: '에메랄드 그린',
  },
  {
    dot: '#D97706',
    text: '#B45309',
    border: '#F59E0B',
    softBg: '#FFFBEB',
    label: '골드 오커',
  },
  {
    dot: '#7C3AED',
    text: '#6D28D9',
    border: '#8B5CF6',
    softBg: '#F5F3FF',
    label: '로얄 바이올렛',
  },
];

import baliShowcaseImg from '../assets/images/mission_bali_showcase_1795151453476.webp';
import chiangmaiShowcaseImg from '../assets/images/mission_chiangmai_showcase_1795151453758.webp';
import cambodiaShowcaseImg from '../assets/images/mission_cambodia_showcase_1795151454082.webp';
import outreachShowcaseImg from '../assets/images/mission_outreach_showcase_1795151453745.webp';
import briefingBannerImg from '../assets/images/mission_briefing_banner_1795151453514.webp';

export const SHOWCASE_IMAGES = {
  bali: baliShowcaseImg,
  chiangmai: chiangmaiShowcaseImg,
  cambodia: cambodiaShowcaseImg,
  outreach: outreachShowcaseImg,
  briefing: briefingBannerImg,
} as const;

export function getProjectColor(index: number): ProjectCalendarColor {
  const safeIndex = Math.abs(index) % PROJECT_CALENDAR_COLORS.length;
  return PROJECT_CALENDAR_COLORS[safeIndex];
}

export function getProjectShowcaseImage(
  project: Pick<VisionTripProject, 'id' | 'country' | 'name'>,
  fallbackIndex = 0
): string {
  const key = `${project.id || ''} ${project.country || ''} ${project.name || ''}`.toLowerCase();
  if (key.includes('cebu') || key.includes('세부') || key.includes('필리핀')) {
    return SHOWCASE_IMAGES.outreach;
  }
  if (key.includes('bali') || key.includes('발리') || key.includes('인도네시아')) {
    return SHOWCASE_IMAGES.bali;
  }
  if (key.includes('chiangmai') || key.includes('치앙마이') || key.includes('태국')) {
    return SHOWCASE_IMAGES.chiangmai;
  }
  if (key.includes('cambodia') || key.includes('캄보디아') || key.includes('프놈펜')) {
    return SHOWCASE_IMAGES.cambodia;
  }
  const pool = [
    SHOWCASE_IMAGES.outreach,
    SHOWCASE_IMAGES.bali,
    SHOWCASE_IMAGES.chiangmai,
    SHOWCASE_IMAGES.cambodia,
  ];
  return pool[Math.abs(fallbackIndex) % pool.length];
}

export function formatDateDot(dateStr?: string): string {
  if (!dateStr) return '-';
  return dateStr.replace(/-/g, '.');
}

export function formatDateRangeDot(startDate?: string, endDate?: string): string {
  if (!startDate && !endDate) return '일정 미정';
  if (startDate && endDate) return `${formatDateDot(startDate)} ~ ${formatDateDot(endDate)}`;
  return formatDateDot(startDate || endDate);
}

const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function formatDateWithWeekdayKo(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  const wd = WEEKDAY_KO[dt.getDay()] || '';
  return `${y}년 ${m}월 ${d}일 (${wd})`;
}

export function computeDDay(
  startDate?: string,
  endDate?: string,
  _status?: VisionTripProject['status']
): {
  label: string;
  isOngoing: boolean;
  isPast: boolean;
  diffDays: number;
} {
  if (!startDate) {
    return { label: '미정', isOngoing: false, isPast: false, diffDays: 9999 };
  }
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const startMidnight = new Date(sy, (sm || 1) - 1, sd || 1).getTime();

  let endMidnight = startMidnight;
  if (endDate) {
    const [ey, em, ed] = endDate.split('-').map(Number);
    endMidnight = new Date(ey, (em || 1) - 1, ed || 1).getTime();
  }

  if (todayMidnight >= startMidnight && todayMidnight <= endMidnight) {
    const dayNum = Math.max(1, Math.round((todayMidnight - startMidnight) / 86400000) + 1);
    return {
      label: dayNum === 1 ? 'D-DAY' : `DAY ${dayNum}`,
      isOngoing: true,
      isPast: false,
      diffDays: 0,
    };
  }
  if (todayMidnight > endMidnight) {
    const daysAgo = Math.max(1, Math.round((todayMidnight - endMidnight) / 86400000));
    return { label: `D+${daysAgo}`, isOngoing: false, isPast: true, diffDays: -daysAgo };
  }
  const diffDays = Math.ceil((startMidnight - todayMidnight) / 86400000);
  return {
    label: diffDays === 0 ? 'D-DAY' : `D-${diffDays}`,
    isOngoing: false,
    isPast: false,
    diffDays,
  };
}

export function getEffectiveProjectStatus(
  project?: Pick<VisionTripProject, 'status' | 'startDate' | 'endDate'> | null
): VisionTripProject['status'] {
  if (!project) return '준비중';
  if (project.status === '완료') return '완료';
  if (project.startDate) {
    const dday = computeDDay(project.startDate, project.endDate, project.status);
    if (dday.isPast) return '완료';
  }
  return project.status || '준비중';
}

export interface DayProjectMatch {
  entry: MultiProjectCalendarEntry;
  color: ProjectCalendarColor;
  dayEvents: ScheduleEvent[];
  isWithinTripWindow: boolean;
}

/**
 * Given a YYYY-MM-DD date string and all project calendar entries,
 * returns every project active on that date (either spanning startDate..endDate or having events on that day).
 */
export function getMatchesForDate(
  dateStr: string,
  entries: MultiProjectCalendarEntry[]
): DayProjectMatch[] {
  const matches: DayProjectMatch[] = [];

  entries.forEach((entry, idx) => {
    const color = getProjectColor(idx);
    const dayEvents = (entry.events || []).filter((e) => e && e.date === dateStr && !e.isArchived);
    const archivedDayEvents = (entry.events || []).filter((e) => e && e.date === dateStr && e.isArchived);
    const allDayEvents = dayEvents.length > 0 ? dayEvents : archivedDayEvents;

    const start = entry.project.startDate;
    const end = entry.project.endDate;
    const isWithinTripWindow = Boolean(start && end && dateStr >= start && dateStr <= end);

    if (isWithinTripWindow || allDayEvents.length > 0) {
      matches.push({
        entry,
        color,
        dayEvents: allDayEvents,
        isWithinTripWindow,
      });
    }
  });

  return matches;
}

/**
 * Picks the best initial YYYY-MM-DD focus date for the ViTA Calendar:
 * 1. Today if today has any active project or event.
 * 2. A date in the active project's month that overlaps with events/trip window.
 * 3. First available project startDate or event date.
 */
export function pickInitialCalendarDate(
  entries: MultiProjectCalendarEntry[],
  activeProjectId?: string
): string {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  if (getMatchesForDate(todayStr, entries).length > 0) {
    return todayStr;
  }

  const activeEntry = entries.find((e) => e.project.id === activeProjectId) || entries[0];
  if (activeEntry) {
    // Prefer an active event date where multiple projects also appear, or the first non-archived event
    const activeEvents = (activeEntry.events || [])
      .filter((e) => e && e.date && !e.isArchived)
      .sort((a, b) => a.date.localeCompare(b.date));

    // Find a date in activeProject's window that also has multiple projects if available
    const multiMatchEvt = activeEvents.find((evt) => getMatchesForDate(evt.date, entries).length > 1);
    if (multiMatchEvt) return multiMatchEvt.date;
    if (activeEvents[0]?.date) return activeEvents[0].date;
    if (activeEntry.project.startDate) return activeEntry.project.startDate;
  }

  return todayStr;
}
