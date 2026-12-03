import type { FilterDef, ItemActions, StatDef, TabDef } from '../../../core/api';

export type SubmissionKind = 'quiz' | 'assessment' | 'assignment';

/** passed / failed = finished and marked, review = long answers still need marks */
export type AttemptStatus = 'passed' | 'failed' | 'review' | 'timedout' | 'progress';

export type AssignmentStatus = 'waiting' | 'under_review' | 'graded';

/* ---------------- Detail of one attempt (GET submissions/attempts/{id}) ---------------- */

export interface AttemptAnswer {
  id: string;
  question: string;
  /** Long answers are marked by a mentor, the rest are marked by the system */
  long: boolean;
  maxMarks: number;
  /** null = not marked yet */
  awarded: number | null;
  studentAnswer: string;
  correctAnswer: string;
  feedback?: string;
  /** "mark" = this user may mark this answer */
  actions: ItemActions;
}

/** Everything the server worked out for one attempt (marks, percent, status, counts) */
export interface AttemptDetail {
  id: string;
  no: number;
  student: string;
  code: string;
  title: string;
  passPercent: number;
  marks: number;
  totalMarks: number;
  percent: number;
  /** Seconds */
  timeTaken: number;
  startedAt: string;
  submittedAt: string;
  status: AttemptStatus;
  correct: number;
  wrong: number;
  answers: AttemptAnswer[];
}

/* ---------------- Rows of the lists ---------------- */

/** One attempt line inside a student row (no answers: they come with the detail call) */
export interface Attempt {
  id: string;
  no: number;
  submittedAt: string;
  percent: number;
  status: AttemptStatus;
  actions: ItemActions;
}

/** One student with all attempts on one quiz or assessment */
export interface StudentAttempts {
  id: string;
  student: string;
  code: string;
  avatar?: string;
  /** Quiz or assessment title */
  title: string;
  course: string;
  passPercent: number;
  attemptsCount: number;
  bestPercent: number;
  lastAttemptAt: string;
  status: AttemptStatus;
  statusLabel: string;
  attempts: Attempt[];
  actions: ItemActions;
}

export interface AssignmentSubmission {
  id: string;
  student: string;
  code: string;
  avatar?: string;
  version: number;
  assignment: string;
  course: string;
  due: string;
  submitted: string;
  status: AssignmentStatus;
  statusLabel: string;
  score: number | null;
  outOf: number;
  review: string;
  actions: ItemActions;
}

/** A list screen as the server sent it (rows + stats + filters + tabs + capabilities) */
export interface ScreenList<T> {
  items: T[];
  stats: StatDef[];
  filters: FilterDef[];
  tabs: TabDef[];
  capabilities: Record<string, boolean>;
}

export type AttemptList = ScreenList<StudentAttempts> & { kind: 'quiz' | 'assessment' };
export type AssignmentList = ScreenList<AssignmentSubmission>;

/** Query sent to the list endpoints (cleanParams drops empty / "all") */
export interface SubmissionQuery {
  search: string;
  /** filter key -> chosen value, e.g. { status: 'passed', range: '7' } */
  filters: Record<string, string>;
}

/** Colour only: an answer scored full marks */
export const isCorrect = (x: AttemptAnswer) => x.awarded !== null && x.awarded >= x.maxMarks;

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join('');

export const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "27 Nov 2026" (and "15:32" with time) from an ISO string */
export const formatDate = (iso: string, withTime = false) => {
  if (!iso) {
    return '';
  }
  const d = new Date(iso);
  const day = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return withTime ? `${day}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : day;
};
