export type BatchStatus = 'upcoming' | 'in_progress' | 'closed';

export interface Batch {
  id: string;
  name: string;
  /** "YYYY-MM-DD" */
  startDate: string;
  endDate: string;
  seats: number;
  mentors: number;
  status: BatchStatus;
  /** Institute ids taking part. Empty = every institute. */
  instituteIds: string[];
  courseIds: string[];
  /** Students assigned (read-only, counted by the server) */
  students: number;
}

export interface Course {
  id: string;
  name: string;
}

/** What the Add / Edit form edits (numbers are text while typing) */
export interface BatchFormValues {
  name: string;
  startDate: string;
  endDate: string;
  seats: string;
  mentors: string;
  status: BatchStatus;
  instituteIds: string[];
  courseIds: string[];
}

export type BatchFormErrors = Partial<Record<keyof BatchFormValues, string>>;

/** Short labels (filters, badges) */
export const STATUS_LABEL: Record<BatchStatus, string> = {
  upcoming: 'Upcoming',
  in_progress: 'In progress',
  closed: 'Closed',
};

/** Long labels (the form's status picker) */
export const STATUS_FORM_OPTIONS: { value: BatchStatus; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming (enrolling)' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'closed', label: 'Closed' },
];

export const STATUS_FILTER_OPTIONS: { value: BatchStatus; label: string }[] = (
  Object.keys(STATUS_LABEL) as BatchStatus[]
).map(value => ({ value, label: STATUS_LABEL[value] }));

/** Batches an institute takes part in (a batch with no institutes covers everyone) */
export const batchesForInstitute = (batches: Batch[], instituteId: string) =>
  batches.filter(b => b.instituteIds.length === 0 || b.instituteIds.includes(instituteId));

/** "SHARP Batch 08" for the next new batch */
export const suggestBatchName = (existing: Batch[]) =>
  `SHARP Batch ${String(existing.length + 1).padStart(2, '0')}`;
