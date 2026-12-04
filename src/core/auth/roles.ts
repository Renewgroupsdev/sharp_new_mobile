import { useSyncExternalStore } from 'react';

import type { AuthUser } from '../../features/login/model/auth.types';
import { getSessionUser, subscribeSessionUser } from '../../features/login/model/sessionUser';

/**
 * ROLE RESOLUTION: the one place that turns the server's role text into a role this app knows.
 *
 *  - The role comes from the user object (`role_name`, then `role`, then `roles[]`).
 *  - Role text is normalized ("Branch Manager", "branch_manager", "BRANCH-MANAGER" are equal).
 *  - A role not listed in KNOWN_ROLES resolves to `known: null` -> restricted screen (fail closed).
 *
 * TO ADD A ROLE (e.g. HR):
 *  1. Add it here:                          HR: 'hr'
 *  2. Give it permissions:                  core/permissions/rolePermissions.ts
 *  3. Give it tabs + a dashboard id:        navigation/dynamic/navConfigPresets.ts
 *  4. Register its dashboard screen:        features/dashboard/registry/dashboardRegistry.ts
 */
export const KNOWN_ROLES = {
  /** "Super Admin" / "super_admin" / "SUPER-ADMIN" / "SuperAdmin" normalize to this */
  SUPER_ADMIN: 'superadmin',
  /** "Admin" / "ADMIN" normalize to this */
  ADMIN: 'admin',
  OB: 'ob',
  MENTOR: 'mentor',
  TRAINER: 'trainer',
  STUDENT: 'student',
  MEMBER: 'member',
  INSTITUTION: 'institution',
} as const;

export type KnownRole = (typeof KNOWN_ROLES)[keyof typeof KNOWN_ROLES];

/** The only user fields role resolution reads */
export type RoleSource = Pick<AuthUser, 'role_name' | 'role' | 'roles'>;

export interface ResolvedRole {
  /** Role text exactly as the server sent it (null if missing) */
  raw: string | null;
  /** Normalized text, "" if missing */
  key: string;
  /** The matching app role, or null when this app does not support it */
  known: KnownRole | null;
}

/** "Branch Manager" -> "branchmanager" */
export const normalizeRole = (role?: string | null) =>
  (role ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

const KNOWN_ROLE_VALUES: readonly string[] = Object.values(KNOWN_ROLES);

export const isKnownRole = (key: string): key is KnownRole => KNOWN_ROLE_VALUES.includes(key);

const EMPTY_ROLE: ResolvedRole = { raw: null, key: '', known: null };

const roleEntryName = (entry: unknown): string | null => {
  if (typeof entry === 'string') {
    return entry || null;
  }
  if (entry && typeof entry === 'object') {
    const e = entry as { role_name?: unknown; name?: unknown; role?: unknown };
    const name = e.role_name ?? e.name ?? e.role;
    return typeof name === 'string' && name ? name : null;
  }
  return null;
};

/** The FIRST role name this app supports wins. None supported -> unknown. */
export const resolveRole = (user?: RoleSource | null): ResolvedRole => {
  const names = [
    user?.role_name,
    user?.role,
    ...(Array.isArray(user?.roles) ? user.roles.map(roleEntryName) : []),
  ].filter((n): n is string => typeof n === 'string' && n.length > 0);

  if (names.length === 0) {
    return EMPTY_ROLE;
  }
  for (const raw of names) {
    const key = normalizeRole(raw);
    if (isKnownRole(key)) {
      return { raw, key, known: key };
    }
  }
  return { raw: names[0], key: normalizeRole(names[0]), known: null };
};

/* ---------- Reactive access to the logged-in user's role ---------- */

let cachedUser: AuthUser | null | undefined;
let cachedRole: ResolvedRole = EMPTY_ROLE;

const getCurrentRoleSnapshot = (): ResolvedRole => {
  const user = getSessionUser();
  if (user !== cachedUser) {
    cachedUser = user;
    cachedRole = resolveRole(user);
  }
  return cachedRole;
};

/** Role of the logged-in user (outside React) */
export const getCurrentRole = getCurrentRoleSnapshot;

/** Role of the logged-in user (re-renders when the session user changes) */
export const useCurrentRole = () =>
  useSyncExternalStore(subscribeSessionUser, getCurrentRoleSnapshot);
