/**
 * PERMISSION KEYS used by the app UI (screens, tabs). Convention: "<area>.<action>".
 * These only show / hide UI. The backend must still authorize every request.
 */
export const PERMISSIONS = [
  'dashboard.view',
  'profile.view',
  // Gallery: view = see photos / videos, edit = add + rename, delete = remove
  'gallery.view',
  'gallery.edit',
  'gallery.delete',
  // Chat: use = open chats, send and read. manage = create groups / announcements,
  // add members, pin, post in announcements and delete other people's messages.
  'chat.use',
  'chat.manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const PERMISSION_SET: ReadonlySet<string> = new Set(PERMISSIONS);

export const isPermission = (value: unknown): value is Permission =>
  typeof value === 'string' && PERMISSION_SET.has(value);
