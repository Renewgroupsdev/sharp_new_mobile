/**
 * Root stack screen names.
 * Bottom tab names are dynamic: they come from the role's nav config
 * (navigation/dynamic/navConfigPresets.ts).
 */
export const Routes = {
  Splash: 'Splash',
  Login: 'Login',
  MainTabs: 'MainTabs',
  /** Admin side-menu module page (params: { key }) */
  Module: 'Module',
  Notifications: 'Notifications',
  UserManagement: 'UserManagement',
} as const;

export type RouteName = (typeof Routes)[keyof typeof Routes];
