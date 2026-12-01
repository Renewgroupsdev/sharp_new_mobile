import { ApiError } from '../../../core/api';
import { roleLabel } from '../../users/model/user.types';
import { INSTITUTES, UserService } from '../../users/service/userService';
import {
  ChatEvent,
  ChatMessage,
  ChatPerson,
  Conversation,
  ConversationKind,
  MessageDraft,
  ME,
} from '../model/chat.types';

/**
 * true  = in-memory sample chats + SIMULATED replies (no chat API yet)
 * false = real API. Replace each mock branch with an Api call:
 *           list / people     -> Api.get(ENDPOINTS.CHATS) / the user directory
 *           send              -> Api.post(`${ENDPOINTS.CHATS}/${id}/messages`, draft)  (multipart for files)
 *           pin / delete      -> Api.patch / Api.delete on the conversation or message
 *           createChannel     -> Api.post(ENDPOINTS.CHATS, { kind, title, memberIds })
 *           addMembers        -> Api.post(`${ENDPOINTS.CHATS}/${id}/members`, { ids })
 *           subscribe         -> connect a socket (WebSocket / Firebase / Pusher) and call
 *                                the listener with { type: 'message' | 'typing', ... }
 *         The store, screens and view models stay unchanged.
 */
const USE_MOCK = true;

type Listener = (e: ChatEvent) => void;
const listeners = new Set<Listener>();
const emit = (e: ChatEvent) => listeners.forEach(l => l(e));

const minutesAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

let nextId = 1;
const newId = (prefix: string) => `${prefix}${nextId++}`;

const msg = (
  conversationId: string,
  senderId: string,
  minutes: number,
  part: Partial<ChatMessage> & { text?: string },
): ChatMessage => ({
  id: newId('m'),
  conversationId,
  senderId,
  type: 'text',
  text: '',
  createdAt: minutesAgo(minutes),
  pinned: false,
  deleted: false,
  status: senderId === ME ? 'read' : undefined,
  ...part,
});

// People ids are the user ids from features/users/service/userService.ts ('1'..'20')
const ALL = Array.from({ length: 20 }, (_, i) => String(i + 1));

let conversations: Conversation[] = [
  {
    id: 'c1',
    kind: 'group',
    title: 'Common Floor',
    scope: 'org',
    createdBy: 'system',
    memberIds: ALL.slice(1, 20),
    pinned: false,
    unread: 2,
    messages: [
      msg('c1', '5', 600, { text: 'Good morning everyone. Please check the new timetable.', pinned: true }),
      msg('c1', '8', 590, { text: 'Thanks Meena, noted.' }),
      msg('c1', ME, 580, { text: 'Timetable is final from Monday.', status: 'read' }),
      msg('c1', '12', 35, { type: 'image', text: 'Team lunch today', attachment: { name: 'team_lunch.jpg', sizeBytes: 1.6 * 1048576 } }),
      msg('c1', '13', 20, { text: 'Looks great! 🙂' }),
    ],
  },
  {
    id: 'c2',
    kind: 'group',
    title: 'Mentor group',
    scope: 'custom',
    createdBy: '3',
    memberIds: ['2', '3', '8', '9'],
    pinned: true,
    unread: 0,
    messages: [
      msg('c2', '2', 1500, { text: 'Weekly mentor sync is at 4 PM.', pinned: true }),
      msg('c2', '9', 1490, { text: 'I will join late by 10 minutes.' }),
      msg('c2', ME, 1480, { text: 'Fine. Please share the feedback sheet before the call.', status: 'read' }),
    ],
  },
  {
    id: 'c3',
    kind: 'announcement',
    title: 'All users',
    scope: 'org',
    createdBy: 'system',
    memberIds: ALL,
    pinned: false,
    unread: 1,
    messages: [
      msg('c3', '3', 4000, { text: 'Welcome to SHARP Community! Use this space for official announcements.' }),
      msg('c3', ME, 300, {
        text: 'Annual Meet photos are now in the Gallery.',
        pinned: true,
        status: 'read',
      }),
      msg('c3', '3', 45, { text: 'Reminder: update your profile before 30 Nov.' }),
    ],
  },
  {
    id: 'c4',
    kind: 'announcement',
    title: 'Professional Communication Skills',
    scope: 'course',
    createdBy: 'system',
    memberIds: ['10', '12', '13', '14', '15', '16'],
    pinned: false,
    unread: 0,
    messages: [
      msg('c4', ME, 2900, { text: 'Module 3 assignment is now open. Submit by Friday.', status: 'read' }),
      msg('c4', ME, 2890, {
        type: 'file',
        text: '',
        attachment: { name: 'Module3_Assignment.pdf', sizeBytes: 380 * 1024 },
        status: 'read',
      }),
    ],
  },
  {
    id: 'c5',
    kind: 'personal',
    scope: 'custom',
    createdBy: ME,
    title: '',
    memberIds: ['2'],
    pinned: false,
    unread: 1,
    messages: [
      msg('c5', ME, 200, { text: 'Hi Dinesh, are you free for a quick call?', status: 'read' }),
      msg('c5', '2', 190, { text: 'Yes, give me 10 minutes.' }),
    ],
  },
  {
    id: 'c6',
    kind: 'group',
    title: 'Test',
    scope: 'course',
    createdBy: 'system',
    memberIds: ['3', '4', '5', '6', '12', '13', '14', '15', '16', '17', '18'],
    pinned: false,
    unread: 0,
    messages: [
      msg('c6', '3', 120, { text: '@Arun Kumar need to submit your assignment', pinned: true }),
      msg('c6', '3', 118, {
        type: 'image',
        text: '',
        attachment: { name: 'web-app-manifest-192x192.png', sizeBytes: 21 * 1024 },
      }),
      msg('c6', '3', 55, { text: '@Karthik meet me', pinned: true }),
    ],
  },
  {
    id: 'c7',
    kind: 'group',
    title: 'Professional Communication Skills',
    scope: 'course',
    createdBy: 'system',
    memberIds: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    pinned: false,
    unread: 0,
    messages: [],
  },
];

