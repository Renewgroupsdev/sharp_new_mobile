/** What a notification is about: picks its icon */
export type NotificationKind =
  | 'user'
  | 'course'
  | 'attendance'
  | 'certificate'
  | 'community'
  | 'chat'
  | 'gallery'
  | 'security'
  | 'system';

/**
 * Where tapping a notification goes. Plain data (strings only), so the server can send it
 * in a notification or push payload, e.g. { "screen": "chatRoom", "conversationId": "c2" }.
 * Opened by openNotificationTarget() in navigation/notificationNavigation.ts.
 * No target = the notification only gets marked as read.
 */
export type NotificationTarget =
  | { screen: 'users' }
  | { screen: 'institutes' }
  | { screen: 'batches' }
  | { screen: 'gallery' }
  | { screen: 'galleryEvent'; eventId: string }
  | { screen: 'chat' }
  | { screen: 'chatRoom'; conversationId: string; messageId?: string }
  | { screen: 'pinned'; conversationId?: string }
  | { screen: 'community' }
  | { screen: 'notifications' }
  /** A side-menu section that has no screen of its own yet (shows "Coming soon") */
  | { screen: 'module'; key: string };

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  /** ISO date-time */
  createdAt: string;
  read: boolean;
  /** Screen to open when the notification is tapped */
  target?: NotificationTarget;
  /** What this user may do on this row, from the server ("read") */
  actions?: string[];
}

/** "Just now", "15 min ago", "3 h ago", "Yesterday", "12 Nov" */
export const timeAgo = (iso: string, now = Date.now()) => {
  const diffMin = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) {
    return 'Just now';
  }
  if (diffMin < 60) {
    return `${diffMin} min ago`;
  }
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24 && isSameDay(iso, now)) {
    return `${diffH} h ago`;
  }
  if (isSameDay(iso, now - 86400000)) {
    return 'Yesterday';
  }
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export const isSameDay = (iso: string, ref: number) => {
  const a = new Date(iso);
  const b = new Date(ref);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};
