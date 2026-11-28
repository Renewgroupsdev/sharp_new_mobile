import { ComponentType } from 'react';

/**
 * DASHBOARD REGISTRY: dashboard id (from the role's nav config) -> its screen.
 * require() inside a function = only the logged-in role's dashboard is loaded.
 *
 * New role? Build features/<role>/view/<Role>DashboardScreen.tsx and add one line here, e.g.
 *   hr: () => require('../../hr/view/HrDashboardScreen').default,
 */
export const DASHBOARD_REGISTRY: Record<string, () => ComponentType<any>> = {
  admin: () => require('../../admin/view/AdminDashboardScreen').default,
};
