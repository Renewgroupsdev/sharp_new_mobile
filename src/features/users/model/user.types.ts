/** Role key from the server (roles live in the database, so this is open) */
export type UserRole = string;

export type UserStatus = string;

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

/** Shown when a user has no batch */
export const ALL_BATCHES = 'All batches';

/** Row actions the server may allow on a user */
export type UserAction = 'view' | 'edit' | 'suspend' | 'reset_password' | 'delete';

export interface Institute {
  id: string;
  name: string;
  code: string;
}

export interface ManagedUser {
  id: string;
  /** e.g. "SH2026/FCM/0422" */
  code: string;
  name: string;
  username: string;
  email: string;
  mobile: string;
  role: UserRole;
  roleLabel: string;
  instituteId: string | null;
  /** Institute name ("" = none) */
  institute: string;
  batch: string;
  status: UserStatus;
  statusLabel: string;
  /** ISO date-time, null = never signed in */
  lastSignIn: string | null;
  /** Profile (only for roles that have a profile; empty for the others) */
  specialists: string[];
  shortDescription: string;
  biography: string;
  hasProfile: boolean;
  /** What THIS user may do on THIS row, from the server */
  actions: string[];
}

/** What the Add / Edit form edits */
export interface UserFormValues {
  role: string;
  instituteId: string;
  batch: string;
  name: string;
  username: string;
  /** Required when adding; ignored when editing */
  password: string;
  mobile: string;
  email: string;
  specialists: string[];
  shortDescription: string;
  biography: string;
}

export type UserFormErrors = Partial<Record<keyof UserFormValues, string>>;

/** One field of the form schema (GET users/form) */
export interface FormField {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  placeholder?: string | null;
  options?: Option[];
  visible_when?: Record<string, string[]> | null;
  validation?: { min?: number | null; max?: number | null; pattern?: string | null } | null;
}

export interface FormSchema {
  fields: FormField[];
  values?: Record<string, unknown> | null;
}

/** Form-schema key -> form value key */
export const FORM_KEYS: Record<string, keyof UserFormValues> = {
  role: 'role',
  institute_id: 'instituteId',
  batch: 'batch',
  name: 'name',
  username: 'username',
  password: 'password',
  mobile: 'mobile',
  email: 'email',
  specialists: 'specialists',
  short_description: 'shortDescription',
  biography: 'biography',
};

export const hasAction = (u: { actions: string[] }, action: UserAction) => u.actions.includes(action);

/** "super_admin" -> "Super Admin". Fallback only: the server sends the real label (role_label). */
export const roleLabel = (role: string) =>
  role
    .split('_')
    .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

/** "Varun Kumar" -> "VK" */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('') || '?';

/** "28 Nov 2026, 10:33 am" or "Never" */
export const formatSignIn = (iso: string | null) => {
  if (!iso) {
    return 'Never';
  }
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const h = d.getHours();
  const m = `${d.getMinutes()}`.padStart(2, '0');
  return `${date}, ${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
};

/** Short form for list cards: "Today, 10:33 am", "Yesterday", "26 Nov", "Never" */
export const formatSignInShort = (iso: string | null, now = new Date()) => {
  if (!iso) {
    return 'Never';
  }
  const d = new Date(iso);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (sameDay(d, now)) {
    const h = d.getHours();
    return `Today, ${h % 12 || 12}:${`${d.getMinutes()}`.padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  }
  if (sameDay(d, new Date(now.getTime() - 86400000))) {
    return 'Yesterday';
  }
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

/** Readable random password: 10 chars, no look-alike characters */
export const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
  let out = '';
  for (let i = 0; i < 10; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
};