/** Fake network delay */
const delay = <T>(value: () => T, ms = 250) =>
  new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(value());
      } catch (e) {
        reject(e);
      }
    }, ms);
  });

const notReady = () => new ApiError('unknown', 'Chat API is not configured yet.');

const find = (id: string) => {
  const c = conversations.find(x => x.id === id);
  if (!c) {
    throw new ApiError('client', 'Conversation not found.', 404);
  }
  return c;
};

const replace = (c: Conversation) => {
  conversations = conversations.map(x => (x.id === c.id ? c : x));
  return c;
};

const REPLIES = [
  'Got it, thanks!',
  'Okay, I will check and get back to you.',
  'Sure, will do.',
  'Thanks for letting me know.',
  'Noted. See you then.',
];

/** SIMULATED reply: shows "typing…" and then a message from someone in the chat */
const scheduleReply = (c: Conversation, hadAttachment: boolean) => {
  if (!USE_MOCK || c.kind === 'announcement' || c.memberIds.length === 0) {
    return;
  }
  const who = c.memberIds[Math.floor(Math.random() * c.memberIds.length)];
  setTimeout(() => emit({ type: 'typing', conversationId: c.id, userId: who }), 700);
  setTimeout(() => {
    const live = conversations.find(x => x.id === c.id);
    if (!live) {
      return;
    }
    const reply = msg(c.id, who, 0, {
      text: hadAttachment ? 'Received the file, thanks.' : REPLIES[Math.floor(Math.random() * REPLIES.length)],
    });
    replace({ ...live, unread: live.unread + 1, messages: [...live.messages, reply] });
    emit({ type: 'message', message: reply });
  }, 2800);
};

