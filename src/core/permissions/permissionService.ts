import { useSyncExternalStore } from 'react';

import { resolveRole, RoleSource } from '../auth/roles';
import { getSessionUser, subscribeSessionUser } from '../../features/login/model/sessionUser';
import { Permission } from './permissions';
import { ROLE_PERMISSIONS } from './rolePermissions';

export type PermissionSet = ReadonlySet<Permission>;
const NONE: PermissionSet = new Set<Permission>();

/** Permissions of a user, from the role table. Unknown role -> none. */
export const resolvePermissions = (user?: RoleSource | null): PermissionSet => {
  const { known } = resolveRole(user);
  return known ? new Set(ROLE_PERMISSIONS[known] ?? []) : NONE;
};

/* ---------- Current user's permissions (cached, stable snapshot) ---------- */

let cache: { user: unknown; value: PermissionSet } | null = null;

const getSnapshot = (): PermissionSet => {
  const user = getSessionUser();
  if (cache && cache.user === user) {
    return cache.value;
  }
  cache = { user, value: resolvePermissions(user) };
  return cache.value;
};

export const getPermissions = getSnapshot;

/** Permissions of the logged-in user (re-renders when they change) */
export const usePermissions = () => useSyncExternalStore(subscribeSessionUser, getSnapshot);

/** true when EVERY listed permission is granted. Empty list = no requirement. */
export const hasAll = (granted: PermissionSet, required?: readonly string[] | null): boolean =>
  !required || required.every(p => granted.has(p as Permission));

export const can = (permission: Permission) => getSnapshot().has(permission);
export const useCanAll = (required?: readonly string[] | null) =>
  hasAll(usePermissions(), required);
