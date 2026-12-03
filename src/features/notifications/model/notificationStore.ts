import { useSyncExternalStore } from 'react';

import { FilterDef, toApiError } from '../../../core/api';
import { NotificationQuery, NotificationService } from '../service/notificationService';
import { AppNotification } from './notification.types';

interface State {
  items: AppNotification[];
  /** Filters the server built for this role (kind...) */
  filters: FilterDef[];
  capabilities: Record<string, boolean>;
  /** Unread count from the API (bell badge) */
  unread: number;
  /** Active server filters */
  kind: string;
  onlyUnread: boolean;
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

const INITIAL: State = {
  items: [],
  filters: [],
  capabilities: {},
  unread: 0,
  kind: 'all',
  onlyUnread: false,
  loaded: false,
  loading: false,
  error: null,
};

/**
 * Shared notification cache: the dashboard bell (unread badge) and the
 * Notifications screen read the same data. It loads from and writes to the API.
 */
let state: State = INITIAL;
const listeners = new Set<() => void>();
let requestId = 0;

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

const currentQuery = (): NotificationQuery => ({ kind: state.kind, unread: state.onlyUnread });

export const NotificationStore = {
  async load() {
    const id = ++requestId;
    setState({ loading: true, error: null });
    try {
      const [list, count] = await Promise.all([
        NotificationService.list(undefined, currentQuery()),
        NotificationService.unreadCount().catch(() => null),
      ]);
      if (id !== requestId) {
        return;
      }
      setState({
        items: list.items,
        filters: list.filters,
        capabilities: list.capabilities,
        unread: count ?? list.unread ?? list.items.filter(n => !n.read).length,
        loaded: true,
        loading: false,
      });
    } catch (e) {
      if (id === requestId) {
        setState({ loading: false, error: toApiError(e).message });
      }
    }
  },

  /** Load once (first screen that needs it) */
  ensureLoaded() {
    if (!state.loaded && !state.loading) {
      NotificationStore.load();
    }
  },

  /** Change the server filters and reload */
  setFilters(patch: { kind?: string; onlyUnread?: boolean }) {
    setState({
      kind: patch.kind ?? state.kind,
      onlyUnread: patch.onlyUnread ?? state.onlyUnread,
    });
    return NotificationStore.load();
  },

  /** Marks read on the server; returns the server message (or throws) */
  async markRead(id: string) {
    const before = state;
    const target = state.items.find(n => n.id === id);
    if (!target || target.read) {
      return;
    }
    setState({
      items: state.items.map(n => (n.id === id ? { ...n, read: true } : n)),
      unread: Math.max(0, state.unread - 1),
    });
    try {
      await NotificationService.markRead(id);
    } catch (e) {
      setState({ items: before.items, unread: before.unread });
      throw e;
    }
  },

  /** Returns the server message */
  async markAllRead() {
    const res = await NotificationService.markAllRead();
    setState({ items: state.items.map(n => (n.read ? n : { ...n, read: true })), unread: 0 });
    return res.message;
  },

  /** On logout */
  reset() {
    requestId++;
    setState({ ...INITIAL });
  },
};

export const useNotificationState = () => useSyncExternalStore(subscribe, getState);

export const useUnreadCount = () => useSyncExternalStore(subscribe, () => state.unread);
