import { BaseSettings, GroupSummary, Question, SettingsSchema } from '../../assignments/model/common.types';

export type {
  GroupSummary,
  Question,
  QuestionGroup,
  QuestionOption,
  QuestionType,
} from '../../assignments/model/common.types';
export { typeLabel } from '../../assignments/model/common.types';

export type AssessmentStatus = 'draft' | 'published' | 'closed';

export interface Assessment {
  id: string;
  title: string;
  course: string;
  module: string;
  topic: string;
  /** Pass percent */
  passPercent: number;
  status: AssessmentStatus;
  /** Question groups this assessment draws its questions from */
  groupIds: string[];
  /** Total marks, as computed by the server */
  marks: number;
  /** Number of questions, as computed by the server */
  questions: number;
  /** What this user may do on this row: "view", "delete" */
  actions: string[];
}

/** GET assessments/{id}: the row plus its groups and questions */
export interface AssessmentDetail {
  item: Assessment;
  groups: GroupSummary[];
  questions: Question[];
  actions: string[];
}

/** Assignment-style settings plus the pass percent and the groups this assessment uses */
export interface AssessmentSettings extends BaseSettings {
  passPercent: number;
  groupIds: string[];
}

/** Settings values and the schema (switches, answer-sheet options, limits, groups) from the server */
export interface AssessmentSettingsData {
  values: AssessmentSettings;
  schema: SettingsSchema & {
    /** Groups that can be ticked, with their question count and marks */
    groups: GroupSummary[];
    totalMarks: number;
  };
}

export const initialsOf = (title: string) =>
  title
    .replace(/^(module\s*\d+\s*)?(assessment|assesment)\s*\d*\s*[-:]?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || title.slice(0, 2).toUpperCase();
