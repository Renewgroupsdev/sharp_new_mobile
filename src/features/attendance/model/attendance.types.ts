import type { FilterDef, ItemActions, StatDef, TabDef } from '../../../core/api';

export type AttendanceStatus = 'pending' | 'present' | 'absent';
export type MarkValue = 'present' | 'absent';

/** Row actions the server may send: "mark_present", "mark_absent" */
export const canMark = (actions: ItemActions, value: MarkValue) => actions.includes(`mark_${value}`);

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
  actions: ItemActions;
}

/** A student with no attendance yet for the chosen day (manual marking list) */
export interface UnmarkedStudent {
  id: string;
  name: string;
  code: string;
  college: string;
  batch: string;
  actions: ItemActions;
}

/** A staff member who can mark attendance on a student's behalf */
export interface Actor {
  id: string;
  name: string;
  role: string;
  /** Text for the picker, built by the server */
  label: string;
}

export interface ActorList {
  items: Actor[];
  defaultId: string;
}

/** A list screen as the server sent it */
export interface ScreenList<T> {
  items: T[];
  stats: StatDef[];
  filters: FilterDef[];
  tabs: TabDef[];
  capabilities: Record<string, boolean>;
}

export interface AttendanceQuery {
  search: string;
  /** filter key -> chosen value, e.g. { status: 'pending', batch: '3' } */
  filters: Record<string, string>;
}

export const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
