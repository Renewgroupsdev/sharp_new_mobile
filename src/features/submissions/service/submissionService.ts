import { ApiError } from '../../../core/api';
import {
  AssignmentSubmission,
  Attempt,
  AttemptAnswer,
  StudentAttempts,
  statusAfterMarking,
} from '../model/submission.types';

/**
 * true  = sample data kept in memory (no submissions API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           listQuizAttempts       -> Api.get(ENDPOINTS.SUBMISSIONS_QUIZ)
 *           listAssessmentAttempts -> Api.get(ENDPOINTS.SUBMISSIONS_ASSESSMENT)
 *           listAssignments        -> Api.get(ENDPOINTS.SUBMISSIONS_ASSIGNMENT)
 *           markAnswer             -> Api.put(`${ENDPOINTS.SUBMISSIONS}/attempts/${attemptId}/answers/${answerId}`, { marks, feedback })
 *         and map the server's fields to the types. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const mcq = (id: string, question: string, max: number, ok: boolean, picked: string, right: string): AttemptAnswer => ({
  id,
  question,
  long: false,
  maxMarks: max,
  awarded: ok ? max : 0,
  studentAnswer: picked,
  correctAnswer: right,
});

const long = (
  id: string,
  question: string,
  max: number,
  answer: string,
  right: string,
  awarded: number | null,
  feedback?: string,
): AttemptAnswer => ({
  id,
  question,
  long: true,
  maxMarks: max,
  awarded,
  studentAnswer: answer,
  correctAnswer: right,
  feedback,
});

/** Same 6 questions (17 marks) as the quiz; `good` picks how many choice answers are right */
const quizAnswers = (good: number, marked: boolean, answer = 'test'): AttemptAnswer[] => [
  long(
    'a1',
    'Write a short email asking your mentor to move a session to Friday.',
    5,
    answer,
    'Clear subject, polite greeting, reason, requested change, thanks, name. 80 to 120 words.',
    marked ? 4 : null,
    marked ? 'Good structure.' : undefined,
  ),
  long(
    'a2',
    'Name one thing to avoid in a professional email.',
    2,
    answer,
    'Avoid emojis, friendly tones. Keywords: slang, emoji, all caps, rude',
    marked ? 2 : null,
  ),
  mcq('a3', 'How long should a self-introduction be?', 3, good >= 1, good >= 1 ? 'About 30 to 60 seconds' : 'One word', 'About 30 to 60 seconds'),
  mcq('a4', 'Which body language shows confidence?', 3, good >= 2, good >= 2 ? 'Eye contact and a steady voice' : 'Crossed arms', 'Eye contact and a steady voice'),
  mcq('a5', 'What should an email subject line be?', 2, good >= 3, good >= 3 ? 'Short and clear' : 'Empty', 'Short and clear'),
  mcq('a6', 'Who should you thank at the end of a talk?', 2, good >= 4, good >= 4 ? 'The audience' : 'Nobody', 'The audience'),
];

const webAnswers = (good: number): AttemptAnswer[] => [
  mcq('a1', 'Which tag holds the main page heading?', 2, good >= 1, good >= 1 ? '<h1>' : '<p>', '<h1>'),
  mcq('a2', 'HTML stands for Hyper Text Markup Language.', 2, good >= 2, good >= 2 ? 'True' : 'False', 'True'),
  mcq('a3', 'Which tag runs JavaScript in HTML?', 2, good >= 3, good >= 3 ? '<script>' : '<code>', '<script>'),
];

const attempt = (
  id: string,
  no: number,
  submittedAt: string,
  timeTaken: number,
  answers: AttemptAnswer[],
  status: Attempt['status'],
): Attempt => {
  const end = new Date(submittedAt).getTime();
  const base = { id, no, submittedAt, timeTaken, answers, status };
  return {
    ...base,
    startedAt: new Date(end - timeTaken * 1000 - 20000).toISOString().slice(0, 19),
    status: status === 'timedout' || status === 'progress' ? status : statusAfterMarking(base as Attempt, 60),
  };
};

const quizPass = 60;

let quizRows: StudentAttempts[] = [
  {
    id: 's1',
    student: 'Keerthana V',
    code: 'SH2026/FCM/0422',
    title: 'Module 1 Quiz: Introductions',
    course: 'Professional Communication Skills',
    passPercent: quizPass,
    attempts: [
      attempt('t1', 1, '2026-11-25T10:12:00', 410, quizAnswers(1, true), 'failed'),
      attempt('t2', 2, '2026-11-26T09:40:00', 300, quizAnswers(2, true), 'failed'),
      attempt('t3', 3, '2026-11-26T16:05:00', 250, quizAnswers(2, true), 'failed'),
      attempt('t4', 4, '2026-11-27T11:20:00', 190, quizAnswers(3, true), 'passed'),
      attempt('t5', 5, '2026-11-27T15:34:00', 165, quizAnswers(3, false), 'review'),
    ],
  },
  {
    id: 's2',
    student: 'Priya R',
    code: 'SH2026/FCM/0412',
    title: 'Module 1 Quiz: Introductions',
    course: 'Professional Communication Skills',
    passPercent: quizPass,
    attempts: [
      attempt('t6', 1, '2026-11-20T10:00:00', 520, quizAnswers(2, true, 'Hello mentor, can we move Friday?'), 'failed'),
      attempt('t7', 2, '2026-11-21T10:30:00', 480, quizAnswers(3, true, 'Hello mentor, please move to Friday.'), 'passed'),
      attempt('t8', 3, '2026-11-22T14:10:00', 400, quizAnswers(3, true, 'Dear mentor, may we move the session to Friday?'), 'passed'),
      attempt('t9', 4, '2026-11-23T12:03:00', 350, quizAnswers(4, true, 'Dear mentor, may we move the session to Friday? Thanks, Priya'), 'passed'),
    ],
  },
  {
    id: 's3',
    student: 'Arjun M',
    code: 'SH2026/FCM/0431',
    title: 'Module 1 Quiz: Introductions',
    course: 'Professional Communication Skills',
    passPercent: quizPass,
    attempts: [attempt('t10', 1, '2026-12-01T09:15:00', 900, quizAnswers(0, false, ''), 'timedout')],
  },
];

