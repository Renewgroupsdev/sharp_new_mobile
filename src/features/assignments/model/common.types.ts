import type { ListData } from '../../../core/api';

/**
 * Types and helpers shared by assignments, assessments and quiz.
 * Everything here mirrors docs/api (A2 list shape, settings `schema` block).
 */

/** Query params sent to a list endpoint (already cleaned: no empty / "all") */
export type ListParams = Record<string, string | number | boolean>;

/** What the user may do on the whole screen (create, edit, delete, export...) */
export type Capabilities = Record<string, boolean>;

/** True when the server listed this action for the row */
export const can = (actions: string[] | undefined | null, action: string) =>
  !!actions && actions.includes(action);

/** A mapped list response plus the total from meta.pagination */
export interface ListResult<T> extends ListData<T> {
  total: number;
}

/* ---------------- Questions and groups ---------------- */

export type QuestionType = 'multiple' | 'single' | 'truefalse' | 'long';

/** Display names of the question types (the filter options themselves come from the server) */
const TYPE_LABELS: Record<string, string> = {
  multiple: 'Multiple choice',
  single: 'Single choice',
  truefalse: 'True / False',
  long: 'Long answer',
};

export const typeLabel = (t: string) => TYPE_LABELS[t] ?? t;

export interface QuestionGroup {
  id: string;
  name: string;
}

export interface QuestionOption {
  text: string;
  correct: boolean;
}

export interface Question {
  id: string;
  groupId: string;
  /** Group name, as sent by the server */
  groupName: string;
  text: string;
  type: QuestionType;
  marks: number;
  /** Optional picture URL from the API */
  image?: string;
  /** Answer choices (multiple / single / true-false), empty for long answers */
  options: QuestionOption[];
  actions: string[];
}

/** A group with the numbers the server computed */
export interface GroupSummary extends QuestionGroup {
  questions: number;
  /** Total marks of its questions */
  marks: number;
  usedBy: number;
  actions: string[];
}

/* ---------------- Settings schema ---------------- */

export interface SettingSwitch {
  key: string;
  label: string;
}

export interface SettingChoice {
  value: string;
  label: string;
}

export interface NumberRule {
  min: number;
  max: number;
  label: string;
  hint?: string;
}

/** What the settings tab can show, as sent by the server for this item */
export interface SettingsSchema {
  switches: SettingSwitch[];
  answerSheet: SettingChoice[];
  timePerQuestion: NumberRule;
}

/** Values every settings screen has. Switch keys are the server's own keys. */
export interface BaseSettings {
  timePerQuestion: number;
  answerSheet: string;
  switches: Record<string, boolean>;
}

export const wholeNumber = (text: string, min: number, max: number) => {
  const n = Number.parseInt(text, 10);
  return Number.isInteger(n) && n >= min && n <= max && String(n) === text.trim() ? n : null;
};

export const rangeMessage = (rule: { min: number; max: number }) =>
  `Enter a whole number from ${rule.min} to ${rule.max}.`;
