export type InstituteStatus = 'active' | 'inactive';

export interface Institute {
  id: string;
  /** Short code used to build student IDs, e.g. "AMC". Generated from the name. */
  code: string;
  name: string;
  city: string;
  principal: string;
  phone: string;
  email: string;
  status: InstituteStatus;
  /** Students enrolled (read-only, counted by the server) */
  students: number;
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

export const STATUS_OPTIONS: { value: InstituteStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export const statusLabel = (s: InstituteStatus) =>
  STATUS_OPTIONS.find(o => o.value === s)?.label ?? s;

/**
 * "American College" -> "AMC", "Madurai Kamaraj University" -> "MKU", "Fatima" -> "FAT".
 * Adds a number when the code is already taken.
 */
export const makeInstituteCode = (name: string, taken: string[] = []) => {
  const words = name
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) {
    return '';
  }
  const initials = words.map(w => w[0]);
  const need = Math.max(0, 3 - initials.length);
  const base = (initials[0] + words[0].slice(1, 1 + need) + initials.slice(1).join('')).slice(0, 3);

  let code = base;
  for (let n = 2; taken.includes(code); n++) {
    code = `${base}${n}`;
  }
  return code;
};
