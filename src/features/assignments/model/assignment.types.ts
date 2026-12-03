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
  students: AssignmentStudent[];
}

export const STATUS_OPTIONS: { value: AssignmentStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All status' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' },
];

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

export type AnswerSheetMode = 'correct' | 'wrong' | 'hidden';

export interface AssignmentSettings {
  /** Minutes allowed for each question */
  timePerQuestion: number;
  questionReview: boolean;
  multipleAttempts: boolean;
  showExplanation: boolean;
  seeScoreReport: boolean;
  randomQuestions: boolean;
  sameQuestionsPage: boolean;
  seeAnswerSheets: boolean;
  showTotalCorrect: boolean;
  answerSheet: AnswerSheetMode;
}

type BooleanSetting = Exclude<keyof AssignmentSettings, 'timePerQuestion' | 'answerSheet'>;

/** The option switches, in display order. Add a row here to add a setting (and to the type). */
export const SETTING_OPTIONS: { key: BooleanSetting; label: string }[] = [
  { key: 'questionReview', label: 'Question review' },
  { key: 'randomQuestions', label: 'Random questions' },
  { key: 'multipleAttempts', label: 'Multiple attempts' },
  { key: 'sameQuestionsPage', label: 'Show all questions on the same page' },
  { key: 'showExplanation', label: 'Show question & explanation' },
  { key: 'seeAnswerSheets', label: 'See answer sheets' },
  { key: 'seeScoreReport', label: 'See score report' },
  { key: 'showTotalCorrect', label: 'Show total correct answers' },
];

export const ANSWER_SHEET_OPTIONS: { value: AnswerSheetMode; label: string }[] = [
  { value: 'correct', label: 'Show correct answers' },
  { value: 'wrong', label: 'Show only wrong answers' },
  { value: 'hidden', label: "Don't reveal answers" },
];

export const DEFAULT_SETTINGS: AssignmentSettings = {
  timePerQuestion: 1,
  questionReview: true,
  multipleAttempts: true,
  showExplanation: true,
  seeScoreReport: true,
  randomQuestions: false,
  sameQuestionsPage: false,
  seeAnswerSheets: true,
  showTotalCorrect: true,
  answerSheet: 'correct',
};
