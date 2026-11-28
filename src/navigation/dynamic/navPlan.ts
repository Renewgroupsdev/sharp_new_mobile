import { RoleSource } from '../../core/auth/roles';
import { NavConfigService } from './navConfigStore';
import { resolveNavConfig } from './resolveNavConfig';
import { NavigationService } from '../navigationRef';
import { Routes } from '../routes';

/** Applies the navigation of the logged-in user's role */
export const NavPlan = {
  /** After login: apply the role's tabs and open them (back won't return to Login) */
  async open(user: RoleSource | null | undefined) {
    await NavConfigService.set(resolveNavConfig(user));
    NavigationService.reset(Routes.MainTabs);
  },

  /** After the session was restored on app start (Splash). No navigation. */
  async refresh(user: RoleSource | null | undefined) {
    await NavConfigService.set(resolveNavConfig(user));
  },
};
