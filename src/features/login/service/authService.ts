import { Api, ENDPOINTS, TokenStorage, unwrap } from '../../../core/api';
import type { ApiEnvelope } from '../../../core/api';
import { SessionStorage } from '../../../core/storage/sessionStorage';
import { NavConfigService } from '../../../navigation/dynamic/navConfigStore';
import { AuthUser, LoginRequest, LoginResponse, LoginResponseData, LoginSession } from '../model/auth.types';
import { setSessionUser } from '../model/sessionUser';

const isFalse = (value: unknown) =>
  value === false || value === 0 || value === 'false' || value === '0';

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
    const user = response.user ?? data?.user;
    const role = response.role ?? data?.role;
    const roles = response.roles ?? data?.roles;

    // Keep the role on the user object, so a restored session resolves the same role
    const fullUser: AuthUser | undefined =
      user || role || roles
        ? {
            ...user,
            role: user?.role ?? role,
            role_id: user?.role_id ?? response.role_id ?? data?.role_id,
            roles: user?.roles ?? roles,
            permissions: user?.permissions ?? response.permissions ?? data?.permissions,
            menu: user?.menu ?? response.menu ?? data?.menu,
            nav: user?.nav ?? response.nav ?? data?.nav,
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
