import { CHAT_ATTACHMENT } from '../../../core/constants/appConstants';
import { formatFileSize } from '../../gallery/model/gallery.types';
import { usePermissions } from '../../../core/permissions';

/** id used for the logged-in user inside conversations */
export const ME = 'me';

export type ConversationKind = 'group' | 'personal' | 'announcement';
export type MessageType = 'text' | 'image' | 'video' | 'file';

export interface Attachment {
  name: string;
  sizeBytes: number;
  /** Local file or server URL. Without one a tinted placeholder is drawn. */
  uri?: string;
  /** Real file type from the picker, e.g. "image/png". Sent with the upload. */
  mime?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  /** ME or a person id */
  senderId: string;
  type: MessageType;
  /** Message text, or the caption of an attachment */
  text: string;
  attachment?: Attachment;
  /** ISO date-time */
  createdAt: string;
  pinned: boolean;
  deleted: boolean;
  /** Only for my own messages */
  status?: 'sending' | 'sent' | 'read';
  /** Sender name as the server sent it (fallback when the person is not in the directory) */
  senderName?: string;
  /** What this user may do on this message: "pin", "delete". Undefined = not from the server yet. */
  actions?: string[];
}

/** Where a group comes from: everyone, a course (made automatically), or made by a person */
export type GroupScope = 'org' | 'course' | 'custom';

export const SCOPE_LABEL: Record<GroupScope, string> = {
  org: 'Org-wide',
  course: 'Course',
  custom: 'Custom',
};

export interface Conversation {
  id: string;
  kind: ConversationKind;
  scope: GroupScope;
  /** 'system', a person id, or ME */
  createdBy: string;
  /** Group / channel name. For a personal chat the other person's name is used. */
  title: string;
  /** Everyone except me */
  memberIds: string[];
  pinned: boolean;
  unread: number;
  /** Loaded messages, oldest first. The list only has the last one; the room loads the rest. */
  messages: ChatMessage[];
  /** What this user may do on this chat: "open", "pin", "unpin", "rename", "members", "delete" */
  actions: string[];
  /** Total messages, when the server sends it */
  messageCount?: number;
}

/** What the user may do inside one chat room (GET chat/conversations/{id} capabilities) */
export interface RoomCapabilities {
  send: boolean;
  mention: boolean;
  manage: boolean;
  deleteAny: boolean;
}

/** Someone you can chat with (the user directory) */
export interface ChatPerson {
  id: string;
  name: string;
  roleKey: string;
  roleLabel: string;
  instituteId: string | null;
  instituteName: string;
  batch: string;
  code: string;
  /** ISO date-time of the last sign-in, null = never */
  lastSeen: string | null;
}

export interface MessageDraft {
  type: MessageType;
  text: string;
  attachment?: Attachment;
}

export type AttachmentKind = 'image' | 'video' | 'file';

/* ---------- Permissions ---------- */

/** What the logged-in user may do in chat (from their role's permissions) */
export const useChatAccess = () => {
  const granted = usePermissions();
  return { canUse: granted.has('chat.use'), canManage: granted.has('chat.manage') };
};
export type ChatAccess = ReturnType<typeof useChatAccess>;

/* ---------- Attachments ---------- */

const ATTACHMENT_LIMIT_MB: Record<AttachmentKind, number> = {
  image: CHAT_ATTACHMENT.MAX_IMAGE_MB,
  video: CHAT_ATTACHMENT.MAX_VIDEO_MB,
  file: CHAT_ATTACHMENT.MAX_FILE_MB,
};

const KIND_WORD: Record<AttachmentKind, string> = {
  image: 'Photos',
  video: 'Videos',
  file: 'Documents',
};

/** null = fine, otherwise the error to show */
export const validateAttachment = (kind: AttachmentKind, a: Attachment): string | null => {
  const limit = ATTACHMENT_LIMIT_MB[kind];
  if (a.sizeBytes > limit * 1024 * 1024) {
    return `${a.name} is ${formatFileSize(a.sizeBytes)}. ${KIND_WORD[kind]} must be ${limit} MB or smaller.`;
  }
  return null;
};

/* ---------- Display helpers ---------- */

export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('') || '?';

