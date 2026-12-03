import { useSyncExternalStore } from 'react';

import { resolveRole, RoleSource } from '../auth/roles';
import { getSessionUser, subscribeSessionUser } from '../../features/login/model/sessionUser';
import { Permission } from './permissions';
import { ROLE_PERMISSIONS } from './rolePermissions';

export type PermissionSet = ReadonlySet<string>;
const NONE: PermissionSet = new Set<string>();

/**
 * Permissions of a user: the list the server sent (login / bootstrap `permissions`) wins.
 * Without one, the local role table is used. Unknown role -> none.
 */
export const resolvePermissions = (user?: (RoleSource & { permissions?: string[] }) | null): PermissionSet => {
  if (Array.isArray(user?.permissions)) {
    return new Set(user.permissions);
  }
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
