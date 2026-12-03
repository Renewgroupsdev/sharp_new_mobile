import { ComponentType } from 'react';

/**
 * DASHBOARD REGISTRY: dashboard id (from the role's nav config) -> its screen.
 * require() inside a function = only the logged-in role's dashboard is loaded.
 *
 * New role? Build features/<role>/view/<Role>DashboardScreen.tsx and add one line here, e.g.
 *   hr: () => require('../../hr/view/HrDashboardScreen').default,
 */
export const DASHBOARD_REGISTRY: Record<string, () => ComponentType<any>> = {
  // One config-driven dashboard for every role (menu + numbers differ per role)
  role: () => require('../view/RoleDashboardScreen').default,
  // Text-only placeholder (ob, mentor, member, institution) until their real dashboards are designed
  role_text: () => require('../view/RoleTextDashboardScreen').default,
};
