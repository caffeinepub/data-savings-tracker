/**
 * Format data in MB or GB.
 * If >= 1024 MB, show GB; otherwise show MB.
 */
export function formatData(mb: number): string {
  if (mb >= 1024) {
    const gb = mb / 1024;
    return `${Number.parseFloat(gb.toFixed(2))} GB`;
  }
  return `${Math.round(mb)} MB`;
}

export function formatDataBigInt(mb: bigint): string {
  return formatData(Number(mb));
}

/**
 * Convert nanoseconds timestamp (bigint) to JS Date.
 */
export function timeToDate(time: bigint): Date {
  return new Date(Number(time / BigInt(1_000_000)));
}

/**
 * Convert JS Date to nanoseconds timestamp (bigint).
 */
export function dateToTime(date: Date): bigint {
  return BigInt(date.getTime()) * BigInt(1_000_000);
}

/**
 * Format a date to DD/MM/YYYY (India standard).
 */
export function formatDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Format nanoseconds Time to DD/MM/YYYY.
 */
export function formatTime(time: bigint): string {
  return formatDate(timeToDate(time));
}

/**
 * Days remaining from now until endDate.
 */
export function daysRemaining(endTime: bigint): number {
  const end = timeToDate(endTime);
  const now = new Date();
  const diff = end.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

/**
 * Days between two Time bigints.
 */
export function daysBetween(startTime: bigint, endTime: bigint): number {
  const start = timeToDate(startTime);
  const end = timeToDate(endTime);
  const diff = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

/**
 * Get today's date at midnight (start of day) as Date.
 */
export function todayMidnight(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Format a date string (YYYY-MM-DD) to Date.
 */
export function parseInputDate(dateStr: string): Date {
  const [yyyy, mm, dd] = dateStr.split("-").map(Number);
  return new Date(yyyy, (mm ?? 1) - 1, dd ?? 1);
}

/**
 * Format a Date to YYYY-MM-DD for input[type="date"].
 */
export function toInputDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
