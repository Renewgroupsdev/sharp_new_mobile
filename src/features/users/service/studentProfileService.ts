import { ApiError } from '../../../core/api';
import {
  AttendanceSummary,
  LearningCourse,
  StudentCertificate,
} from '../model/studentProfile.types';

/**
 * true  = sample data (no student-profile API yet)
 * false = real API. Replace each mock branch with an Api call, e.g.
 *           learning     -> Api.get(`${ENDPOINTS.USERS}/${userId}/learning`)
 *           attendance   -> Api.get(`${ENDPOINTS.USERS}/${userId}/attendance`)
 *           certificates -> Api.get(`${ENDPOINTS.USERS}/${userId}/certificates`)
 *         and map the server's fields to the types in model/studentProfile.types.ts.
 *         The same sample is returned for every student for now.
 */
const USE_MOCK = true;

const delay = <T>(value: () => T, signal?: AbortSignal, ms = 450) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => resolve(value()), ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

const notReady = () => new ApiError('unknown', 'Student profile API is not configured yet.');

const VERIFY_URL = 'https://sharp.example.com/verify';

const COURSES: LearningCourse[] = [
  {
    id: 'co1',
    title: 'Professional Communication Skills',
    status: 'in_progress',
    progress: 50,
    materialsCompleted: 3,
    lastAccessed: '2026-11-27T05:30:00',
    modules: [
      { id: 'm1', title: 'Introductions and first impressions', done: 3, total: 3 },
      { id: 'm2', title: 'Professional writing', done: 0, total: 3 },
    ],
  },
  {
    id: 'co2',
    title: 'Leadership Basics',
    status: 'completed',
    progress: 100,
    materialsCompleted: 1,
    lastAccessed: '2026-11-27T05:30:00',
    modules: [{ id: 'm3', title: 'Leading a small team', done: 1, total: 1 }],
  },
];

const ATTENDANCE: AttendanceSummary = {
  days: 7,
  present: 6,
  absent: 1,
  percent: 86,
  records: [
    { date: '2026-12-02', status: 'present', markedBy: 'Student report' },
    { date: '2026-12-01', status: 'present', markedBy: 'Dinesh (Mentor)' },
    { date: '2026-11-30', status: 'present', markedBy: 'Student report' },
    { date: '2026-11-29', status: 'absent', markedBy: 'Diya Raman (Admin)' },
    { date: '2026-11-28', status: 'present', markedBy: 'Student report' },
    { date: '2026-11-27', status: 'present', markedBy: 'Student report' },
    { date: '2026-11-26', status: 'present', markedBy: 'Student report' },
  ],
};

const CERTIFICATES: StudentCertificate[] = [
  {
    id: 'ce1',
    course: 'Professional Communication Skills',
    score: null,
    attendance: null,
    courseStatus: 'in_progress',
    progress: 50,
    certificateStatus: 'not_issued',
    number: null,
    issuedOn: null,
    qrLink: `${VERIFY_URL}/course/co1`,
  },
  {
    id: 'ce2',
    course: 'Leadership Basics',
    score: null,
    attendance: 5,
    courseStatus: 'completed',
    progress: 100,
    certificateStatus: 'issued',
    number: 'SHARP-2026-00018',
    issuedOn: '2026-11-27',
    qrLink: `${VERIFY_URL}/SHARP-2026-00018`,
  },
];

export const StudentProfileService = {
  /** signal first, so it works with useApi(); userId is the 2nd argument */
  learning(signal: AbortSignal | undefined, _userId: string): Promise<LearningCourse[]> {
    return USE_MOCK ? delay(() => COURSES, signal) : Promise.reject(notReady());
  },

  attendance(signal: AbortSignal | undefined, _userId: string): Promise<AttendanceSummary> {
    return USE_MOCK ? delay(() => ATTENDANCE, signal) : Promise.reject(notReady());
  },

  certificates(signal: AbortSignal | undefined, _userId: string): Promise<StudentCertificate[]> {
    return USE_MOCK ? delay(() => CERTIFICATES, signal) : Promise.reject(notReady());
  },
};
