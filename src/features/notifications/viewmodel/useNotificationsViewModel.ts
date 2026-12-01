import { useCallback, useEffect, useMemo, useState } from 'react';

import { NavigationService } from '../../../navigation/navigationRef';
import { openNotificationTarget } from '../../../navigation/notificationNavigation';
import { AppNotification, isSameDay } from '../model/notification.types';
import { NotificationStore, useNotificationState } from '../model/notificationStore';

export type NotificationFilter = 'all' | 'unread';

export interface NotificationSection {
  title: string;
  data: AppNotification[];
}

export const useNotificationsViewModel = () => {
  const { items, loaded, loading, error } = useNotificationState();
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    NotificationStore.ensureLoaded();
  }, []);

  const unreadCount = useMemo(() => items.filter(n => !n.read).length, [items]);

  // "Today" / "Earlier" groups, newest first
  const sections = useMemo<NotificationSection[]>(() => {
    const now = Date.now();
    const visible = items
      .filter(n => filter === 'all' || !n.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const today = visible.filter(n => isSameDay(n.createdAt, now));
    const earlier = visible.filter(n => !isSameDay(n.createdAt, now));
    return [
      { title: 'Today', data: today },
      { title: 'Earlier', data: earlier },
    ].filter(s => s.data.length > 0);
  }, [items, filter]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await NotificationStore.load();
    setRefreshing(false);
  }, []);

  return {
    sections,
    filter,
    unreadCount,
    totalCount: items.length,
    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    refreshing,

    setFilter,
    onRefresh,
    onRetry: NotificationStore.load,
    // Tap = mark as read, then open the screen the notification points to (if any)
    onPressItem: (n: AppNotification) => {
      NotificationStore.markRead(n.id);
      openNotificationTarget(n.target);
    },
    onMarkAllRead: NotificationStore.markAllRead,
    onBack: NavigationService.goBack,
  };
};
