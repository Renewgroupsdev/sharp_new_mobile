import {
  Api,
  ApiEnvelope,
  ApiError,
  cleanParams,
  ListData,
  resolveMediaUrl,
  unwrap,
  unwrapFull,
} from '../../../core/api';
import { getSessionUser } from '../../login/model/sessionUser';
import {
  Attachment,
  ChatMessage,
  ChatPerson,
  Conversation,
  ConversationKind,
  GroupScope,
  MessageDraft,
  MessageType,
  ME,
  RoomCapabilities,
} from '../model/chat.types';

// Paths WITHOUT the role prefix: the API client adds `{role_id}/`.
const CONVERSATIONS = 'chat/conversations';
const PEOPLE = 'chat/people';
const PINNED = 'chat/pinned';
const UPLOADS = 'uploads';
const convPath = (id: string) => `${CONVERSATIONS}/${id}`;
const messagesPath = (id: string) => `${convPath(id)}/messages`;
const messagePath = (id: string, messageId: string) => `${messagesPath(id)}/${messageId}`;
const membersPath = (id: string) => `${convPath(id)}/members`;

const PER_PAGE = 100;
const MESSAGE_PAGE = 100;
const UPLOAD_TIMEOUT = 120000;

interface RawAttachment {
  name?: string | null;
  size_bytes?: number | null;
  url?: string | null;
}

interface RawMessage {
  id: string | number;
  conversation_id?: string | number | null;
  sender_id?: string | number | null;
  sender_name?: string | null;
  type?: string | null;
  text?: string | null;
  attachment?: RawAttachment | null;
  created_at?: string | null;
  pinned?: boolean | null;
  deleted?: boolean | null;
  status?: string | null;
  actions?: string[] | null;
}

interface RawConversation {
  id: string | number;
  kind?: string | null;
  scope?: string | null;
  title?: string | null;
  created_by?: string | number | null;
  member_ids?: (string | number)[] | null;
  member_count?: number | null;
  message_count?: number | null;
  pinned?: boolean | null;
  unread?: number | null;
  last_message?: RawMessage | null;
  actions?: string[] | null;
}

interface RawPerson {
  id: string | number;
  name?: string | null;
  role_key?: string | null;
  role_label?: string | null;
  institute_id?: string | number | null;
  institute_name?: string | null;
  batch?: string | null;
  code?: string | null;
  last_seen?: string | null;
}

interface RawCapabilities {
  send?: boolean;
  mention?: boolean;
  manage?: boolean;
  delete_any?: boolean;
}

/** The logged-in user's id, as a string ('' when unknown) */
const myId = () => {
  const id = getSessionUser()?.id;
  return id === undefined || id === null ? '' : String(id);
};

/** Own messages / own groups use the ME id inside the app */
const personId = (raw: string | number | null | undefined) => {
  const id = raw === undefined || raw === null ? '' : String(raw);
  return id !== '' && id === myId() ? ME : id;
};

const MESSAGE_TYPES: MessageType[] = ['text', 'image', 'video', 'file'];
const KINDS: ConversationKind[] = ['group', 'personal', 'announcement'];
const SCOPES: GroupScope[] = ['org', 'course', 'custom'];

const toAttachment = (a: RawAttachment | null | undefined): Attachment | undefined =>
  a ? { name: a.name ?? 'File', sizeBytes: a.size_bytes ?? 0, uri: resolveMediaUrl(a.url) } : undefined;

const toMessage = (r: RawMessage, conversationId?: string): ChatMessage => {
  const sender = personId(r.sender_id);
  const type = (r.type ?? 'text') as MessageType;
  return {
    id: String(r.id),
    conversationId: conversationId ?? String(r.conversation_id ?? ''),
    senderId: sender,
    senderName: r.sender_name ?? undefined,
    type: MESSAGE_TYPES.includes(type) ? type : 'text',
    text: r.text ?? '',
    attachment: toAttachment(r.attachment),
    createdAt: r.created_at ?? new Date().toISOString(),
    pinned: !!r.pinned,
    deleted: !!r.deleted,
    status: sender === ME ? (r.status === 'read' ? 'read' : 'sent') : undefined,
    actions: r.actions ?? [],
  };
};

