import { ApiEnvelope, ListData, toApiError, unwrapFull, fieldErrors } from '../../../core/api';
import {
  BaseSettings,
  GroupSummary,
  ListResult,
  NumberRule,
  Question,
  QuestionType,
  SettingChoice,
  SettingSwitch,
  SettingsSchema,
} from '../model/common.types';

/** Small helpers that turn the server's snake_case JSON into the app's camelCase models */

export const str = (v: unknown, fallback = ''): string =>
  v === null || v === undefined ? fallback : String(v);

export const num = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** "2026-11-27T15:32:00Z" -> "2026-11-27" (the app formats date-only text) */
export const dateOnly = (v: unknown): string => str(v).slice(0, 10);

export const strings = (v: unknown): string[] => (Array.isArray(v) ? v.map(x => String(x)) : []);

/** Maps a list envelope: items through `map`, stats / filters / tabs / capabilities kept as sent */
export const mapList = <R, T>(res: ApiEnvelope<ListData<R>>, map: (r: R) => T): ListResult<T> => {
  const { data, meta } = unwrapFull(res);
  const items = (data?.items ?? []).map(map);
  return { ...data, items, total: meta?.pagination?.total ?? items.length };
};

/** Text for an error alert: the server message plus the first field error (HTTP 422) */
export const errorText = (e: unknown): string => {
  const err = toApiError(e);
  const first = Object.values(fieldErrors(err)).find(Boolean);
  return first && !err.message.includes(first) ? `${err.message}\n${first}` : err.message;
};

/* ---------------- Groups and questions ---------------- */

export interface RawGroup {
  id: string | number;
  name: string;
  questions?: number;
  marks?: number;
  used_by?: number;
  actions?: string[];
}

export const mapGroup = (g: RawGroup): GroupSummary => ({
  id: str(g.id),
  name: str(g.name),
  questions: num(g.questions),
  marks: num(g.marks),
  usedBy: num(g.used_by),
  actions: strings(g.actions),
});

export interface RawQuestion {
  id: string | number;
  group_id?: string | number;
  group?: string;
  text: string;
  type: string;
  marks?: number;
  image?: string | null;
  options?: { text: string; correct: boolean }[];
  actions?: string[];
}

export const mapQuestion = (q: RawQuestion): Question => ({
  id: str(q.id),
  groupId: str(q.group_id),
  groupName: str(q.group),
  text: str(q.text),
  type: str(q.type) as QuestionType,
  marks: num(q.marks),
  image: q.image ? String(q.image) : undefined,
  options: (q.options ?? []).map(o => ({ text: str(o.text), correct: !!o.correct })),
  actions: strings(q.actions),
});

/* ---------------- Settings ---------------- */

interface RawRule {
  min?: number;
  max?: number;
  label?: string;
  hint?: string;
}

export interface RawSettingsSchema {
  switches?: SettingSwitch[];
  answer_sheet?: SettingChoice[];
  time_per_question?: RawRule;
  questions_per_student?: RawRule;
  groups?: RawGroup[];
  total_marks?: number;
}

export const mapRule = (r: RawRule | undefined, fallback: NumberRule): NumberRule => ({
  min: num(r?.min, fallback.min),
  max: num(r?.max, fallback.max),
  label: r?.label ?? fallback.label,
  hint: r?.hint,
});

export const mapSchema = (s: RawSettingsSchema | undefined | null): SettingsSchema => ({
  switches: (s?.switches ?? []).map(x => ({ key: str(x.key), label: str(x.label) })),
  answerSheet: (s?.answer_sheet ?? []).map(x => ({ value: str(x.value), label: str(x.label) })),
  timePerQuestion: mapRule(s?.time_per_question, { min: 1, max: 999, label: 'Time per question (minutes)' }),
});

/** Every boolean value is a switch; the schema decides which ones are shown */
export const mapBaseSettings = (v: Record<string, unknown> | undefined | null): BaseSettings => {
  const values = v ?? {};
  const switches: Record<string, boolean> = {};
  Object.entries(values).forEach(([k, val]) => {
    if (typeof val === 'boolean') {
      switches[k] = val;
    }
  });
  return {
    timePerQuestion: num(values.time_per_question, 1),
    answerSheet: str(values.answer_sheet),
    switches,
  };
};

export const baseSettingsPayload = (s: BaseSettings): Record<string, unknown> => ({
  ...s.switches,
  time_per_question: s.timePerQuestion,
  answer_sheet: s.answerSheet,
});
