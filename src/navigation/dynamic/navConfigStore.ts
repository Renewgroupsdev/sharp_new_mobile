import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppNavConfig } from './navConfig.types';
import { DEFAULT_NAV_CONFIG } from './navConfigPresets';
import { sanitizeNavConfig } from './navConfig.utils';

const STORAGE_KEY = '@nav/config';

type Listener = () => void;

let current: AppNavConfig = sanitizeNavConfig(DEFAULT_NAV_CONFIG);
const listeners = new Set<Listener>();

const emit = () => listeners.forEach(listener => listener());

const persist = async (config: AppNavConfig | null) => {
  try {
    if (config) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    if (__DEV__) {
      console.log('[nav] storage error:', error);
    }
  }
};

/** Global bottom navigation config (tabs + dashboard id) of the logged-in user */
export const NavConfigService = {
  get: (): AppNavConfig => current,

  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Replace tabs + dashboard. Saved for the next app start. */
  async set(config: Partial<AppNavConfig>) {
    current = sanitizeNavConfig(config);
    emit();
    await persist(current);
  },

  /** Back to default (called on logout) */
  async reset() {
    current = sanitizeNavConfig(DEFAULT_NAV_CONFIG);
    emit();
    await persist(null);
  },
};

/** React hook: re-renders only when the config changes */
export const useNavConfig = () =>
  useSyncExternalStore(NavConfigService.subscribe, NavConfigService.get);