const AVATAR_COLORS = ['#1B9AD6', '#6B46B5', '#0F7B83', '#314A9E', '#B8561C', '#1E6B3E', '#A1306B', '#8A5A00'];

/** Same name -> same colour everywhere */
export const colorFor = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 997;
  }
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

const pad = (n: number) => String(n).padStart(2, '0');

/** "10:47 AM" */
export const formatTime = (iso: string) => {
  const d = new Date(iso);
  const h = d.getHours();
  return `${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const dayWord = (d: Date, now: Date) => {
  if (sameDay(d, now)) {
    return 'Today';
  }
  if (sameDay(d, new Date(now.getTime() - 86400000))) {
    return 'Yesterday';
  }
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Chat list time: "10:47 AM", "Yesterday" or "28 Nov" */
export const formatListTime = (iso: string, now = new Date()) => {
  const d = new Date(iso);
  if (sameDay(d, now)) {
    return formatTime(iso);
  }
  const word = dayWord(d, now);
  return word === 'Yesterday' ? word : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

/** Day separator inside a chat: "Today", "Yesterday" or "28 Nov 2026" */
export const formatDayHeader = (iso: string, now = new Date()) => dayWord(new Date(iso), now);

export const isSameDay = (a: string, b: string) => sameDay(new Date(a), new Date(b));

export const isOnline = (p: ChatPerson, now = Date.now()) =>
  !!p.lastSeen && now - new Date(p.lastSeen).getTime() < 15 * 60 * 1000;

/** "online", "last seen 28 Nov" or "never signed in" */
export const presenceText = (p: ChatPerson) => {
  if (isOnline(p)) {
    return 'online';
  }
  if (!p.lastSeen) {
    return 'never signed in';
  }
  return `last seen ${new Date(p.lastSeen).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
};

export const memberCount = (c: Conversation) => c.memberIds.length + 1;

/** These roles are in every group and cannot be removed from one */
export const LOCKED_MEMBER_ROLES = ['admin', 'super_admin', 'ob'];

export const isLockedMember = (p: Pick<ChatPerson, 'roleKey'>) => LOCKED_MEMBER_ROLES.includes(p.roleKey);

/** "#9" style number shown next to a group name */
export const conversationNumber = (c: Conversation) => c.id.replace(/\D/g, '') || c.id;

/** Pinned (and not deleted) messages of a chat, newest first */
export const pinnedMessagesOf = (c: Conversation) =>
  c.messages.filter(m => m.pinned && !m.deleted).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/** Chat title: the group name, or the other person's name in a personal chat */
export const conversationTitle = (c: Conversation, nameById: (id: string) => string | undefined) =>
  c.kind === 'personal' ? nameById(c.memberIds[0]) ?? 'Unknown user' : c.title;

/** "26 Nov, 3:39 PM" */
export const formatActivity = (iso: string) =>
  `${new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${formatTime(iso)}`;

/** Last-message line shown in the chat list */
export const previewText = (m: ChatMessage | undefined, senderName: string) => {
  if (!m) {
    return 'No messages yet';
  }
  if (m.deleted) {
    return 'Message deleted';
  }
  const body =
    m.type === 'image'
      ? m.text || 'Photo'
      : m.type === 'video'
      ? m.text || 'Video'
      : m.type === 'file'
      ? m.attachment?.name ?? 'Document'
      : m.text;
  return senderName ? `${senderName}: ${body}` : body;
};

export interface TextPart {
  text: string;
  mention: boolean;
}

/** Splits "hi @Dinesh see this" into plain and @mention parts (names must be known members) */
export const splitMentions = (text: string, names: string[]): TextPart[] => {
  const sorted = [...names].sort((a, b) => b.length - a.length);
  const parts: TextPart[] = [];
  let plain = '';
  let i = 0;
  while (i < text.length) {
    if (text[i] === '@') {
      const hit = sorted.find(n => text.substr(i + 1, n.length).toLowerCase() === n.toLowerCase());
      if (hit) {
        if (plain) {
          parts.push({ text: plain, mention: false });
          plain = '';
        }
        parts.push({ text: `@${text.substr(i + 1, hit.length)}`, mention: true });
        i += hit.length + 1;
        continue;
      }
    }
    plain += text[i];
    i++;
  }
  if (plain) {
    parts.push({ text: plain, mention: false });
  }
  return parts;
};
