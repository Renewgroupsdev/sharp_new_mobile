export type InstituteStatus = string;

export interface Institute {
  id: string;
  /** Short code used to build student IDs, e.g. "AMC". Created by the server from the name. */
  code: string;
  name: string;
  city: string;
  principal: string;
  phone: string;
  email: string;
  status: InstituteStatus;
  statusLabel: string;
  /** Students enrolled (read-only, counted by the server) */
  students: number;
  /** What THIS user may do on THIS row, from the server ("edit", "delete") */
  actions: string[];
}

/** What the Create / Edit form edits */
export interface InstituteFormValues {
  name: string;
  city: string;
  principal: string;
  phone: string;
  email: string;
  active: boolean;
}

export type InstituteFormErrors = Partial<Record<keyof InstituteFormValues, string>>;

/** One field of the form schema (GET institutes/form) */
export interface FormField {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  placeholder?: string | null;
  options?: { value: string; label: string }[];
  visible_when?: Record<string, string[]> | null;
  validation?: { min?: number | null; max?: number | null; pattern?: string | null } | null;
}

export interface FormSchema {
  fields: FormField[];
  values?: Record<string, unknown> | null;
}

export const hasAction = (i: { actions: string[] }, action: 'view' | 'edit' | 'delete') =>
  i.actions.includes(action);
