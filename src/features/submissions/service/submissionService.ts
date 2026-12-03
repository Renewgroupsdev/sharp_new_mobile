import { Api, ApiEnvelope, ListData, cleanParams, unwrap } from '../../../core/api';
import {
  AssignmentList,
  AssignmentStatus,
  AssignmentSubmission,
  Attempt,
  AttemptAnswer,
  AttemptDetail,
  AttemptList,
  AttemptStatus,
  ScreenList,
  StudentAttempts,
  SubmissionQuery,
} from '../model/submission.types';

/** Paths WITHOUT the role prefix: the API client adds `{role_id}/` */
const SUBMISSIONS_QUIZ = 'submissions/quizzes';
const SUBMISSIONS_ASSESSMENT = 'submissions/assessments';
const SUBMISSIONS_ASSIGNMENT = 'submissions/assignments';
const SUBMISSIONS_ATTEMPT = 'submissions/attempts';

/* ---------------- Server shapes (snake_case) ---------------- */

interface ApiAttempt {
  id: string;
  no: number;
  submitted_at: string;
  percent: number;
  status: AttemptStatus;
  actions?: string[];
}

interface ApiStudentRow {
  id: string;
  student: string;
  code: string;
  avatar_url?: string | null;
  title: string;
  course: string;
  pass_percent: number;
  attempts_count: number;
  best_percent: number;
  last_attempt_at: string;
  status: AttemptStatus;
  status_label?: string;
  attempts?: ApiAttempt[];
  actions?: string[];
}

interface ApiAnswer {
  id: string;
  question: string;
  long?: boolean;
  max_marks: number;
  awarded: number | null;
  student_answer?: string | null;
  correct_answer?: string | null;
  feedback?: string | null;
  actions?: string[];
}

interface ApiAttemptDetail {
  id: string;
  no: number;
  student: string;
  code: string;
  title: string;
  pass_percent: number;
  marks: number;
  total_marks: number;
  percent: number;
  time_taken_seconds: number;
  started_at: string;
  submitted_at: string;
  status: AttemptStatus;
  correct: number;
  wrong: number;
  answers?: ApiAnswer[];
}

interface ApiAssignmentRow {
  id: string;
  student: string;
  code: string;
  avatar_url?: string | null;
  version: number;
  assignment: string;
  course: string;
  due: string;
  submitted: string;
  status: AssignmentStatus;
  status_label?: string;
  score: number | null;
  out_of: number;
  review?: string | null;
  actions?: string[];
}

/* ---------------- Mappers ---------------- */

const mapAttempt = (a: ApiAttempt): Attempt => ({
  id: a.id,
  no: a.no,
  submittedAt: a.submitted_at,
  percent: a.percent,
  status: a.status,
  actions: a.actions ?? [],
});

const mapStudent = (r: ApiStudentRow): StudentAttempts => ({
  id: r.id,
  student: r.student,
  code: r.code,
  avatar: r.avatar_url ?? undefined,
  title: r.title,
  course: r.course,
  passPercent: r.pass_percent,
  attemptsCount: r.attempts_count,
  bestPercent: r.best_percent,
  lastAttemptAt: r.last_attempt_at,
  status: r.status,
  statusLabel: r.status_label ?? '',
  attempts: (r.attempts ?? []).map(mapAttempt),
  actions: r.actions ?? [],
});

const mapAnswer = (a: ApiAnswer): AttemptAnswer => ({
  id: a.id,
  question: a.question,
  long: !!a.long,
  maxMarks: a.max_marks,
  awarded: a.awarded ?? null,
  studentAnswer: a.student_answer ?? '',
  correctAnswer: a.correct_answer ?? '',
  feedback: a.feedback ?? undefined,
  actions: a.actions ?? [],
});

const mapDetail = (d: ApiAttemptDetail): AttemptDetail => ({
  id: d.id,
  no: d.no,
  student: d.student,
  code: d.code,
  title: d.title,
  passPercent: d.pass_percent,
  marks: d.marks,
  totalMarks: d.total_marks,
  percent: d.percent,
  timeTaken: d.time_taken_seconds,
  startedAt: d.started_at,
  submittedAt: d.submitted_at,
  status: d.status,
  correct: d.correct,
  wrong: d.wrong,
  answers: (d.answers ?? []).map(mapAnswer),
});

const mapAssignment = (r: ApiAssignmentRow): AssignmentSubmission => ({
  id: r.id,
  student: r.student,
  code: r.code,
  avatar: r.avatar_url ?? undefined,
  version: r.version,
  assignment: r.assignment,
  course: r.course,
  due: r.due,
  submitted: r.submitted,
  status: r.status,
  statusLabel: r.status_label ?? '',
  score: r.score ?? null,
  outOf: r.out_of,
  review: r.review ?? '',
  actions: r.actions ?? [],
});

const mapList = <S, T>(data: ListData<S>, map: (s: S) => T): ScreenList<T> => ({
  items: (data?.items ?? []).map(map),
  stats: data?.stats ?? [],
  filters: data?.filters ?? [],
  tabs: data?.tabs ?? [],
  capabilities: data?.capabilities ?? {},
});

const toParams = (q: SubmissionQuery) =>
  cleanParams({ per_page: 100, search: q.search.trim(), ...q.filters });

export const SubmissionService = {
  /** Quiz or assessment students with their attempts. signal first, so it works with useApi() */
  async listAttempts(
    signal: AbortSignal | undefined,
    kind: 'quiz' | 'assessment',
    query: SubmissionQuery,
  ): Promise<AttemptList> {
    const res = await Api.get<ApiEnvelope<ListData<ApiStudentRow>>>(
      kind === 'quiz' ? SUBMISSIONS_QUIZ : SUBMISSIONS_ASSESSMENT,
      { params: toParams(query), signal },
    );
    return { ...mapList(unwrap(res), mapStudent), kind };
  },

  async listAssignments(signal: AbortSignal | undefined, query: SubmissionQuery): Promise<AssignmentList> {
    const res = await Api.get<ApiEnvelope<ListData<ApiAssignmentRow>>>(SUBMISSIONS_ASSIGNMENT, {
      params: toParams(query),
      signal,
    });
    return mapList(unwrap(res), mapAssignment);
  },

  /** Attempt sheet: every question, the answer, marks. */
  async getAttempt(signal: AbortSignal | undefined, attemptId: string): Promise<AttemptDetail> {
    const res = await Api.get<ApiEnvelope<{ item: ApiAttemptDetail }>>(`${SUBMISSIONS_ATTEMPT}/${attemptId}`, {
      signal,
    });
    return mapDetail(unwrap(res).item);
  },

  /** Marks one long answer. The server returns the attempt with marks, percent and status worked out. */
  async markAnswer(
    attemptId: string,
    answerId: string,
    marks: number,
    feedback: string,
  ): Promise<{ attempt: AttemptDetail; message: string }> {
    const res = await Api.post<ApiEnvelope<{ item: ApiAttemptDetail }>>(
      `${SUBMISSIONS_ATTEMPT}/${attemptId}/answers/${answerId}/mark`,
      { marks, feedback: feedback.trim() },
    );
    return { attempt: mapDetail(unwrap(res).item), message: res.message };
  },
};
