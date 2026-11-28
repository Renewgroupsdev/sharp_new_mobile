/**
 * Keeps the auth token in memory (fast, no async) for the API client.
 * It is also saved to the device by SessionStorage and restored on app start (Splash).
 */
let accessToken: string | null = null;
let refreshToken: string | null = null;

export const TokenStorage = {
  /** Used by apiClient as "Authorization: Bearer <token>" */
  get: () => accessToken,
  set: (token: string | null) => {
    accessToken = token;
  },
  getRefresh: () => refreshToken,
  setRefresh: (token: string | null) => {
    refreshToken = token;
  },
  clear: () => {
    accessToken = null;
    refreshToken = null;
  },
};
