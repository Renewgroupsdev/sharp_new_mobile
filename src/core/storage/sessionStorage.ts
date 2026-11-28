import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  token: '@auth/token',
  refreshToken: '@auth/refresh_token',
  user: '@auth/user',
} as const;

/** Kept outside KEYS so logout (clearSession) does not forget it */
const REMEMBERED_ID_KEY = '@auth/remembered_id';

/** Never crash the app because storage failed */
const safe = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (__DEV__) {
      console.log('[storage] error:', error);
    }
    return fallback;
  }
};

/** Login session saved on the device, so the user stays logged in after restart */
export const SessionStorage = {
  getToken: () => safe(() => AsyncStorage.getItem(KEYS.token), null),
  saveToken: (token: string) => safe(() => AsyncStorage.setItem(KEYS.token, token), undefined),

  getRefreshToken: () => safe(() => AsyncStorage.getItem(KEYS.refreshToken), null),
  saveRefreshToken: (token: string) =>
    safe(() => AsyncStorage.setItem(KEYS.refreshToken, token), undefined),

  getUser: <T>() =>
    safe(async () => {
      const raw = await AsyncStorage.getItem(KEYS.user);
      return raw ? (JSON.parse(raw) as T) : null;
    }, null),
  saveUser: (user: unknown) =>
    safe(() => AsyncStorage.setItem(KEYS.user, JSON.stringify(user)), undefined),

  /** "Remember me": employee ID pre-filled on the login screen */
  getRememberedId: () => safe(() => AsyncStorage.getItem(REMEMBERED_ID_KEY), null),
  saveRememberedId: (id: string) =>
    safe(() => AsyncStorage.setItem(REMEMBERED_ID_KEY, id), undefined),
  clearRememberedId: () => safe(() => AsyncStorage.removeItem(REMEMBERED_ID_KEY), undefined),

  clearSession: () =>
    safe(() => AsyncStorage.removeMany(Object.values(KEYS)), undefined),
};
