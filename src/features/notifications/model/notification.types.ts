/** What a notification is about: picks its icon */
export type NotificationKind =
  | 'user'
  | 'course'
  | 'attendance'
  | 'certificate'
  | 'community'
  | 'security'
  | 'system';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  /** ISO date-time */
  createdAt: string;
  read: boolean;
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
