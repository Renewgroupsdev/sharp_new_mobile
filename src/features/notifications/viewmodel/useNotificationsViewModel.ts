import { useCallback, useEffect, useMemo, useState } from 'react';

import { filterLabel, filterOptions, toApiError } from '../../../core/api';
import { NavigationService } from '../../../navigation/navigationRef';
import { openNotificationTarget } from '../../../navigation/notificationNavigation';
import { AppAlert } from '../../../shared/alert';
import { AppNotification, isSameDay } from '../model/notification.types';
import { NotificationStore, useNotificationState } from '../model/notificationStore';

export type NotificationFilter = 'all' | 'unread';

export interface NotificationSection {
  title: string;
  data: AppNotification[];
}

export const useNotificationsViewModel = () => {
  const { items, filters, capabilities, unread, kind, onlyUnread, loaded, loading, error } =
    useNotificationState();
  const [refreshing, setRefreshing] = useState(false);
  const [kindSheet, setKindSheet] = useState(false);

  useEffect(() => {
    // Always refresh when the screen opens
    NotificationStore.load();
  }, []);

  // "Today" / "Earlier" groups, newest first (the server already filtered)
  const sections = useMemo<NotificationSection[]>(() => {
    const now = Date.now();
    const visible = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const today = visible.filter(n => isSameDay(n.createdAt, now));
    const earlier = visible.filter(n => !isSameDay(n.createdAt, now));
    return [
      { title: 'Today', data: today },
      { title: 'Earlier', data: earlier },
    ].filter(s => s.data.length > 0);
  }, [items]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await NotificationStore.load();
    setRefreshing(false);
  }, []);

  const kindOptions = useMemo(() => filterOptions(filters, 'kind'), [filters]);
  const filter: NotificationFilter = onlyUnread ? 'unread' : 'all';

  return {
    sections,
    filter,
    unreadCount: unread,
    totalCount: items.length,
    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    refreshing,

    // Server-built "kind" filter
    kind,
    kindOptions,
    kindLabel: filterLabel(filters, 'kind', kind),
    kindSheet,
    openKindSheet: () => setKindSheet(true),
    closeKindSheet: () => setKindSheet(false),
    setKind: (v: string) => {
      NotificationStore.setFilters({ kind: v });
    },
    canMarkAllRead: capabilities.mark_all_read ?? unread > 0,

    setFilter: (f: NotificationFilter) => {
      NotificationStore.setFilters({ onlyUnread: f === 'unread' });
    },
    onRefresh,
    onRetry: NotificationStore.load,
    // Tap = mark as read, then open the screen the notification points to (if any)
    onPressItem: (n: AppNotification) => {
      NotificationStore.markRead(n.id).catch(e =>
        AppAlert.show('Could not mark as read', toApiError(e).message),
      );
      openNotificationTarget(n.target);
    },
    onMarkAllRead: async () => {
      try {
        const message = await NotificationStore.markAllRead();
        AppAlert.show('Done', message, undefined, { tone: 'success' });
        NotificationStore.load();
      } catch (e) {
        AppAlert.show('Could not mark all as read', toApiError(e).message);
      }
    },
    onBack: NavigationService.goBack,
  };
};
