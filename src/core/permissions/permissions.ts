/**
 * PERMISSION KEYS used by the app UI (screens, tabs). Convention: "<area>.<action>".
 * These only show / hide UI. The backend must still authorize every request.
 */
export const PERMISSIONS = ['dashboard.view', 'profile.view'] as const;

export type Permission = (typeof PERMISSIONS)[number];

const PERMISSION_SET: ReadonlySet<string> = new Set(PERMISSIONS);

export const isPermission = (value: unknown): value is Permission =>
  typeof value === 'string' && PERMISSION_SET.has(value);
