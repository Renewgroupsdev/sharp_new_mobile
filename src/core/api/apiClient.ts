import axios, { AxiosInstance } from 'axios';

import { API_CONFIG } from './config';
import { toApiError } from './apiError';
import { TokenStorage } from './tokenStorage';

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

/** Called once in AppNavigator: decides what happens on a 401 */
export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
  onUnauthorized = handler;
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
  if (__DEV__) {
    console.log(`[api] -> ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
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
