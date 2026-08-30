/**
 * Date utility functions.
 * Pure functions — no Angular dependencies.
 * Wrap native Date operations for testability and consistency.
 */

/**
 * Returns today's date with time reset to midnight (00:00:00).
 */
export function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Returns the number of days between two dates.
 * Positive if `to` is in the future, negative if in the past.
 */
export function daysBetween(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diff = to.getTime() - from.getTime();
  return Math.ceil(diff / msPerDay);
}

/**
 * Returns number of days until the given date from today.
 * Negative if the date is in the past (expired).
 */
export function daysUntil(date: Date): number {
  return daysBetween(today(), date);
}

/**
 * Formats a date to DD/MM/YYYY (Indian format).
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Formats a date to a short readable format: "29 Aug 2026"
 */
export function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Formats a datetime: "29 Aug 2026, 10:45 AM"
 */
export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns a relative time string: "2 hours ago", "Yesterday", "3 days ago"
 */
export function relativeTime(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr  = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60)       return 'just now';
  if (diffMin < 60)       return `${diffMin}m ago`;
  if (diffHr  < 24)       return `${diffHr}h ago`;
  if (diffDay === 1)      return 'Yesterday';
  if (diffDay < 7)        return `${diffDay} days ago`;
  if (diffDay < 30)       return `${Math.floor(diffDay / 7)} weeks ago`;
  if (diffDay < 365)      return `${Math.floor(diffDay / 30)} months ago`;
  return `${Math.floor(diffDay / 365)} years ago`;
}

/**
 * Returns a date object for N months from today.
 */
export function monthsFromNow(months: number): Date {
  const d = today();
  d.setMonth(d.getMonth() + months);
  return d;
}

/**
 * Returns the start of the current month.
 */
export function startOfMonth(): Date {
  const d = today();
  d.setDate(1);
  return d;
}

/**
 * Returns the end of the current month.
 */
export function endOfMonth(): Date {
  const d = today();
  d.setMonth(d.getMonth() + 1, 0);
  return d;
}

/**
 * Checks if a date is in the past.
 */
export function isPast(date: Date | string): boolean {
  return new Date(date).getTime() < Date.now();
}

/**
 * Returns a date string in YYYY-MM-DD format for form inputs.
 */
export function toInputDate(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}
