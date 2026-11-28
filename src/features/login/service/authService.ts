import { Api, ApiError, ENDPOINTS, TokenStorage } from '../../../core/api';
import { SessionStorage } from '../../../core/storage/sessionStorage';
import { NavConfigService } from '../../../navigation/dynamic/navConfigStore';
import { AuthUser, LoginRequest, LoginResponse, LoginSession } from '../model/auth.types';
import { setSessionUser } from '../model/sessionUser';

/**
 * true  = fake login, to test the UI without the server.
 *         emp_code starting with "AD" -> Admin role
 *         any other emp_code          -> "Employee" (unsupported -> restricted screen)
 *         password "wrong123"         -> wrong password error
 * false = calls the real API (POST ENDPOINTS.LOGIN).
 */
const USE_MOCK = false;

const mockLogin = (signal: AbortSignal | undefined, body: LoginRequest) =>
  new Promise<LoginResponse>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (body.password === 'wrong123') {
        reject(new ApiError('unauthorized', 'Incorrect employee ID or password.', 401));
        return;
      }
      const isAdmin = body.emp_code.toUpperCase().startsWith('AD');
      resolve({
        success: true,
        message: 'Login successful',
        data: {
          token: `mock-token-${Date.now()}`,
          user: {
            id: 1,
            emp_code: body.emp_code,
            name: isAdmin ? 'Admin User' : 'Test Employee',
            role_name: isAdmin ? 'Admin' : 'Employee',
          },
        },
      });
    }, 800);

    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

const isFalse = (value: unknown) =>
  value === false || value === 0 || value === 'false' || value === '0';

export const AuthService = {
  /** signal first, so it works directly with useApi() */
  login: (signal: AbortSignal | undefined, body: LoginRequest) =>
    USE_MOCK
      ? mockLogin(signal, body)
      : Api.post<LoginResponse, LoginRequest>(ENDPOINTS.LOGIN, body, { signal }),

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
            roles: user?.roles ?? roles,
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

  async logout() {
    if (!USE_MOCK) {
      // Tell the server (ignore failure: the user is logging out anyway)
      await Api.post(ENDPOINTS.LOGOUT).catch(() => undefined);
    }
    TokenStorage.clear();
    setSessionUser(null);
    await Promise.all([SessionStorage.clearSession(), NavConfigService.reset()]);
  },
};
