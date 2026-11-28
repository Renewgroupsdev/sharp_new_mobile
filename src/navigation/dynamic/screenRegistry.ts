import { ComponentType } from 'react';

import type { Permission } from '../../core/permissions';

/**
 * SCREEN REGISTRY: every screen a tab may show. Key = the "screen" value in a tab config.
 * require() inside a function = the file loads only when the tab is first opened.
 */
export const SCREEN_REGISTRY: Record<string, () => ComponentType<any>> = {
  // Common Home: loads the dashboard of the user's role
  home: () => require('../../features/dashboard/view/DashboardHostScreen').default,
  profile: () => require('../../features/profile/view/ProfileScreen').default,
  // Fallback for unsupported roles
  restricted: () => require('../../features/access/view/AccessRestrictedScreen').default,
};

/** Permissions needed before a tab for this screen is shown. No entry = no requirement. */
export const SCREEN_REQUIREMENTS: Record<string, readonly Permission[]> = {
  home: ['dashboard.view'],
  profile: ['profile.view'],
};

export const hasScreen = (key: string) =>
  Object.prototype.hasOwnProperty.call(SCREEN_REGISTRY, key);
