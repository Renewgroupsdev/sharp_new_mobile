import { TokenStorage } from './tokenStorage';

/**
 * Token used by the login screen's SKIP_LOGIN shortcut.
 * The server does not know it, so services return sample data instead of
 * calling the API (a real call would answer 401 and log the user out).
 */
export const DEV_SKIP_TOKEN = 'dev-skip-token';

export const isDevSession = () => TokenStorage.get() === DEV_SKIP_TOKEN;
