import { Api, ApiEnvelope, cleanParams, FilterDef, ListData, unwrap } from '../../../core/api';
import { AppNotification, NotificationKind, NotificationTarget } from '../model/notification.types';

/** Paths are relative to the role prefix (the API client adds `{role_id}/`) */
const NOTIFICATIONS = 'notifications';
const READ_ALL = 'notifications/read-all';
const UNREAD_COUNT = 'notifications/unread-count';
const readPath = (id: string) => `notifications/${id}/read`;

interface NotificationDto {
  id: string | number;
  kind: NotificationKind;
  title: string;
  message: string;
  created_at: string;
  read: boolean;
  target?: Record<string, unknown> | null;
  actions?: string[];
}

export interface NotificationQuery {
  /** Server filter value of `kind` ("all" = none) */
  kind?: string;
  unread?: boolean;
}

export interface NotificationList {
  items: AppNotification[];
  filters: FilterDef[];
  capabilities: Record<string, boolean>;
  /** From the `unread` stat, when the server sends one */
  unread: number | null;
}

const mapTarget = (t: NotificationDto['target']): NotificationTarget | undefined => {
  if (!t || typeof t.screen !== 'string') {
    return undefined;
  }
  switch (t.screen) {
    case 'galleryEvent':
      return { screen: 'galleryEvent', eventId: String(t.eventId ?? t.event_id ?? '') };
    case 'chatRoom':
      return {
        screen: 'chatRoom',
        conversationId: String(t.conversationId ?? t.conversation_id ?? ''),
        messageId: t.messageId != null || t.message_id != null ? String(t.messageId ?? t.message_id) : undefined,
      };
    case 'pinned': {
      const cid = t.conversationId ?? t.conversation_id;
      return { screen: 'pinned', conversationId: cid != null ? String(cid) : undefined };
    }
    case 'module':
      return { screen: 'module', key: String(t.key ?? '') };
    default:
      return t as unknown as NotificationTarget;
  }
};

const mapNotification = (d: NotificationDto): AppNotification => ({
  id: String(d.id),
  kind: d.kind,
  title: d.title,
  message: d.message,
  createdAt: d.created_at,
  read: !!d.read,
  target: mapTarget(d.target),
  actions: d.actions ?? [],
});

export const NotificationService = {
  /** signal first, so it works directly with useApi() */
  async list(signal?: AbortSignal, query: NotificationQuery = {}): Promise<NotificationList> {
    const res = await Api.get<ApiEnvelope<ListData<NotificationDto>>>(NOTIFICATIONS, {
      signal,
      params: cleanParams({ kind: query.kind, unread: query.unread ? 1 : undefined, per_page: 100 }),
    });
    const data = unwrap(res);
    const unread = data.stats?.find(s => s.key === 'unread')?.value;
    return {
      items: (data.items ?? []).map(mapNotification),
      filters: data.filters ?? [],
      capabilities: data.capabilities ?? {},
      unread: unread === undefined ? null : Number(unread),
    };
  },

  /** Bell badge */
  async unreadCount(signal?: AbortSignal): Promise<number> {
    const res = await Api.get<ApiEnvelope<{ count: number }>>(UNREAD_COUNT, { signal });
    return Number(unwrap(res).count ?? 0);
  },

  async markRead(id: string): Promise<AppNotification | null> {
    const res = await Api.post<ApiEnvelope<{ item?: NotificationDto }>>(readPath(id));
    const item = unwrap(res)?.item;
    return item ? mapNotification(item) : null;
  },

  /** Returns the server message ("4 notifications marked as read.") */
  async markAllRead(): Promise<{ updated: number; message: string }> {
    const res = await Api.post<ApiEnvelope<{ updated: number }>>(READ_ALL);
    const data = unwrap(res);
    return { updated: Number(data?.updated ?? 0), message: res.message };
  },
};
