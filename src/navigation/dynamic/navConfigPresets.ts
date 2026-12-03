import { KNOWN_ROLES, KnownRole } from '../../core/auth/roles';
import { AppNavConfig, TabItemConfig } from './navConfig.types';

/* ---------- Reusable tabs ---------- */
export const TAB_HOME: TabItemConfig = {
  key: 'home',
  screen: 'home',
  label: 'Home',
  icon: 'home',
  headerShown: false, // the dashboard draws its own header
};

export const TAB_PROFILE: TabItemConfig = {
  key: 'profile',
  screen: 'profile',
  label: 'Profile',
  icon: 'user',
  headerShown: false, // the profile screen draws its own header
};

/** The only tab an unsupported role gets (1 tab = bottom bar hidden) */
export const TAB_RESTRICTED: TabItemConfig = {
  key: 'restricted',
  screen: 'restricted',
  label: 'Access',
  icon: 'lock',
  headerShown: false,
};

/* ---------- Fail-closed config: unknown role / no role ---------- */
export const RESTRICTED_NAV_CONFIG: AppNavConfig = {
  id: 'restricted',
  dashboard: 'restricted',
  initialTab: 'restricted',
  tabs: [TAB_RESTRICTED],
};

export const DEFAULT_NAV_CONFIG = RESTRICTED_NAV_CONFIG;

/**
 * THE navigation setup per role.
 *  - dashboard: id from features/dashboard/registry/dashboardRegistry.ts
 *  - tabs: filtered again at runtime by the role's permissions (resolveNavConfig)
 *
 * New role? Copy the ADMIN entry, e.g.
 *   [KNOWN_ROLES.HR]: { id: 'hr', dashboard: 'hr', initialTab: 'home', tabs: [TAB_HOME, TAB_PROFILE] },
 */
/** Every role shares ONE dashboard screen ('role'); its content comes from the role's menu + data */
const roleNav = (id: string): AppNavConfig => ({
  id,
  dashboard: 'role',
  initialTab: 'home',
  tabs: [TAB_HOME, TAB_PROFILE],
});

/** Same tabs, text-only dashboard (placeholder) */
const textNav = (id: string): AppNavConfig => ({ ...roleNav(id), dashboard: 'role_text' });

export const ROLE_NAV_CONFIGS: Record<KnownRole, AppNavConfig> = {
  [KNOWN_ROLES.ADMIN]: roleNav('admin'),
  [KNOWN_ROLES.SUPER_ADMIN]: roleNav('super_admin'),
  [KNOWN_ROLES.OB]: textNav('ob'),
  [KNOWN_ROLES.MENTOR]: textNav('mentor'),
  [KNOWN_ROLES.TRAINER]: roleNav('trainer'),
  [KNOWN_ROLES.INSTITUTION]: textNav('institution'),
  [KNOWN_ROLES.STUDENT]: roleNav('student'),
  [KNOWN_ROLES.MEMBER]: textNav('member'),
};
