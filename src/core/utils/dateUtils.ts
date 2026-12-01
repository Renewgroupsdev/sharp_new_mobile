/**
 * Date helpers. Dates travel as plain "YYYY-MM-DD" text (what APIs send), so they
 * never shift by timezone, and two of them compare correctly as strings.
 */
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** month is 1-12 */
export const toISODate = (year: number, month: number, day: number) =>
  `${year}-${pad(month)}-${pad(day)}`;

export const parseISODate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const todayISO = () => {
  const n = new Date();
  return toISODate(n.getFullYear(), n.getMonth() + 1, n.getDate());
};

/** "2026-11-13" -> "13 Nov 2026" ('' when empty) */
export const formatDate = (iso?: string | null) =>
  iso
    ? parseISODate(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

/** "13 Nov 2026 – 18 Nov 2026" */
export const formatDateRange = (start: string, end: string) =>
  `${formatDate(start)} – ${formatDate(end)}`;
