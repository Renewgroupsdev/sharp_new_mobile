export const API_CONFIG = {
  BASE_URL: __DEV__
    ? 'https://zelorainfotech.com/sharp/backend/api/mobile/'
    : 'https://crm.renewhairandskincare.com/api/employee/',
  TIMEOUT: 15000,
} as const;

/**
 * ALL API END POINTS (one place).
 * Paths are relative to API_CONFIG.BASE_URL.
 *
 * Use:  Api.get(ENDPOINTS.PROFILE)
 */
export class Endpoints {
  /* ---------- Auth ---------- */
  static readonly LOGIN = 'auth/login'; //   POST
  static readonly LOGOUT = 'auth/logout'; // POST
  static readonly REFRESH = 'auth/refresh'; // POST
  static readonly BOOTSTRAP = 'auth/bootstrap'; // GET (user, permissions, menu, nav of the token's role)

  /* ---------- Profile ---------- */
  static readonly PROFILE = 'profile'; //    GET

  /* ---------- Dashboard (the server builds it for the role) ---------- */
  static readonly DASHBOARD = 'dashboard'; // GET
}

export const ENDPOINTS = Endpoints;
