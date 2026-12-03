import { KNOWN_ROLES, KnownRole } from '../auth/roles';
import { Permission } from './permissions';

/**
 * Which UI each known role may see.
 * A role missing from KNOWN_ROLES (unknown role) gets no permissions.
 */
const ADMIN_PERMISSIONS: readonly Permission[] = [
  'dashboard.view',
  'profile.view',
  'gallery.view',
  'gallery.edit',
  'gallery.delete',
  'chat.use',
  'chat.manage',
];

/**
 * Example for a role that may only LOOK at the gallery (add it to KNOWN_ROLES first):
 *   [KNOWN_ROLES.MENTOR]: ['dashboard.view', 'profile.view', 'gallery.view', 'chat.use'],
 */
/** Staff who run programmes: view + add gallery, full chat use, no group management */
const STAFF_PERMISSIONS: readonly Permission[] = [
  'dashboard.view',
  'profile.view',
  'gallery.view',
  'gallery.edit',
  'chat.use',
];

/** Everyone else: look at the gallery and chat */
const BASIC_PERMISSIONS: readonly Permission[] = [
  'dashboard.view',
  'profile.view',
  'gallery.view',
  'chat.use',
];

export const ROLE_PERMISSIONS: Record<KnownRole, readonly Permission[]> = {
  [KNOWN_ROLES.ADMIN]: ADMIN_PERMISSIONS,
  // Same UI as Admin for now; add extra permissions here when Super Admin needs more
  [KNOWN_ROLES.SUPER_ADMIN]: ADMIN_PERMISSIONS,
  [KNOWN_ROLES.OB]: STAFF_PERMISSIONS,
  [KNOWN_ROLES.MENTOR]: STAFF_PERMISSIONS,
  [KNOWN_ROLES.TRAINER]: STAFF_PERMISSIONS,
  [KNOWN_ROLES.INSTITUTION]: BASIC_PERMISSIONS,
  [KNOWN_ROLES.STUDENT]: BASIC_PERMISSIONS,
  [KNOWN_ROLES.MEMBER]: BASIC_PERMISSIONS,
};
