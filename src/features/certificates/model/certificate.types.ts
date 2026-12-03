/** pending = waiting for approval, issued = approved, rejected / cancelled = stopped */
export type CertificateStatus = 'pending' | 'issued' | 'rejected' | 'cancelled';

export interface Certificate {
  id: string;
  studentName: string;
  /** Student ID, e.g. SH2026/FCM/0412 */
  studentCode: string;
  course: string;
  /** Percent, null = no score */
  score: number | null;
  /** Course attendance percent, null = none */
  attendance: number | null;
  /** Note under the numbers, e.g. "below min" */
  note: string;
  status: CertificateStatus;
  /** Text for the status pill, from the server */
  statusLabel: string;
  /** Certificate number, only after approval */
  number: string | null;
  /** Issue date (ISO), only after approval */
  issuedOn: string | null;
  /** What this user may do on this row: "preview", "approve", "reject", "delete", "view", "download", "cancel" */
  actions: string[];
}

export const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

export const percent = (v: number | null) => (v === null ? '—' : `${v}%`);
