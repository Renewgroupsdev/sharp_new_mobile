import axios, { AxiosInstance } from 'axios';

import { API_CONFIG } from './config';
import { toApiError } from './apiError';
import { TokenStorage } from './tokenStorage';
import { getSessionUser } from '../../features/login/model/sessionUser';

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

/** Called once in AppNavigator: decides what happens on a 401 */
export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
  onUnauthorized = handler;
};

/** Request body for the dev log: password hidden, FormData (uploads) not expanded */
const logBody = (data: unknown): string => {
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    return '[FormData]';
  }
  try {
    const obj = typeof data === 'string' ? JSON.parse(data) : data;
    return JSON.stringify(obj, (k, v) => (/password/i.test(k) ? '***' : v));
  } catch {
    return String(data);
  }
};

/** Single axios instance for the whole app */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// -------- REQUEST: add token + log --------
apiClient.interceptors.request.use(config => {
  const token = TokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // The server answers for this role (menu, filters, row actions, data scope)
  const user = getSessionUser();
  const roleId = user?.role_id;
  if (roleId !== undefined && roleId !== null && roleId !== '') {
    config.headers['X-Role-Id'] = String(roleId);
    // Every endpoint except auth/* lives under the role: "dashboard" -> "{role_id}/dashboard"
    if (config.url && !config.url.startsWith('auth/') && !config.url.startsWith(`${roleId}/`)) {
      config.url = `${roleId}/${config.url.replace(/^\//, '')}`;
    }
  }
  const roleKey = user?.role;
  if (typeof roleKey === 'string' && roleKey) {
    config.headers['X-Role'] = roleKey;
  }
  if (__DEV__) {
    console.log(`[api] -> ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    if (config.params) {
      console.log('[api] params', JSON.stringify(config.params));
    }
    if (config.data !== undefined) {
      console.log('[api] body', logBody(config.data));
    }
  }
  return config;
});

// -------- RESPONSE: log + normalize errors + handle 401 --------
apiClient.interceptors.response.use(
  response => {
    if (__DEV__) {
      console.log(`[api] <- ${response.status} ${response.config.url}`);
    }
    return response;
  },
  error => {
    const apiError = toApiError(error);

    if (__DEV__ && !apiError.isCancelled) {
      console.log(
        `[api] x ${apiError.status ?? apiError.type} ${error?.config?.url ?? ''}`,
        apiError.message,
      );
    }

    if (apiError.type === 'unauthorized') {
      TokenStorage.clear();
      onUnauthorized?.();
    }

    return Promise.reject(apiError);
  },
);
