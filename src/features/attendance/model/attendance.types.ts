export type AttendanceStatus = 'pending' | 'present' | 'absent';
export type MarkValue = 'present' | 'absent';

/** A report a student sent from their own login ("I am present / absent today") */
export interface AttendanceReport {
  id: string;
  studentId: string;
  name: string;
  /** Student ID, e.g. SH2026/FCM/0412 */
  code: string;
  college: string;
  batch: string;
  /** "YYYY-MM-DD" */
  date: string;
  reported: MarkValue;
  status: AttendanceStatus;
  /** "Student report" until staff marks it, then the staff name */
  markedBy: string;
  remark: string;
}

/** A student with no attendance yet for the chosen day (manual marking list) */
export interface UnmarkedStudent {
  id: string;
  name: string;
  code: string;
  college: string;
  batch: string;
}

/** A staff member who can mark attendance on a student's behalf */
export interface Actor {
  id: string;
  name: string;
  role: 'Super Admin' | 'Admin' | 'OB' | 'Mentor';
}

export const actorLabel = (a: Actor) => `${a.name} — ${a.role}`;

export const STATUS_FILTERS: { value: AttendanceStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
];

export const QUICK_REASONS = ['Medical reason', 'GPS / network issue', 'On official duty', 'Forgot to report'];

export const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
