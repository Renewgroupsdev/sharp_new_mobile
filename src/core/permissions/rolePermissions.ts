import { KNOWN_ROLES, KnownRole } from '../auth/roles';
import { Permission } from './permissions';

/**
 * Which UI each known role may see.
 * A role missing from KNOWN_ROLES (unknown role) gets no permissions.
 */
const ADMIN_PERMISSIONS: readonly Permission[] = ['dashboard.view', 'profile.view'];

export const ROLE_PERMISSIONS: Record<KnownRole, readonly Permission[]> = {
  [KNOWN_ROLES.ADMIN]: ADMIN_PERMISSIONS,
  // Same UI as Admin for now; add extra permissions here when Super Admin needs more
  [KNOWN_ROLES.SUPER_ADMIN]: ADMIN_PERMISSIONS,
};
