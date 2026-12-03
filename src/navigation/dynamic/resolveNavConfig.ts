import { resolveRole, RoleSource } from '../../core/auth/roles';
import { hasAll, resolvePermissions } from '../../core/permissions';
import { AppNavConfig } from './navConfig.types';
import { RESTRICTED_NAV_CONFIG, ROLE_NAV_CONFIGS } from './navConfigPresets';
import { sanitizeNavConfig } from './navConfig.utils';
import { SCREEN_REQUIREMENTS } from './screenRegistry';

/**
 * ROLE -> NAVIGATION (the one policy)
 *  1. Unknown / missing role -> RESTRICTED config (only the "Access restricted" screen).
 *  2. Known role -> that role's config from ROLE_NAV_CONFIGS.
 *  3. Tabs the role lacks permission for are removed.
 *  4. No tab left -> RESTRICTED config.
 */
export const resolveNavConfig = (
  user: (RoleSource & { nav?: Partial<AppNavConfig> }) | null | undefined,
): AppNavConfig => {
  // The server decides the tabs and the dashboard of the role (login / bootstrap `nav`)
  if (user?.nav?.tabs?.length) {
    const served = sanitizeNavConfig({ id: `server-${resolveRole(user).key}`, dashboard: 'role', ...user.nav });
    const granted = resolvePermissions(user);
    const tabs = served.tabs.filter(tab => hasAll(granted, SCREEN_REQUIREMENTS[tab.screen]));
    if (tabs.length > 0) {
      return sanitizeNavConfig({ ...served, tabs });
    }
  }

  const { known, raw } = resolveRole(user);

  if (!known) {
    if (__DEV__) {
      console.warn(`[nav] Unsupported role "${raw ?? ''}". Showing restricted access.`);
    }
    return sanitizeNavConfig(RESTRICTED_NAV_CONFIG);
  }

  const base = ROLE_NAV_CONFIGS[known];
  const granted = resolvePermissions(user);
  const tabs = base.tabs.filter(tab => hasAll(granted, SCREEN_REQUIREMENTS[tab.screen]));

  if (tabs.length === 0) {
    return sanitizeNavConfig(RESTRICTED_NAV_CONFIG);
  }

  return sanitizeNavConfig({ ...base, tabs });
};