let assessmentRows: StudentAttempts[] = [
  {
    id: 's4',
    student: 'Priya R',
    code: 'SH2026/FCM/0412',
    title: 'Assessment 1 - HTML basics',
    course: 'HTML5, CSS3 and JavaScript Foundations',
    passPercent: 60,
    attempts: [attempt('t11', 1, '2026-11-27T17:18:00', 240, webAnswers(3), 'passed')],
  },
  {
    id: 's5',
    student: 'Keerthana V',
    code: 'SH2026/FCM/0422',
    title: 'Assessment 1 - HTML basics',
    course: 'HTML5, CSS3 and JavaScript Foundations',
    passPercent: 60,
    attempts: [attempt('t12', 1, '2026-11-28T11:02:00', 200, webAnswers(1), 'failed')],
  },
];

let assignmentRows: AssignmentSubmission[] = [
  {
    id: 'as1',
    student: 'Priya R',
    code: 'SH2026/FCM/0412',
    version: 2,
    assignment: 'Assignment 1: Record your introduction',
    course: 'Professional Communication Skills',
    due: '2026-11-30T23:59:00',
    submitted: '2026-11-26T18:20:00',
    status: 'graded',
    score: 15,
    outOf: 20,
    review: 'good',
  },
  {
    id: 'as2',
    student: 'Keerthana V',
    code: 'SH2026/FCM/0422',
    version: 1,
    assignment: 'Assignment 1: Record your introduction',
    course: 'Professional Communication Skills',
    due: '2026-11-30T23:59:00',
    submitted: '2026-11-29T20:45:00',
    status: 'waiting',
    score: null,
    outOf: 20,
    review: '',
  },
  {
    id: 'as3',
    student: 'Arjun M',
    code: 'SH2026/FCM/0431',
    version: 1,
    assignment: 'Assignment 2: Mock interview',
    course: 'Leadership Basics',
    due: '2026-12-05T23:59:00',
    submitted: '2026-12-02T10:10:00',
    status: 'under_review',
    score: null,
    outOf: 25,
    review: '',
  },
];

const delay = <T>(value: () => T, signal?: AbortSignal, ms = 450) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        resolve(value());
      } catch (e) {
        reject(e);
      }
    }, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

const notReady = () => new ApiError('unknown', 'Submissions API is not configured yet.');

export const SubmissionService = {
  /** signal first, so it works directly with useApi() */
  listQuizAttempts(signal?: AbortSignal): Promise<StudentAttempts[]> {
    return USE_MOCK ? delay(() => [...quizRows], signal, 600) : Promise.reject(notReady());
  },

  listAssessmentAttempts(signal?: AbortSignal): Promise<StudentAttempts[]> {
    return USE_MOCK ? delay(() => [...assessmentRows], signal, 500) : Promise.reject(notReady());
  },

  listAssignments(signal?: AbortSignal): Promise<AssignmentSubmission[]> {
    return USE_MOCK ? delay(() => [...assignmentRows], signal, 500) : Promise.reject(notReady());
  },

  /** Marks one long answer; the attempt status is worked out again. Returns the updated student row. */
  markAnswer(
    kind: 'quiz' | 'assessment',
    rowId: string,
    attemptId: string,
    answerId: string,
    marks: number,
    feedback: string,
  ): Promise<StudentAttempts> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        const rows = kind === 'quiz' ? quizRows : assessmentRows;
        const row = rows.find(r => r.id === rowId);
        const old = row?.attempts.find(a => a.id === attemptId);
        const target = old?.answers.find(x => x.id === answerId);
        if (!row || !old || !target) {
          throw new ApiError('client', 'Answer not found.', 404);
        }
        if (marks < 0 || marks > target.maxMarks) {
          throw new ApiError('client', `Marks must be from 0 to ${target.maxMarks}.`);
        }
        const answers = old.answers.map(x =>
          x.id === answerId ? { ...x, awarded: marks, feedback: feedback.trim() || undefined } : x,
        );
        const next: Attempt = { ...old, answers };
        next.status = statusAfterMarking(next, row.passPercent);
        const updated = { ...row, attempts: row.attempts.map(a => (a.id === attemptId ? next : a)) };
        if (kind === 'quiz') {
          quizRows = quizRows.map(r => (r.id === rowId ? updated : r));
        } else {
          assessmentRows = assessmentRows.map(r => (r.id === rowId ? updated : r));
        }
        return updated;
      },
      undefined,
      500,
    );
  },
};
