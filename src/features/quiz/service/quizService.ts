import { Api, ApiEnvelope, ListData, unwrap, unwrapFull } from '../../../core/api';
import { GroupSummary, ListParams, ListResult, Question } from '../../assignments/model/common.types';
import {
  baseSettingsPayload,
  mapBaseSettings,
  mapGroup,
  mapList,
  mapQuestion,
  mapRule,
  mapSchema,
  num,
  RawGroup,
  RawQuestion,
  RawSettingsSchema,
  str,
  strings,
} from '../../assignments/service/mappers';
import {
  Quiz,
  QuizDetail,
  QuizSettings,
  QuizSettingsData,
  QuizStatus,
} from '../model/quiz.types';

/** Paths without the role prefix: the API client adds `{role_id}/` itself */
const QUIZS = 'quizzes';
const GROUPS = 'quiz-groups';
const QUESTIONS = 'quiz-questions';
const quizPath = (id: string) => `${QUIZS}/${id}`;
const settingsPath = (id: string) => `${QUIZS}/${id}/settings`;

interface RawQuiz {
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

const mapQuiz = (r: RawQuiz): Quiz => ({
  id: str(r.id),
  title: str(r.title),
  course: str(r.course),
  module: str(r.module),
  topic: str(r.topic),
  passPercent: num(r.pass_percent),
  status: str(r.status) as QuizStatus,
  groupIds: strings(r.group_ids),
  marks: num(r.marks),
  questions: num(r.questions),
  actions: strings(r.actions),
});

const get = <T>(path: string, signal: AbortSignal | undefined, params?: ListParams) =>
  Api.get<ApiEnvelope<T>>(path, { params: params && { per_page: 100, ...params }, signal });

export const QuizService = {
  /** signal first, so it works directly with useApi(). Search and filters go as query params. */
  async listQuizzes(signal?: AbortSignal, params: ListParams = {}): Promise<ListResult<Quiz>> {
    const res = await get<ListData<RawQuiz>>(QUIZS, signal, params);
    return mapList(res, mapQuiz);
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

  /** One quiz with its groups and questions */
  async getQuiz(signal: AbortSignal | undefined, id: string): Promise<QuizDetail> {
    const res = await get<{
      item: RawQuiz;
      groups?: RawGroup[];
      questions?: RawQuestion[];
      actions?: string[];
    }>(quizPath(id), signal);
    const data = unwrap(res);
    return {
      item: mapQuiz(data.item),
      groups: (data.groups ?? []).map(mapGroup),
      questions: (data.questions ?? []).map(mapQuestion),
      actions: strings(data.actions),
    };
  },

  /** Settings of one quiz. signal first, id second, for useApi(). */
  async getSettings(signal: AbortSignal | undefined, id: string): Promise<QuizSettingsData> {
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
        questionsPerStudent: num(data.values?.questions_per_student),
        groupIds: strings(data.values?.group_ids),
      },
      schema: {
        ...mapSchema(data.schema),
        groups,
        totalMarks: num(data.total_marks ?? data.schema?.total_marks),
        questionsPerStudent: mapRule(data.schema?.questions_per_student, {
          min: 0,
          max: 999,
          label: 'Questions per student',
        }),
      },
    };
  },

  /** Returns the server message */
  async saveSettings(id: string, settings: QuizSettings): Promise<string> {
    const res = await Api.put<ApiEnvelope<{ values: Record<string, unknown> }>>(settingsPath(id), {
      values: {
        ...baseSettingsPayload(settings),
        pass_percent: settings.passPercent,
        questions_per_student: settings.questionsPerStudent,
        group_ids: settings.groupIds,
      },
    });
    return unwrapFull(res).message;
  },

  /** Delete calls return the server message ("Quiz deleted."). A 409 throws with its message. */
  async removeQuiz(id: string): Promise<string> {
    return unwrapFull(await Api.delete<ApiEnvelope<unknown>>(quizPath(id))).message;
  },

  async removeGroup(id: string): Promise<string> {
    return unwrapFull(await Api.delete<ApiEnvelope<unknown>>(`${GROUPS}/${id}`)).message;
  },

  async removeQuestion(id: string): Promise<string> {
    return unwrapFull(await Api.delete<ApiEnvelope<unknown>>(`${QUESTIONS}/${id}`)).message;
  },
};
