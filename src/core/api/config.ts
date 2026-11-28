export const API_CONFIG = {
  BASE_URL: __DEV__
    ? 'https://crm.renewhairandskincare.com/api/employee/'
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

  /* ---------- Profile ---------- */
  static readonly PROFILE = 'profile'; //    GET

  /* ---------- Admin ---------- */
  static readonly ADMIN_DASHBOARD = 'admin/dashboard'; // GET (path not confirmed yet)
}

export const ENDPOINTS = Endpoints;
