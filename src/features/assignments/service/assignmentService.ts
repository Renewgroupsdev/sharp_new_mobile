import { Api, ApiEnvelope, ListData, unwrap, unwrapFull } from '../../../core/api';
import {
  Assignment,
  AssignmentDetail,
  AssignmentSettings,
  AssignmentSettingsData,
  AssignmentStatus,
  AssignmentStudent,
  SubmissionState,
} from '../model/assignment.types';
import { ListParams, ListResult } from '../model/common.types';
import {
  baseSettingsPayload,
  dateOnly,
  mapBaseSettings,
  mapList,
  mapSchema,
  num,
  RawSettingsSchema,
  str,
  strings,
} from './mappers';

/** Paths without the role prefix: the API client adds `{role_id}/` itself */
const ASSIGNMENTS = 'assignments';
const detailPath = (id: string) => `${ASSIGNMENTS}/${id}`;
const settingsPath = (id: string) => `${ASSIGNMENTS}/${id}/settings`;
const downloadPath = (id: string) => `${ASSIGNMENTS}/${id}/download`;

interface RawAssignment {
  id: string | number;
  title: string;
  course?: string;
  module?: string;
  topic?: string;
  due_date?: string;
  marks?: number;
  min_percent?: number;
  instructions?: string;
  attachment?: { name: string; size_kb?: number; url?: string } | null;
  status: string;
  students_count?: number;
  actions?: string[];
}

interface RawStudent {
  id: string | number;
  name: string;
  code?: string;
  state: string;
  submitted_on?: string | null;
  marks?: number | null;
}

export const mapAssignment = (r: RawAssignment): Assignment => ({
  id: str(r.id),
  title: str(r.title),
  course: str(r.course),
  module: str(r.module),
  topic: str(r.topic),
  dueDate: dateOnly(r.due_date),
  marks: num(r.marks),
  minPercent: num(r.min_percent),
  instructions: str(r.instructions),
  attachment: r.attachment ? { name: str(r.attachment.name), sizeKb: num(r.attachment.size_kb) } : null,
  status: str(r.status) as AssignmentStatus,
  studentsCount: num(r.students_count),
  actions: strings(r.actions),
});

const mapStudent = (s: RawStudent): AssignmentStudent => ({
  id: str(s.id),
  name: str(s.name),
  code: str(s.code),
  state: str(s.state) as SubmissionState,
  submittedOn: s.submitted_on ? dateOnly(s.submitted_on) : null,
  marks: s.marks === null || s.marks === undefined ? null : num(s.marks),
});

export const AssignmentService = {
  /** signal first, so it works directly with useApi(). Search and filters go as query params. */
  async list(signal?: AbortSignal, params: ListParams = {}): Promise<ListResult<Assignment>> {
    const res = await Api.get<ApiEnvelope<ListData<RawAssignment>>>(ASSIGNMENTS, {
      params: { per_page: 100, ...params },
      signal,
    });
    return mapList(res, mapAssignment);
  },

  /** One assignment with its students */
  async detail(signal: AbortSignal | undefined, id: string): Promise<AssignmentDetail> {
    const res = await Api.get<ApiEnvelope<{ item: RawAssignment; students?: RawStudent[]; actions?: string[] }>>(
      detailPath(id),
      { signal },
    );
    const data = unwrap(res);
    return {
      item: mapAssignment(data.item),
      students: (data.students ?? []).map(mapStudent),
      actions: strings(data.actions),
    };
  },

  /** Settings of one assignment. signal first, id second, for useApi(). */
  async getSettings(signal: AbortSignal | undefined, id: string): Promise<AssignmentSettingsData> {
    const res = await Api.get<
      ApiEnvelope<{ values: Record<string, unknown>; schema?: RawSettingsSchema }>
    >(settingsPath(id), { signal });
    const data = unwrap(res);
    return { values: mapBaseSettings(data.values), schema: mapSchema(data.schema) };
  },

  /** Returns the saved values and the server message */
  async saveSettings(
    id: string,
    settings: AssignmentSettings,
  ): Promise<{ values: AssignmentSettings; message: string }> {
    const res = await Api.put<ApiEnvelope<{ values: Record<string, unknown> }>>(settingsPath(id), {
      values: baseSettingsPayload(settings),
    });
    const { data, message } = unwrapFull(res);
    return { values: mapBaseSettings(data.values), message };
  },

  /** Returns the server message ("Assignment deleted.") */
  async remove(id: string): Promise<string> {
    const res = await Api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(detailPath(id));
    return unwrapFull(res).message;
  },

  /** URL of the attached document; the caller opens it */
  async download(id: string): Promise<{ url: string; fileName: string; message: string }> {
    const res = await Api.get<ApiEnvelope<{ url: string; file_name?: string }>>(downloadPath(id));
    const { data, message } = unwrapFull(res);
    return { url: str(data.url), fileName: str(data.file_name), message };
  },
};
