import { AssignmentSettings, DEFAULT_SETTINGS } from '../../assignments/model/assignment.types';

export type AssessmentStatus = 'draft' | 'published' | 'closed';
export type QuestionType = 'multiple' | 'single' | 'truefalse' | 'long';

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

/** Assignment-style settings plus the pass percent and the groups this assessment uses */
export interface AssessmentSettings extends AssignmentSettings {
  passPercent: number;
  groupIds: string[];
}

export const DEFAULT_ASSESSMENT_SETTINGS: AssessmentSettings = {
  ...DEFAULT_SETTINGS,
  passPercent: 60,
  groupIds: [],
};

export const STATUS_OPTIONS: { value: AssessmentStatus | 'all'; label: string }[] = [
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
    .replace(/^(module\s*\d+\s*)?(assessment|assesment)\s*\d*\s*[-:]?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || title.slice(0, 2).toUpperCase();
