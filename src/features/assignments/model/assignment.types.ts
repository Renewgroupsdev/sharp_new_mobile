import { BaseSettings, SettingsSchema } from './common.types';

export type AssignmentStatus = 'draft' | 'published' | 'closed';

export interface AssignmentFile {
  name: string;
  sizeKb: number;
}

export type SubmissionState = 'pending' | 'submitted' | 'graded';

/** A student of the assignment and where they are with it */
export interface AssignmentStudent {
  id: string;
  name: string;
  /** Student ID, e.g. SH2026/FCM/0412 */
  code: string;
  state: SubmissionState;
  /** "YYYY-MM-DD", null = not submitted */
  submittedOn: string | null;
  /** Marks given, null = not graded */
  marks: number | null;
}

export interface Assignment {
  id: string;
  title: string;
  course: string;
  module: string;
  topic: string;
  /** Submit-by date, "YYYY-MM-DD" */
  dueDate: string;
  marks: number;
  /** Minimum pass percent */
  minPercent: number;
  instructions: string;
  /** Document attached by the trainer, null = none */
  attachment: AssignmentFile | null;
  status: AssignmentStatus;
  /** Students who have this assignment (the count shown on the card) */
  studentsCount: number;
  /** What this user may do on this row: "view", "delete", "download" */
  actions: string[];
}

/** GET assignments/{id}: the row plus its students */
export interface AssignmentDetail {
  item: Assignment;
  students: AssignmentStudent[];
  actions: string[];
}

export const initialsOf = (title: string) =>
  title
    .replace(/^assignment\s*\d*:?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || 'A';

export const fileSize = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);

/* ---------------- Settings ---------------- */

/** Answer-sheet rule: the allowed values come from the server schema */
export type AnswerSheetMode = string;

export type AssignmentSettings = BaseSettings;

/** GET assignments/{id}/settings: the values and the schema that says what to show */
export interface AssignmentSettingsData {
  values: AssignmentSettings;
  schema: SettingsSchema;
}
