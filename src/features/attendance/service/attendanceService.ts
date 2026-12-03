import { ApiError } from '../../../core/api';
import { todayISO } from '../../../core/utils/dateUtils';
import {
  AttendanceReport,
  Actor,
  MarkValue,
  UnmarkedStudent,
} from '../model/attendance.types';

/**
 * true  = sample data kept in memory (no attendance API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           listReports   -> Api.get(ENDPOINTS.ATTENDANCE_REPORTS)
 *           listUnmarked  -> Api.get(ENDPOINTS.ATTENDANCE_UNMARKED, { params: { date } })
 *           markReport    -> Api.put(`${ENDPOINTS.ATTENDANCE_REPORTS}/${id}`, { status, remark })
 *           markManual    -> Api.post(ENDPOINTS.ATTENDANCE_MANUAL, { studentIds, date, status, remark })
 *         and map the server's fields to the types. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const ACTORS: Actor[] = [
  { id: 'a1', name: 'thiru', role: 'Super Admin' },
  { id: 'a2', name: 'Diya Raman', role: 'Admin' },
  { id: 'a3', name: 'Kavin', role: 'OB' },
  { id: 'a4', name: 'Dinesh', role: 'Mentor' },
  { id: 'a5', name: 'R. Kannan', role: 'OB' },
  { id: 'a6', name: 'R. Venkatesh', role: 'Mentor' },
  { id: 'a7', name: 'Meera Subramanian', role: 'Super Admin' },
];

const markerOf = (actorId: string) => {
  const a = ACTORS.find(x => x.id === actorId) ?? ACTORS[0];
  return `${a.name} (${a.role})`;
};

const dayOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

type Student = Omit<UnmarkedStudent, 'id'> & { id: string };

const STUDENTS: Student[] = [
  { id: 's1', name: 'Priya R', code: 'SH2026/FCM/0412', college: 'Fatima College, Madurai', batch: 'SHARP Batch 01' },
  { id: 's2', name: 'Arun Kumar', code: 'SH2026/TCM/0405', college: 'Thiagarajar College', batch: 'SHARP Batch 02' },
  { id: 's3', name: 'Keerthana V', code: 'SH2026/FCM/0422', college: 'Fatima College, Madurai', batch: 'SHARP Batch 01' },
  { id: 's4', name: 'Mohammed Rafi', code: 'SH2026/AMC/0431', college: 'American College', batch: 'SHARP Batch 02' },
  { id: 's5', name: 'Divya Bharathi', code: 'SH2026/LDC/0418', college: 'Lady Doak College', batch: 'SHARP Batch 01' },
  { id: 's6', name: 'Sneha M', code: 'SH2026/LDC/0427', college: 'Lady Doak College', batch: 'SHARP Batch 01' },
  { id: 's7', name: 'Karthik S', code: 'SH2026/MKU/0440', college: 'Madurai Kamaraj University', batch: 'SHARP Batch 02' },
];

let nextId = 1;
const make = (
  s: Student,
  date: string,
  reported: MarkValue,
  status: AttendanceReport['status'],
  markedBy: string,
  remark = '',
): AttendanceReport => ({
  id: `r${nextId++}`,
  studentId: s.id,
  name: s.name,
  code: s.code,
  college: s.college,
  batch: s.batch,
  date,
  reported,
  status,
  markedBy,
  remark,
});

const today = todayISO();
let reports: AttendanceReport[] = [
  make(STUDENTS[0], today, 'present', 'pending', 'Student report'),
  make(STUDENTS[1], today, 'absent', 'pending', 'Student report'),
  make(STUDENTS[5], today, 'present', 'present', 'Diya Raman (Admin)'),
  make(STUDENTS[6], dayOffset(-1), 'absent', 'absent', 'Dinesh (Mentor)', 'Medical reason'),
  make(STUDENTS[0], dayOffset(-1), 'present', 'present', 'Dinesh (Mentor)'),
];
/** Days already marked manually: "studentId|date" */
const manualDone = new Set<string>();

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

const notReady = () => new ApiError('unknown', 'Attendance API is not configured yet.');

export const AttendanceService = {
  /** Staff who can be picked in "Acting as" (API later: Api.get(ENDPOINTS.ATTENDANCE_ACTORS)) */
  listActors(signal?: AbortSignal): Promise<Actor[]> {
    return USE_MOCK ? delay(() => [...ACTORS], signal, 200) : Promise.reject(notReady());
  },

  /** signal first, so it works directly with useApi() */
  listReports(signal?: AbortSignal): Promise<AttendanceReport[]> {
    return USE_MOCK ? delay(() => [...reports], signal, 600) : Promise.reject(notReady());
  },

  /** Students with no report and no manual mark on `date` */
  listUnmarked(signal: AbortSignal | undefined, date: string): Promise<UnmarkedStudent[]> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () =>
        STUDENTS.filter(
          s =>
            !manualDone.has(`${s.id}|${date}`) &&
            !reports.some(r => r.studentId === s.id && r.date === date),
        ),
      signal,
      500,
    );
  },

  /** Approve a student's report as present or absent */
  markReport(id: string, status: MarkValue, actorId: string, remark = ''): Promise<AttendanceReport> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const found = reports.find(r => r.id === id);
      if (!found) {
        throw new ApiError('client', 'Report not found.', 404);
      }
      const updated = { ...found, status, markedBy: markerOf(actorId), remark: remark.trim() };
      reports = reports.map(r => (r.id === id ? updated : r));
      return updated;
    }, undefined, 350);
  },

  /** Mark one or many students on behalf of themselves */
  markManual(
    studentIds: string[],
    date: string,
    status: MarkValue,
    remark: string,
    actorId: string,
  ): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      studentIds.forEach(id => manualDone.add(`${id}|${date}`));
      const added = STUDENTS.filter(s => studentIds.includes(s.id)).map(s =>
        make(s, date, status, status, markerOf(actorId), remark.trim()),
      );
      reports = [...added, ...reports];
    }, undefined, 500);
  },
};
