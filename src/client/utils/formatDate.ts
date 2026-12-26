/**
 * @fileoverview Shared date/time formatters for consistent UI display.
 * All formatters use en-US locale and "Mon D, YYYY" style dates.
 */

const LOCALE = 'en-US';
const EMPTY = '—';

interface FormatDateOptions {
  weekday?: boolean;
  year?: boolean;
}

function parseDate(input: string | Date | undefined | null): Date | null {
  if (!input) return null;
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Formats a date for display, e.g. "Jun 3, 2026".
 *
 * @param input - An ISO 8601 string, Date object, or undefined.
 * @param options - Optional display controls.
 * @returns The formatted date, or "—" when absent or unparseable.
 */
export function formatDate(
  input: string | Date | undefined | null,
  options: FormatDateOptions = {},
): string {
  const date = parseDate(input);
  if (!date) return EMPTY;

  return date.toLocaleDateString(LOCALE, {
    ...(options.weekday ? { weekday: 'short' as const } : {}),
    month: 'short',
    day: 'numeric',
    ...(options.year === false ? {} : { year: 'numeric' as const }),
  });
}

/**
 * Formats a date with time, e.g. "Tue, Jun 3, 2026, 02:30 PM".
 *
 * @returns The formatted date-time, or "—" when absent or unparseable.
 */
export function formatDateTime(input: string | Date | undefined | null): string {
  const date = parseDate(input);
  if (!date) return EMPTY;

  return date.toLocaleString(LOCALE, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats an appointment's start time and optional end time,
 * e.g. "Tue, Jun 3, 2026, 02:30 PM - 03:00 PM".
 *
 * @returns The formatted range, or "Time not provided" when the start is
 * absent or unparseable. An invalid end time is silently omitted.
 */
export function formatDateTimeRange(
  startDateTime: string | Date | undefined | null,
  endDateTime?: string | Date | undefined | null,
): string {
  const start = parseDate(startDateTime);
  if (!start) return 'Time not provided';

  const startText = formatDateTime(start);
  const end = parseDate(endDateTime);
  if (!end) return startText;

  const endText = end.toLocaleTimeString(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${startText} - ${endText}`;
}

/** Formats a month axis label for charts, e.g. "Jan". */
export function formatMonth(input: string | Date | undefined | null): string {
  const date = parseDate(input);
  if (!date) return EMPTY;

  return date.toLocaleDateString(LOCALE, { month: 'short' });
}

/** Converts a date-like value to the `YYYY-MM-DD` format required by HTML date inputs. */
export function formatDateInputValue(value: unknown): string | undefined {
  if (!value) return undefined;
  const raw = value instanceof Date ? value.toISOString() : typeof value === 'string' ? value : '';
  if (!raw) return undefined;
  const dateOnly = raw.match(/^(\d{4}-\d{2}-\d{2})/)?.[1];
  if (dateOnly) return dateOnly;

  const parsed = parseDate(raw);
  return parsed ? parsed.toISOString().slice(0, 10) : undefined;
}

