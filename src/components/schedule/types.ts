export interface WeekInfo {
  weekNumber: number;
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  days: {
    dateStr: string; // YYYY-MM-DD
    dayOfMonth: number;
    dayOfWeek: number; // 0=Sun, 1=Mon, ..., 6=Sat
    isCurrentMonth: boolean;
    isToday: boolean;
  }[];
}

export { formatDateStr } from '../../utils/format';

export const DAY_NAMES_KOR = ['일', '월', '화', '수', '목', '금', '토'];

export function calculateEventDuration(startTime: string, endTime: string): string {
  if (!startTime || !endTime) return '';
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return '';
  let diff = (eh * 60 + em) - (sh * 60 + sm);
  if (diff < 0) diff += 24 * 60;
  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;
  if (hours > 0 && minutes > 0) return `${hours}시간 ${minutes}분`;
  if (hours > 0) return `${hours}시간`;
  if (minutes > 0) return `${minutes}분`;
  return '';
}

export function convertKSTtoWIB(timeStr: string): string {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return '';
  const wibH = (h - 2 + 24) % 24;
  return `${String(wibH).padStart(2, '0')}:${String(m).padStart(2, '0')} WIB`;
}
