import { Api, ApiEnvelope, ListData, cleanParams, unwrap } from '../../../core/api';
import {
  Actor,
  ActorList,
  AttendanceQuery,
  AttendanceReport,
  AttendanceStatus,
  MarkValue,
  ScreenList,
  UnmarkedStudent,
} from '../model/attendance.types';

/** Paths WITHOUT the role prefix: the API client adds `{role_id}/` */
const ATTENDANCE_REPORTS = 'attendance/reports';
const ATTENDANCE_REPORTS_BULK = 'attendance/reports/bulk-mark';
const ATTENDANCE_UNMARKED = 'attendance/unmarked';
const ATTENDANCE_MANUAL = 'attendance/manual';
const ATTENDANCE_ACTORS = 'attendance/actors';
const ATTENDANCE_REASONS = 'attendance/reasons';

/* ---------------- Server shapes (snake_case) ---------------- */

interface ApiReport {
  id: string;
  student_id: string;
  name: string;
  code: string;
  college: string;
  batch: string;
  date: string;
  reported: MarkValue;
  status: AttendanceStatus;
  marked_by?: string | null;
  remark?: string | null;
  actions?: string[];
}

interface ApiUnmarked {
  id: string;
  name: string;
  code: string;
  college: string;
  batch: string;
  actions?: string[];
}

interface ApiActor {
  id: string;
  name: string;
  role: string;
  label?: string;
}

/* ---------------- Mappers ---------------- */

const mapReport = (r: ApiReport): AttendanceReport => ({
  id: r.id,
  studentId: r.student_id,
  name: r.name,
  code: r.code,
  college: r.college,
  batch: r.batch,
  date: r.date,
  reported: r.reported,
  status: r.status,
  markedBy: r.marked_by ?? '',
  remark: r.remark ?? '',
  actions: r.actions ?? [],
});

const mapUnmarked = (s: ApiUnmarked): UnmarkedStudent => ({
  id: s.id,
  name: s.name,
  code: s.code,
  college: s.college,
  batch: s.batch,
  actions: s.actions ?? [],
});

const mapActor = (a: ApiActor): Actor => ({
  id: a.id,
  name: a.name,
  role: a.role,
  label: a.label ?? `${a.name} — ${a.role}`,
});

const mapList = <S, T>(data: ListData<S>, map: (s: S) => T): ScreenList<T> => ({
  items: (data?.items ?? []).map(map),
  stats: data?.stats ?? [],
  filters: data?.filters ?? [],
  tabs: data?.tabs ?? [],
  capabilities: data?.capabilities ?? {},
});

const toParams = (q: AttendanceQuery, extra: Record<string, string> = {}) =>
  cleanParams({ per_page: 100, search: q.search.trim(), ...q.filters, ...extra });

export const AttendanceService = {
  /** Staff who can be picked in "Acting as". signal first, so it works with useApi() */
  async listActors(signal?: AbortSignal): Promise<ActorList> {
    const res = await Api.get<ApiEnvelope<{ items: ApiActor[]; default_id?: string | null }>>(ATTENDANCE_ACTORS, {
      signal,
    });
    const data = unwrap(res);
    const items = (data?.items ?? []).map(mapActor);
    return { items, defaultId: data?.default_id ?? items[0]?.id ?? '' };
  },

  /** Quick reasons for the remark box */
  async listReasons(signal?: AbortSignal): Promise<string[]> {
    const res = await Api.get<ApiEnvelope<{ items: string[] }>>(ATTENDANCE_REASONS, { signal });
    return unwrap(res)?.items ?? [];
  },

  async listReports(signal: AbortSignal | undefined, query: AttendanceQuery): Promise<ScreenList<AttendanceReport>> {
    const res = await Api.get<ApiEnvelope<ListData<ApiReport>>>(ATTENDANCE_REPORTS, {
      params: toParams(query),
      signal,
    });
    return mapList(unwrap(res), mapReport);
  },

  /** Students with no report and no manual mark on `date` */
  async listUnmarked(
    signal: AbortSignal | undefined,
    date: string,
    query: AttendanceQuery,
  ): Promise<ScreenList<UnmarkedStudent>> {
    const res = await Api.get<ApiEnvelope<ListData<ApiUnmarked>>>(ATTENDANCE_UNMARKED, {
      params: toParams(query, { date }),
      signal,
    });
    return mapList(unwrap(res), mapUnmarked);
  },

  /** Approve a student's report as present or absent */
  async markReport(
    id: string,
    status: MarkValue,
    actorId: string,
    remark = '',
  ): Promise<{ report: AttendanceReport; message: string }> {
    const res = await Api.post<ApiEnvelope<{ item: ApiReport }>>(`${ATTENDANCE_REPORTS}/${id}/mark`, {
      status,
      actor_id: actorId,
      remark: remark.trim(),
    });
    return { report: mapReport(unwrap(res).item), message: res.message };
  },

  /** Approve many reports at once */
  async bulkMarkReports(
    ids: string[],
    status: MarkValue,
    actorId: string,
    remark = '',
  ): Promise<{ updated: number; message: string }> {
    const res = await Api.post<ApiEnvelope<{ updated: number }>>(ATTENDANCE_REPORTS_BULK, {
      ids,
      status,
      actor_id: actorId,
      remark: remark.trim(),
    });
    return { updated: unwrap(res).updated, message: res.message };
  },

  /** Mark one or many students who sent no report */
  async markManual(
    studentIds: string[],
    date: string,
    status: MarkValue,
    remark: string,
    actorId: string,
  ): Promise<{ created: number; message: string }> {
    const res = await Api.post<ApiEnvelope<{ created: number }>>(ATTENDANCE_MANUAL, {
      date,
      student_ids: studentIds,
      status,
      actor_id: actorId,
      remark: remark.trim(),
    });
    return { created: unwrap(res).created, message: res.message };
  },
};
