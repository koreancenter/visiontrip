/**
 * Shared formatting and date conversion utilities
 */

/**
 * Format a number as Korean Won currency with commas (e.g., 1,250,000)
 */
export function formatCurrency(val: number): string {
  if (isNaN(val) || val === null || val === undefined) return '0';
  return Math.round(val).toLocaleString('ko-KR');
}

/**
 * Format Date object to YYYY-MM-DD
 */
export function formatDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Calculate duration between HH:mm and HH:mm in minutes
 */
export function calculateDurationMinutes(startTime: string, endTime: string): number {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return 0;
  return eh * 60 + em - (sh * 60 + sm);
}
