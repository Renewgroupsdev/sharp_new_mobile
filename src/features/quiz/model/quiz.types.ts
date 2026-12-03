import { AssignmentSettings, DEFAULT_SETTINGS } from '../../assignments/model/assignment.types';

export type QuizStatus = 'draft' | 'published' | 'closed';
export type QuestionType = 'multiple' | 'single' | 'truefalse' | 'long';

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
}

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
  text: string;
  type: QuestionType;
  marks: number;
  /** Optional picture URL from the API */
  image?: string;
  /** Answer choices (multiple / single / true-false), empty for long answers */
  options: QuestionOption[];
}

/** A group with the numbers the list shows (worked out from the loaded data) */
export interface GroupSummary extends QuestionGroup {
  questions: number;
  /** Total marks of its questions */
  marks: number;
  usedBy: number;
}

/** Assignment-style settings plus the pass percent and the groups this quiz uses */
export interface QuizSettings extends AssignmentSettings {
  passPercent: number;
  /** Questions each student gets (a different random list). 0 = everyone gets all questions. */
  questionsPerStudent: number;
  groupIds: string[];
}

export const DEFAULT_QUIZ_SETTINGS: QuizSettings = {
  ...DEFAULT_SETTINGS,
  passPercent: 60,
  questionsPerStudent: 0,
  groupIds: [],
};

export const STATUS_OPTIONS: { value: QuizStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All status' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' },
];

export const TYPE_OPTIONS: { value: QuestionType | 'all'; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'multiple', label: 'Multiple choice' },
  { value: 'single', label: 'Single choice' },
  { value: 'truefalse', label: 'True / False' },
  { value: 'long', label: 'Long answer' },
];

export const typeLabel = (t: QuestionType) => TYPE_OPTIONS.find(o => o.value === t)?.label ?? t;

export const initialsOf = (title: string) =>
  title
    .replace(/^(module\s*\d+\s*)?(quiz|assesment)\s*\d*\s*[-:]?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || title.slice(0, 2).toUpperCase();
