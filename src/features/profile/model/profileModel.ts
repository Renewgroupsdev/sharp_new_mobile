/** `user` in the profile API response (only the fields the screen uses) */
export interface ProfileUser {
  id: number;
  emp_code: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  designation?: string | null;
  department?: string | null;
  branch?: { id: number; name: string } | null;
  join_date?: string | null;
  role_name?: string | null;
}

/** GET ENDPOINTS.PROFILE */
export interface ProfileResponse {
  success: boolean;
  message: string;
  data: { user: ProfileUser };
}

/** Which icon a row shows (mapped to an SVG in the view) */
export type ProfileRowIcon =
  | 'mail'
  | 'phone'
  | 'id'
  | 'briefcase'
  | 'department'
  | 'branch'
  | 'calendar';

export interface ProfileRow {
  label: string;
  value: string;
  icon: ProfileRowIcon;
}

export interface ProfileSection {
  title: string;
  rows: ProfileRow[];
}

/** "Admin User" -> "AU" */
export const initialsOf = (name?: string | null) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

/** "2024-06-01" -> "1 Jun 2024" (falls back to the raw text) */
export const formatJoinDate = (raw?: string | null) => {
  if (!raw) {
    return '-';
  }
  const d = new Date(raw);
  return Number.isNaN(d.getTime())
    ? raw
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Cards shown on the screen. Empty values show "-". */
export const toProfileSections = (u: ProfileUser): ProfileSection[] => [
  {
    title: 'Contact',
    rows: [
      { label: 'Email', value: u.email || '-', icon: 'mail' },
      { label: 'Phone', value: u.phone || '-', icon: 'phone' },
    ],
  },
  {
    title: 'Work details',
    rows: [
      { label: 'Employee ID', value: u.emp_code || '-', icon: 'id' },
      { label: 'Designation', value: u.designation || '-', icon: 'briefcase' },
      { label: 'Department', value: u.department || '-', icon: 'department' },
      { label: 'Branch', value: u.branch?.name || '-', icon: 'branch' },
      { label: 'Joined', value: formatJoinDate(u.join_date), icon: 'calendar' },
    ],
  },
];
