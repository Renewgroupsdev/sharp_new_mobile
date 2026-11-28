import { useSyncExternalStore } from 'react';

import { toApiError } from '../../../core/api';
import { NotificationService } from '../service/notificationService';
import { AppNotification } from './notification.types';

interface State {
  items: AppNotification[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

/**
 * Shared notification list: the dashboard bell (unread badge) and the
 * Notifications screen read the same data, so marking read updates both.
 */
let state: State = { items: [], loaded: false, loading: false, error: null };
const listeners = new Set<() => void>();

const setState = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach(l => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const getState = () => state;

export const NotificationStore = {
  async load() {
    if (state.loading) {
      return;
    }
    setState({ loading: true, error: null });
    try {
      const items = await NotificationService.list();
      setState({ items, loaded: true, loading: false });
    } catch (e) {
      setState({ loading: false, error: toApiError(e).message });
    }
  },

  /** Load once (first screen that needs it) */
  ensureLoaded() {
    if (!state.loaded && !state.loading) {
      NotificationStore.load();
    }
  },

  markRead(id: string) {
    setState({ items: state.items.map(n => (n.id === id ? { ...n, read: true } : n)) });
  },

  markAllRead() {
    setState({ items: state.items.map(n => (n.read ? n : { ...n, read: true })) });
  },

  /** On logout */
  reset() {
    setState({ items: [], loaded: false, loading: false, error: null });
  },
};

export const useNotificationState = () => useSyncExternalStore(subscribe, getState);

export const useUnreadCount = () =>
  useSyncExternalStore(subscribe, () => state.items.filter(n => !n.read).length);
