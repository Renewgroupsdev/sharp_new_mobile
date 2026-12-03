import { Api, ApiEnvelope, ListData, unwrap, unwrapFull } from '../../../core/api';
import { GroupSummary, ListParams, ListResult, Question } from '../../assignments/model/common.types';
import {
  baseSettingsPayload,
  mapBaseSettings,
  mapGroup,
  mapList,
  mapQuestion,
  mapSchema,
  num,
  RawGroup,
  RawQuestion,
  RawSettingsSchema,
  str,
  strings,
} from '../../assignments/service/mappers';
import {
  Assessment,
  AssessmentDetail,
  AssessmentSettings,
  AssessmentSettingsData,
  AssessmentStatus,
} from '../model/assessment.types';

/** Paths without the role prefix: the API client adds `{role_id}/` itself */
const ASSESSMENTS = 'assessments';
const GROUPS = 'assessment-groups';
const QUESTIONS = 'assessment-questions';
const assessmentPath = (id: string) => `${ASSESSMENTS}/${id}`;
const settingsPath = (id: string) => `${ASSESSMENTS}/${id}/settings`;

interface RawAssessment {
  id: string | number;
  title: string;
  course?: string;
  module?: string;
  topic?: string;
  pass_percent?: number;
  status: string;
  group_ids?: (string | number)[];
  marks?: number;
  questions?: number;
  actions?: string[];
}

const mapAssessment = (r: RawAssessment): Assessment => ({
  id: str(r.id),
  title: str(r.title),
  course: str(r.course),
  module: str(r.module),
  topic: str(r.topic),
  passPercent: num(r.pass_percent),
  status: str(r.status) as AssessmentStatus,
  groupIds: strings(r.group_ids),
  marks: num(r.marks),
  questions: num(r.questions),
  actions: strings(r.actions),
});

const get = <T>(path: string, signal: AbortSignal | undefined, params?: ListParams) =>
  Api.get<ApiEnvelope<T>>(path, { params: params && { per_page: 100, ...params }, signal });

export const AssessmentService = {
  /** signal first, so it works directly with useApi(). Search and filters go as query params. */
  async listAssessments(signal?: AbortSignal, params: ListParams = {}): Promise<ListResult<Assessment>> {
    const res = await get<ListData<RawAssessment>>(ASSESSMENTS, signal, params);
    return mapList(res, mapAssessment);
  },

  async listGroups(signal?: AbortSignal, params: ListParams = {}): Promise<ListResult<GroupSummary>> {
    const res = await get<ListData<RawGroup>>(GROUPS, signal, params);
    return mapList(res, mapGroup);
  },

  /** Question bank. Filters: group, type, search. */
  async listQuestions(signal?: AbortSignal, params: ListParams = {}): Promise<ListResult<Question>> {
    const res = await get<ListData<RawQuestion>>(QUESTIONS, signal, params);
    return mapList(res, mapQuestion);
  },

  /** One assessment with its groups and questions */
  async getAssessment(signal: AbortSignal | undefined, id: string): Promise<AssessmentDetail> {
    const res = await get<{
      item: RawAssessment;
      groups?: RawGroup[];
      questions?: RawQuestion[];
      actions?: string[];
    }>(assessmentPath(id), signal);
    const data = unwrap(res);
    return {
      item: mapAssessment(data.item),
      groups: (data.groups ?? []).map(mapGroup),
      questions: (data.questions ?? []).map(mapQuestion),
      actions: strings(data.actions),
    };
  },

  /** Settings of one assessment. signal first, id second, for useApi(). */
  async getSettings(signal: AbortSignal | undefined, id: string): Promise<AssessmentSettingsData> {
    const res = await get<{
      values: Record<string, unknown>;
      schema?: RawSettingsSchema;
      total_marks?: number;
    }>(settingsPath(id), signal);
    const data = unwrap(res);
    const groups = (data.schema?.groups ?? []).map(mapGroup);
    return {
      values: {
        ...mapBaseSettings(data.values),
        passPercent: num(data.values?.pass_percent, 1),
        groupIds: strings(data.values?.group_ids),
      },
      schema: {
        ...mapSchema(data.schema),
        groups,
        totalMarks: num(data.total_marks ?? data.schema?.total_marks),
      },
    };
  },

  /** Returns the server message */
  async saveSettings(id: string, settings: AssessmentSettings): Promise<string> {
    const res = await Api.put<ApiEnvelope<{ values: Record<string, unknown> }>>(settingsPath(id), {
      values: {
        ...baseSettingsPayload(settings),
        pass_percent: settings.passPercent,
        group_ids: settings.groupIds,
      },
    });
    return unwrapFull(res).message;
  },

  /** Delete calls return the server message ("Assessment deleted."). A 409 throws with its message. */
  async removeAssessment(id: string): Promise<string> {
    return unwrapFull(await Api.delete<ApiEnvelope<unknown>>(assessmentPath(id))).message;
  },

  async removeGroup(id: string): Promise<string> {
    return unwrapFull(await Api.delete<ApiEnvelope<unknown>>(`${GROUPS}/${id}`)).message;
  },

  async removeQuestion(id: string): Promise<string> {
    return unwrapFull(await Api.delete<ApiEnvelope<unknown>>(`${QUESTIONS}/${id}`)).message;
  },
};