export const ChatService = {
  list(): Promise<Conversation[]> {
    return USE_MOCK ? delay(() => conversations.map(c => ({ ...c })), 500) : Promise.reject(notReady());
  },

  /** The user directory, from User Management */
  async people(): Promise<ChatPerson[]> {
    if (!USE_MOCK) {
      throw notReady();
    }
    const users = await UserService.list();
    return users.map(u => ({
      id: u.id,
      name: u.name,
      roleKey: u.role,
      roleLabel: roleLabel(u.role),
      instituteId: u.instituteId,
      instituteName: INSTITUTES.find(i => i.id === u.instituteId)?.name ?? '',
      batch: u.batch,
      code: u.code,
      lastSeen: u.lastSignIn,
    }));
  },

  send(conversationId: string, draft: MessageDraft): Promise<ChatMessage> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const c = find(conversationId);
      const sent = msg(conversationId, ME, 0, {
        type: draft.type,
        text: draft.text,
        attachment: draft.attachment,
        status: 'sent',
      });
      replace({ ...c, messages: [...c.messages, sent] });
      scheduleReply(c, !!draft.attachment);
      return sent;
    }, 200);
  },

  setConversationPinned(id: string, pinned: boolean): Promise<void> {
    return USE_MOCK
      ? delay(() => {
          replace({ ...find(id), pinned });
        }, 100)
      : Promise.reject(notReady());
  },

  setMessagePinned(conversationId: string, messageId: string, pinned: boolean): Promise<void> {
    return USE_MOCK
      ? delay(() => {
          const c = find(conversationId);
          replace({ ...c, messages: c.messages.map(m => (m.id === messageId ? { ...m, pinned } : m)) });
        }, 100)
      : Promise.reject(notReady());
  },

  deleteMessage(conversationId: string, messageId: string): Promise<void> {
    return USE_MOCK
      ? delay(() => {
          const c = find(conversationId);
          replace({
            ...c,
            messages: c.messages.map(m =>
              m.id === messageId ? { ...m, deleted: true, text: '', attachment: undefined, pinned: false } : m,
            ),
          });
        }, 100)
      : Promise.reject(notReady());
  },

  markRead(conversationId: string): Promise<void> {
    return USE_MOCK
      ? delay(() => {
          replace({ ...find(conversationId), unread: 0 });
        }, 50)
      : Promise.reject(notReady());
  },

  /** Opens the personal chat with this person, creating it the first time */
  openPersonal(userId: string): Promise<Conversation> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const existing = conversations.find(c => c.kind === 'personal' && c.memberIds[0] === userId);
      if (existing) {
        return { ...existing };
      }
      const created: Conversation = {
        id: newId('c'),
        kind: 'personal',
        scope: 'custom',
        createdBy: ME,
        title: '',
        memberIds: [userId],
        pinned: false,
        unread: 0,
        messages: [],
      };
      conversations = [created, ...conversations];
      return { ...created };
    }, 150);
  },

  createChannel(kind: Exclude<ConversationKind, 'personal'>, title: string, memberIds: string[]): Promise<Conversation> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const created: Conversation = {
        id: newId('c'),
        kind,
        // Groups made in the app are "custom"; org-wide and course groups are made by the system
        scope: 'custom',
        createdBy: ME,
        title: title.trim(),
        memberIds,
        pinned: false,
        unread: 0,
        messages: [],
      };
      conversations = [created, ...conversations];
      return { ...created };
    }, 300);
  },

  /**
   * Removes one person from a group. Org-wide groups cannot be edited, and Admin / Super Admin /
   * OB are in every group (the server must enforce this too).
   */
  async removeMember(conversationId: string, userId: string): Promise<void> {
    if (!USE_MOCK) {
      throw notReady();
    }
    const c = find(conversationId);
    if (c.scope === 'org') {
      throw new ApiError('client', 'Everyone is in an org-wide group. It cannot be edited.', 403);
    }
    const user = (await UserService.list()).find(u => u.id === userId);
    if (user && ['admin', 'super_admin', 'ob'].includes(user.role)) {
      throw new ApiError('client', 'Admins, Super Admins and OBs are in every group.', 403);
    }
    await delay(() => {
      replace({ ...find(conversationId), memberIds: find(conversationId).memberIds.filter(id => id !== userId) });
    }, 200);
  },

  /** Only custom groups can be renamed */
  renameConversation(conversationId: string, title: string): Promise<void> {
    return USE_MOCK
      ? delay(() => {
          const c = find(conversationId);
          if (c.scope !== 'custom') {
            throw new ApiError('client', 'Only custom groups can be renamed.', 403);
          }
          replace({ ...c, title: title.trim() });
        }, 200)
      : Promise.reject(notReady());
  },

  addMembers(conversationId: string, ids: string[]): Promise<Conversation> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const c = find(conversationId);
      return { ...replace({ ...c, memberIds: Array.from(new Set([...c.memberIds, ...ids])) }) };
    }, 300);
  },

  /** Live updates (new messages, typing). Returns the unsubscribe function. */
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
