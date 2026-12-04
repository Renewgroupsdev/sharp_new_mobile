import { Api, ENDPOINTS, TokenStorage, unwrap } from '../../../core/api';
import type { ApiEnvelope } from '../../../core/api';
import { SessionStorage } from '../../../core/storage/sessionStorage';
import { NavConfigService } from '../../../navigation/dynamic/navConfigStore';
import {
  AuthMenuItem,
  AuthNav,
  AuthNavTab,
  AuthUser,
  LoginRequest,
  LoginResponse,
  LoginResponseData,
  LoginSession,
} from '../model/auth.types';
import { setSessionUser } from '../model/sessionUser';

const isFalse = (value: unknown) =>
  value === false || value === 0 || value === 'false' || value === '0';

/** Menu entries may use `label` instead of `title` */
const normalizeMenu = (menu?: AuthMenuItem[]): AuthMenuItem[] | undefined =>
  Array.isArray(menu)
    ? menu.map(i => ({
        ...i,
        title: i.title ?? i.label ?? i.key,
        children: i.children ? normalizeMenu(i.children) : undefined,
      }))
    : undefined;

/** Server tab icon -> icon name in navigation/dynamic/iconRegistry.tsx */
const TAB_ICONS: Record<string, string> = { profile: 'user' };

/** `nav` may be a plain list of { key, label, icon }: turn it into { tabs } (screen = key) */
const normalizeNav = (nav?: AuthNav | AuthNavTab[]): AuthNav | undefined => {
  if (!Array.isArray(nav)) {
    return nav;
  }
  return {
    tabs: nav.map(t => ({
      key: t.key,
      screen: t.key,
      label: t.label,
      icon: TAB_ICONS[t.icon ?? t.key] ?? t.icon ?? t.key,
      headerShown: false,
    })),
  };
};

export const AuthService = {
  /** signal first, so it works directly with useApi() */
  login: (signal: AbortSignal | undefined, body: LoginRequest) =>
    Api.post<LoginResponse, LoginRequest>(ENDPOINTS.LOGIN, body, { signal }),

  /**
   * Reads token + user (with role) from the login response.
   * If your API uses different field names, change them ONLY here.
   */
  parseLoginResponse(response: LoginResponse | null | undefined): LoginSession {
    if (!response) {
      return { ok: false, message: 'Something went wrong. Try again.' };
    }
    if (isFalse(response.success)) {
      return {
        ok: false,
        message: response.message || 'Login failed. Check your details and try again.',
      };
    }

    const data = response.data;
    // `data.user` is the full user (role_id, role_name...); the top-level `user` is a short copy
    const user = data?.user ?? response.user;
    const role = response.role ?? data?.role;
    const roles = response.roles ?? data?.roles;

    // `permissions` is a list (old API) or { modules, actions, tabs } (new API)
    const rawPermissions = response.permissions ?? data?.permissions;
    const permissionList =
      user?.permissions ?? (Array.isArray(rawPermissions) ? rawPermissions : undefined);
    const access =
      user?.access ??
      (rawPermissions && !Array.isArray(rawPermissions) ? rawPermissions : undefined);

    // Keep the role on the user object, so a restored session resolves the same role
    const fullUser: AuthUser | undefined =
      user || role || roles
        ? {
            ...user,
            role: user?.role ?? role,
            role_id: user?.role_id ?? response.role_id ?? data?.role_id,
            roles: user?.roles ?? roles,
            permissions: permissionList,
            access,
            menu: normalizeMenu(user?.menu ?? response.menu ?? data?.menu),
            nav: normalizeNav(user?.nav ?? response.nav ?? data?.nav),
          }
        : undefined;

    return {
      ok: true,
      message: response.message,
      token: response.token ?? response.access_token ?? data?.token ?? data?.access_token,
      refreshToken: response.refresh_token ?? data?.refresh_token,
      user: fullUser,
    };
  },

  /** Saves the session after a successful login (memory + device) */
  async startSession(session: LoginSession) {
    const { token, refreshToken, user } = session;
    TokenStorage.set(token ?? null);
    TokenStorage.setRefresh(refreshToken ?? null);
    setSessionUser(user ?? null);

    await SessionStorage.clearSession();
    await Promise.all([
      token ? SessionStorage.saveToken(token) : undefined,
      refreshToken ? SessionStorage.saveRefreshToken(refreshToken) : undefined,
      user ? SessionStorage.saveUser(user) : undefined,
    ]);
  },

  /** Called by Splash. Returns true if a saved session exists. */
  async restoreSession(): Promise<boolean> {
    const [token, refreshToken, user] = await Promise.all([
      SessionStorage.getToken(),
      SessionStorage.getRefreshToken(),
      SessionStorage.getUser<AuthUser>(),
    ]);
    if (token) {
      TokenStorage.set(token);
      TokenStorage.setRefresh(refreshToken);
      setSessionUser(user);
    }
    return Boolean(token);
  },

  /**
   * Asks the server again for the user's role, permissions, menu and tabs (GET auth/bootstrap),
   * so changes made to the role apply without a new login. Returns the fresh user or null.
   */
  async bootstrap(signal?: AbortSignal): Promise<AuthUser | null> {
    try {
      const res = await Api.get<ApiEnvelope<LoginResponseData>>(ENDPOINTS.BOOTSTRAP, { signal });
      const data = unwrap(res);
      const session = AuthService.parseLoginResponse({ success: true, data });
      if (session.user) {
        setSessionUser(session.user);
        await SessionStorage.saveUser(session.user);
      }
      return session.user ?? null;
    } catch {
      return null; // offline or server error: keep the saved user
    }
  },

  async logout() {
    // Tell the server (ignore failure: the user is logging out anyway)
    await Api.post(ENDPOINTS.LOGOUT).catch(() => undefined);
    TokenStorage.clear();
    setSessionUser(null);
    await Promise.all([SessionStorage.clearSession(), NavConfigService.reset()]);
  },
};
