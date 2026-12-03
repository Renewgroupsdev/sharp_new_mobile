/** Status key from the server ("upcoming", "in_progress", "closed"...) */
export type BatchStatus = string;

export interface NamedRef {
  id: string;
  name: string;
}

export type Course = NamedRef;

export interface Batch {
  id: string;
  name: string;
  /** "YYYY-MM-DD" */
  startDate: string;
  endDate: string;
  seats: number;
  mentors: number;
  status: BatchStatus;
  statusLabel: string;
  /** Institute ids taking part. Empty = every institute. */
  instituteIds: string[];
  institutes: NamedRef[];
  courseIds: string[];
  courses: NamedRef[];
  /** Students assigned (read-only, counted by the server) */
  students: number;
  /** What THIS user may do on THIS row, from the server ("edit", "delete") */
  actions: string[];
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

/** One field of the form schema (GET batches/form) */
export interface FormField {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  placeholder?: string | null;
  /** Suggested value (the next batch name) */
  suggested?: string | null;
  options?: { value: string; label: string }[];
  validation?: {
    min?: number | null;
    max?: number | null;
    pattern?: string | null;
  } | null;
}

export interface FormSchema {
  fields: FormField[];
  values?: Record<string, unknown> | null;
}

export const hasAction = (
  b: { actions: string[] },
  action: 'view' | 'edit' | 'delete',
) => b.actions.includes(action);

/** Batches an institute takes part in (a batch with no institutes covers everyone) */
export const batchesForInstitute = (batches: Batch[], instituteId: string) =>
  batches.filter(
    b => b.instituteIds.length === 0 || b.instituteIds.includes(instituteId),
  );
