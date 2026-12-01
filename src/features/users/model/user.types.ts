export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'ob'
  | 'mentor'
  | 'trainer'
  | 'student'
  | 'member'
  | 'institution';

export type UserStatus = 'active' | 'suspended' | 'invited';

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

/** Display order = the role strip order */
export const ROLES: Option<UserRole>[] = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'admin', label: 'Admin' },
  { value: 'ob', label: 'OB' },
  { value: 'mentor', label: 'Mentor' },
  { value: 'trainer', label: 'Trainer' },
  { value: 'student', label: 'Student' },
  { value: 'member', label: 'Member' },
  { value: 'institution', label: 'Institution' },
];

export const STATUSES: Option<UserStatus>[] = [
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'invited', label: 'Invited' },
];

export interface Institute {
  id: string;
  name: string;
  /** Short code used in user IDs, e.g. FCM */
  code: string;
}

export const ALL_BATCHES = 'All batches';

export interface ManagedUser {
  id: string;
  /** e.g. "IN-FCM-2" */
  code: string;
  name: string;
  username: string;
  email: string;
  mobile: string;
  role: UserRole;
  instituteId: string | null;
  batch: string;
  status: UserStatus;
  /** ISO date-time, null = never signed in */
  lastSignIn: string | null;
  /** Profile (only for roles in PROFILE_ROLES; empty for the others) */
  specialists: string[];
  shortDescription: string;
  biography: string;
}

/** Only these roles have a public profile (Specialist, Short description, Biography) */
export const PROFILE_ROLES: UserRole[] = ['ob', 'mentor', 'member', 'institution'];

export const hasProfile = (role: UserRole | '') => role !== '' && PROFILE_ROLES.includes(role);

/** What the Add / Edit form edits */
export interface UserFormValues {
  role: UserRole | '';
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

export const roleLabel = (role: UserRole) => ROLES.find(r => r.value === role)?.label ?? role;

export const statusLabel = (s: UserStatus) => STATUSES.find(x => x.value === s)?.label ?? s;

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