const toConversation = (r: RawConversation): Conversation => {
  const id = String(r.id);
  const kind = (r.kind ?? 'group') as ConversationKind;
  const scope = (r.scope ?? 'custom') as GroupScope;
  const me = myId();
  const creator = r.created_by === undefined || r.created_by === null ? 'system' : personId(r.created_by);
  return {
    id,
    kind: KINDS.includes(kind) ? kind : 'group',
    scope: SCOPES.includes(scope) ? scope : 'custom',
    title: r.title ?? '',
    createdBy: creator === '' ? 'system' : creator,
    memberIds: (r.member_ids ?? []).map(String).filter(m => m !== me),
    pinned: !!r.pinned,
    unread: r.unread ?? 0,
    messages: r.last_message ? [toMessage(r.last_message, id)] : [],
    actions: r.actions ?? [],
    messageCount: r.message_count ?? undefined,
  };
};

const toPerson = (r: RawPerson): ChatPerson => ({
  id: String(r.id),
  name: r.name ?? '',
  roleKey: r.role_key ?? '',
  roleLabel: r.role_label ?? r.role_key ?? '',
  instituteId: r.institute_id === undefined || r.institute_id === null ? null : String(r.institute_id),
  instituteName: r.institute_name ?? '',
  batch: r.batch ?? '',
  code: r.code ?? '',
  lastSeen: r.last_seen ?? null,
});

const toCapabilities = (c: RawCapabilities | null | undefined): RoomCapabilities => ({
  send: c?.send ?? true,
  mention: c?.mention ?? true,
  manage: !!c?.manage,
  deleteAny: !!c?.delete_any,
});

/** React Native FormData part for a local file */
const filePart = (a: Attachment, kind: string) => {
  if (!a.uri) {
    throw new ApiError('client', `${a.name} has no file path on the phone, so it cannot be uploaded.`, 422);
  }
  return {
    uri: a.uri,
    name: a.name,
    type:
      a.mime ?? (kind === 'image' ? 'image/jpeg' : kind === 'video' ? 'video/mp4' : 'application/octet-stream'),
  };
};

export interface ChatListResult {
  conversations: Conversation[];
  pinnedTotal: number | null;
  capabilities: Record<string, boolean>;
}

export interface RoomResult {
  conversation: Conversation;
  members: ChatPerson[];
  capabilities: RoomCapabilities;
}

export interface PinnedResult {
  conversationId: string;
  message: ChatMessage;
}

/**
 * Chat over the real API (docs/api/API_ENDPOINTS.md sections 22 to 25).
 * No realtime yet: the store refreshes on pull-to-refresh and polls the open room every 10 s
 * (GET .../messages?after=<last_id>). A socket can replace the polling later with no shape change.
 */
