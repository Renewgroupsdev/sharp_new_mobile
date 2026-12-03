import { BaseSettings, GroupSummary, NumberRule, Question, SettingsSchema } from '../../assignments/model/common.types';

export type {
  GroupSummary,
  Question,
  QuestionGroup,
  QuestionOption,
  QuestionType,
} from '../../assignments/model/common.types';
export { typeLabel } from '../../assignments/model/common.types';

export type QuizStatus = 'draft' | 'published' | 'closed';

export interface Quiz {
  id: string;
  title: string;
  course: string;
  module: string;
  topic: string;
  /** Pass percent */
  passPercent: number;
  status: QuizStatus;
  /** Question groups this quiz draws its questions from */
  groupIds: string[];
  /** Total marks, as computed by the server */
  marks: number;
  /** Number of questions, as computed by the server */
  questions: number;
  /** What this user may do on this row: "view", "delete" */
  actions: string[];
}

/** GET quizzes/{id}: the row plus its groups and questions */
export interface QuizDetail {
  item: Quiz;
  groups: GroupSummary[];
  questions: Question[];
  actions: string[];
}

/** Assignment-style settings plus the pass percent and the groups this quiz uses */
export interface QuizSettings extends BaseSettings {
  passPercent: number;
  /** Questions each student gets (a different random list). 0 = everyone gets all questions. */
  questionsPerStudent: number;
  groupIds: string[];
}

/** Settings values and the schema (switches, answer-sheet options, limits, groups) from the server */
export interface QuizSettingsData {
  values: QuizSettings;
  schema: SettingsSchema & {
    /** Groups that can be ticked, with their question count and marks */
    groups: GroupSummary[];
    totalMarks: number;
    questionsPerStudent: NumberRule;
  };
}

export const initialsOf = (title: string) =>
  title
    .replace(/^(module\s*\d+\s*)?(quiz|assesment)\s*\d*\s*[-:]?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || title.slice(0, 2).toUpperCase();
