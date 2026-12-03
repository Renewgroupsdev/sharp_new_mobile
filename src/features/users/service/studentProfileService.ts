import { Api, ApiEnvelope, StatDef, unwrap } from '../../../core/api';
import {
  AttendanceSummary,
  LearningCourse,
  LearningData,
  StudentCertificate,
} from '../model/studentProfile.types';

// Paths WITHOUT the role prefix: the API client adds `{role_id}/`.
const USERS = 'users';
const learningPath = (userId: string) => `${USERS}/${userId}/learning`;
const attendancePath = (userId: string) => `${USERS}/${userId}/attendance`;
const certificatesPath = (userId: string) => `${USERS}/${userId}/certificates`;

interface RawLearning {
  items?: {
    id: string | number;
    title?: string;
    status?: string;
    progress?: number;
    materials_completed?: number;
    last_accessed?: string | null;
    modules?: { id: string | number; title?: string; done?: number; total?: number }[];
  }[];
  stats?: StatDef[];
}

interface RawAttendance {
  summary?: { days?: number; present?: number; absent?: number; percent?: number };
  items?: { date: string; status: string; marked_by?: string | null }[];
}

interface RawCertificates {
  items?: {
    id: string | number;
    course?: string;
    score?: number | null;
    attendance?: number | null;
    course_status?: string;
    progress?: number;
    certificate_status?: string;
    number?: string | null;
    issued_on?: string | null;
    qr_link?: string | null;
    actions?: string[] | null;
  }[];
}

export const StudentProfileService = {
  /** signal first, so it works with useApi(); userId is the 2nd argument */
  async learning(signal: AbortSignal | undefined, userId: string): Promise<LearningData> {
    const data = unwrap(await Api.get<ApiEnvelope<RawLearning>>(learningPath(userId), { signal }));
    const courses: LearningCourse[] = (data.items ?? []).map(c => ({
      id: String(c.id),
      title: c.title ?? '',
      status: c.status === 'completed' ? 'completed' : 'in_progress',
      progress: c.progress ?? 0,
      materialsCompleted: c.materials_completed ?? 0,
      lastAccessed: c.last_accessed ?? null,
      modules: (c.modules ?? []).map(m => ({
        id: String(m.id),
        title: m.title ?? '',
        done: m.done ?? 0,
        total: m.total ?? 0,
      })),
    }));
    return { courses, stats: data.stats ?? [] };
  },

  async attendance(signal: AbortSignal | undefined, userId: string): Promise<AttendanceSummary> {
    const data = unwrap(await Api.get<ApiEnvelope<RawAttendance>>(attendancePath(userId), { signal }));
    return {
      days: data.summary?.days ?? 0,
      present: data.summary?.present ?? 0,
      absent: data.summary?.absent ?? 0,
      percent: data.summary?.percent ?? 0,
      records: (data.items ?? []).map(r => ({
        date: r.date,
        status: r.status === 'absent' ? 'absent' : 'present',
        markedBy: r.marked_by ?? '',
      })),
    };
  },

  async certificates(signal: AbortSignal | undefined, userId: string): Promise<StudentCertificate[]> {
    const data = unwrap(
      await Api.get<ApiEnvelope<RawCertificates>>(certificatesPath(userId), { signal }),
    );
    return (data.items ?? []).map(c => ({
      id: String(c.id),
      course: c.course ?? '',
      score: c.score ?? null,
      attendance: c.attendance ?? null,
      courseStatus: c.course_status === 'completed' ? 'completed' : 'in_progress',
      progress: c.progress ?? 0,
      certificateStatus: c.certificate_status === 'issued' ? 'issued' : 'not_issued',
      number: c.number ?? null,
      issuedOn: c.issued_on ?? null,
      qrLink: c.qr_link ?? '',
      actions: c.actions ?? [],
    }));
  },
};