export const ChatService = {
  /** Chats with their last message. The app filters tabs / search locally (tabs come with the same data). */
  async list(signal?: AbortSignal): Promise<ChatListResult> {
    const data = unwrap(
      await Api.get<ApiEnvelope<ListData<RawConversation>>>(CONVERSATIONS, {
        signal,
        params: { per_page: PER_PAGE },
      }),
    );
    const pinned = data.stats?.find(s => s.key === 'pinned_total')?.value;
    return {
      conversations: (data.items ?? []).map(toConversation),
      pinnedTotal: pinned === undefined ? null : Number(pinned),
      capabilities: data.capabilities ?? {},
    };
  },

  /** Admin screen rows: same chats, with the manage actions (rename, members, delete) */
  async listManaged(signal?: AbortSignal): Promise<Conversation[]> {
    const data = unwrap(
      await Api.get<ApiEnvelope<ListData<RawConversation>>>(CONVERSATIONS, {
        signal,
        params: { manage: 1, per_page: PER_PAGE },
      }),
    );
    return (data.items ?? []).map(toConversation);
  },

  /** The user directory you can chat with */
  async people(signal?: AbortSignal, search?: string): Promise<ChatPerson[]> {
    const data = unwrap(
      await Api.get<ApiEnvelope<ListData<RawPerson>>>(PEOPLE, {
        signal,
        params: cleanParams({ per_page: PER_PAGE, search: search?.trim() }),
      }),
    );
    return (data.items ?? []).map(toPerson).filter(p => p.id !== myId());
  },

  /** One chat with its members and what I may do in it */
  async room(id: string): Promise<RoomResult> {
    const data = unwrap(
      await Api.get<
        ApiEnvelope<{ item: RawConversation; members?: RawPerson[]; capabilities?: RawCapabilities }>
      >(convPath(id)),
    );
    return {
      conversation: toConversation(data.item),
      members: (data.members ?? []).map(toPerson).filter(p => p.id !== myId()),
      capabilities: toCapabilities(data.capabilities),
    };
  },

  /** Latest messages (oldest first). With `after`, only the ones newer than that message id. */
  async messages(conversationId: string, after?: string, signal?: AbortSignal): Promise<ChatMessage[]> {
    const data = unwrap(
      await Api.get<ApiEnvelope<{ items: RawMessage[] }>>(messagesPath(conversationId), {
        signal,
        params: cleanParams({ limit: MESSAGE_PAGE, after }),
      }),
    );
    return (data.items ?? [])
      .map(m => toMessage(m, conversationId))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  /** Pinned messages of one chat, or of every chat */
  async pinned(conversationId?: string, signal?: AbortSignal): Promise<PinnedResult[]> {
    const data = unwrap(
      await Api.get<ApiEnvelope<{ items: { message: RawMessage; conversation?: { id: string | number } }[] }>>(
        PINNED,
        { signal, params: cleanParams({ conversation_id: conversationId }) },
      ),
    );
    return (data.items ?? []).map(i => {
      const cid = String(i.conversation?.id ?? i.message.conversation_id ?? conversationId ?? '');
      return { conversationId: cid, message: toMessage(i.message, cid) };
    });
  },

  /** Uploads the file first (when there is one), then posts the message with its id */
  async send(conversationId: string, draft: MessageDraft): Promise<ChatMessage> {
    let attachmentId: string | undefined;
    if (draft.attachment) {
      const kind = draft.type === 'file' ? 'document' : draft.type;
      const body = new FormData();
      body.append('file', filePart(draft.attachment, draft.type) as unknown as Blob);
      body.append('type', kind);
      const up = unwrap(
        await Api.post<ApiEnvelope<{ id: string | number }>, FormData>(UPLOADS, body, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: UPLOAD_TIMEOUT,
        }),
      );
      attachmentId = String(up.id);
    }
    const data = unwrap(
      await Api.post<ApiEnvelope<{ item: RawMessage }>>(messagesPath(conversationId), {
        type: draft.type,
        text: draft.text,
        attachment_id: attachmentId,
      }),
    );
    return toMessage(data.item, conversationId);
  },

  async setConversationPinned(id: string, pinned: boolean): Promise<void> {
    unwrapFull(await Api.post<ApiEnvelope<unknown>>(`${convPath(id)}/${pinned ? 'pin' : 'unpin'}`));
  },

  async setMessagePinned(conversationId: string, messageId: string, pinned: boolean): Promise<void> {
    unwrapFull(
      await Api.post<ApiEnvelope<unknown>>(`${messagePath(conversationId, messageId)}/${pinned ? 'pin' : 'unpin'}`),
    );
  },

  async deleteMessage(conversationId: string, messageId: string): Promise<void> {
    unwrapFull(await Api.delete<ApiEnvelope<unknown>>(messagePath(conversationId, messageId)));
  },

  async markRead(conversationId: string): Promise<void> {
    unwrapFull(await Api.post<ApiEnvelope<{ unread: number }>>(`${convPath(conversationId)}/read`));
  },

  /** Personal chats are hidden in the app. The endpoint only documents group / announcement. */
  async openPersonal(userId: string): Promise<Conversation> {
    const data = unwrap(
      await Api.post<ApiEnvelope<{ item: RawConversation }>>(CONVERSATIONS, {
        kind: 'personal',
        member_ids: [userId],
      }),
    );
    return toConversation(data.item);
  },

  async createChannel(
    kind: Exclude<ConversationKind, 'personal'>,
    title: string,
    memberIds: string[],
  ): Promise<Conversation> {
    const data = unwrap(
      await Api.post<ApiEnvelope<{ item: RawConversation }>>(CONVERSATIONS, {
        kind,
        title: title.trim(),
        member_ids: memberIds,
      }),
    );
    return toConversation(data.item);
  },

  /** The server refuses org-wide groups and locked roles (Admin, Super Admin, OB) with 403 */
  async removeMember(conversationId: string, userId: string): Promise<void> {
    unwrapFull(await Api.delete<ApiEnvelope<unknown>>(`${membersPath(conversationId)}/${userId}`));
  },

  /** The server refuses non-custom groups with 403 */
  async renameConversation(conversationId: string, title: string): Promise<void> {
    unwrapFull(await Api.put<ApiEnvelope<unknown>>(convPath(conversationId), { title: title.trim() }));
  },

  async addMembers(conversationId: string, ids: string[]): Promise<Conversation> {
    const data = unwrap(
      await Api.post<ApiEnvelope<{ item: RawConversation }>>(membersPath(conversationId), { user_ids: ids }),
    );
    return toConversation(data.item);
  },
};
