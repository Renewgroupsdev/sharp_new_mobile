export type SubmissionKind = 'quiz' | 'assessment' | 'assignment';

/** passed / failed = finished and marked, review = long answers still need marks */
export type AttemptStatus = 'passed' | 'failed' | 'review' | 'timedout' | 'progress';

export type AssignmentStatus = 'waiting' | 'under_review' | 'graded';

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
}

export interface Attempt {
  id: string;
  no: number;
  startedAt: string;
  submittedAt: string;
  /** Seconds */
  timeTaken: number;
  status: AttemptStatus;
  answers: AttemptAnswer[];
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
  attempts: Attempt[];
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
  score: number | null;
  outOf: number;
  review: string;
}

/* ---------------- Worked-out numbers (never stored) ---------------- */

export const totalMarks = (a: Attempt) => a.answers.reduce((n, x) => n + x.maxMarks, 0);
export const gotMarks = (a: Attempt) => a.answers.reduce((n, x) => n + (x.awarded ?? 0), 0);
export const percentOf = (a: Attempt) => {
  const t = totalMarks(a);
  return t === 0 ? 0 : Math.round((gotMarks(a) / t) * 100);
};
export const isCorrect = (x: AttemptAnswer) => x.awarded !== null && x.awarded >= x.maxMarks;

/** Status after marking: unmarked long answers keep it in review, otherwise pass or fail */
export const statusAfterMarking = (a: Attempt, passPercent: number): AttemptStatus => {
  if (a.status === 'timedout' || a.status === 'progress') {
    return a.status;
  }
  if (a.answers.some(x => x.long && x.awarded === null)) {
    return 'review';
  }
  return percentOf(a) >= passPercent ? 'passed' : 'failed';
};

export const latestAttempt = (s: StudentAttempts) =>
  [...s.attempts].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];

export const bestPercent = (s: StudentAttempts) => Math.max(0, ...s.attempts.map(percentOf));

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
  const d = new Date(iso);
  const day = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return withTime ? `${day}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : day;
};

export const ATTEMPT_STATUS_OPTIONS: { value: AttemptStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All status' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Not passed' },
  { value: 'review', label: 'Needs review' },
  { value: 'timedout', label: 'Timed out' },
  { value: 'progress', label: 'In progress' },
];

export const ASSIGNMENT_STATUS_OPTIONS: { value: AssignmentStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All status' },
  { value: 'waiting', label: 'Waiting for review' },
  { value: 'under_review', label: 'Under review' },
  { value: 'graded', label: 'Graded' },
];

export type DateRange = 'all' | '7' | '30';
export const DATE_OPTIONS: { value: DateRange; label: string }[] = [
  { value: 'all', label: 'All dates' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
];
