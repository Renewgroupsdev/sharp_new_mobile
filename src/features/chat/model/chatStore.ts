import { useSyncExternalStore } from 'react';

import { toApiError } from '../../../core/api';
import { CHAT_PINS } from '../../../core/constants/appConstants';
import { AppAlert } from '../../../shared/alert';
import { ChatService } from '../service/chatService';
import {
  ChatMessage,
  ChatPerson,
  Conversation,
  ConversationKind,
  MessageDraft,
  ME,
  pinnedMessagesOf,
  RoomCapabilities,
  useChatAccess,
} from './chat.types';

interface State {
  conversations: Conversation[];
  people: ChatPerson[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  /** conversationId -> who is typing. No realtime yet, so always empty. */
  typing: Record<string, string | undefined>;
  /** The chat room that is open (its new messages count as read at once) */
  activeId: string | null;
  /** Screen capabilities from the chat list: create_group, create_channel, manage */
  capabilities: Record<string, boolean>;
  /** conversationId -> what I may do inside that room */
  roomCaps: Record<string, RoomCapabilities | undefined>;
  /** conversationId -> admin actions (rename, members, delete) from the manage list */
  manageActions: Record<string, string[] | undefined>;
  /** Pinned messages across every chat, from the server stats (null = not sent) */
  pinnedTotal: number | null;
}

const EMPTY: State = {
  conversations: [],
  people: [],
  loaded: false,
  loading: false,
  error: null,
  typing: {},
  activeId: null,
  capabilities: {},
  roomCaps: {},
  manageActions: {},
  pinnedTotal: null,
};

let state: State = EMPTY;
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

export const getChatState = () => state;

/** Adds new messages and replaces known ones by id, oldest first */
const mergeMessages = (old: ChatMessage[], incoming: ChatMessage[]) => {
  const byId = new Map(old.map(m => [m.id, m]));
  incoming.forEach(m => byId.set(m.id, m));
  return Array.from(byId.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
};

/** Fresh server data, keeping the messages already loaded for that chat */
const mergeConversation = (old: Conversation | undefined, fresh: Conversation): Conversation =>
  old ? { ...fresh, messages: mergeMessages(old.messages, fresh.messages) } : fresh;

const upsert = (c: Conversation) => {
  const old = state.conversations.find(x => x.id === c.id);
  setState({
    conversations: old
      ? state.conversations.map(x => (x.id === c.id ? mergeConversation(old, c) : x))
      : [c, ...state.conversations],
  });
};

const patchConversation = (id: string, fn: (c: Conversation) => Conversation) =>
  setState({ conversations: state.conversations.map(c => (c.id === id ? fn(c) : c)) });

const addPeople = (found: ChatPerson[]) => {
  const known = new Set(state.people.map(p => p.id));
  const extra = found.filter(p => !known.has(p.id));
  if (extra.length > 0) {
    setState({ people: [...state.people, ...extra] });
  }
};

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/** Last message id that came from the server (temporary ones are skipped) */
const lastServerId = (c: Conversation | undefined) =>
  [...(c?.messages ?? [])].reverse().find(m => !m.id.startsWith('tmp-'))?.id;

export const ChatStore = {
  async load() {
    if (state.loading) {
      return;
    }
    setState({ loading: true, error: null });
    try {
      const [list, people] = await Promise.all([ChatService.list(), ChatService.people()]);
      const old = new Map(state.conversations.map(c => [c.id, c]));
      setState({
        conversations: list.conversations.map(c => mergeConversation(old.get(c.id), c)),
        people,
        capabilities: list.capabilities,
        pinnedTotal: list.pinnedTotal,
        loaded: true,
        loading: false,
      });
    } catch (e) {
      setState({ loading: false, error: toApiError(e).message });
    }
  },

  ensureLoaded() {
    if (!state.loaded && !state.loading) {
      ChatStore.load();
    }
  },

  /** Opens a room: members, what I may do, and the latest messages */
  async loadRoom(id: string) {
    try {
      const [room, messages] = await Promise.all([ChatService.room(id), ChatService.messages(id)]);
      addPeople(room.members);
      setState({ roomCaps: { ...state.roomCaps, [id]: room.capabilities } });
      upsert({
        ...room.conversation,
        memberIds: room.members.length > 0 ? room.members.map(m => m.id) : room.conversation.memberIds,
        messages,
      });
    } catch (e) {
      showError('Could not open chat', e);
    }
  },

  /** Polled every 10 s while a room is open: only messages newer than the last one we have */
  async pollRoom(id: string) {
    const c = state.conversations.find(x => x.id === id);
    if (!c) {
      return;
    }
    try {
      const fresh = await ChatService.messages(id, lastServerId(c));
      if (fresh.length === 0) {
        return;
      }
      const have = new Set(c.messages.map(m => m.id));
      const added = fresh.filter(m => !have.has(m.id));
      patchConversation(id, old => ({ ...old, messages: mergeMessages(old.messages, fresh) }));
      if (added.some(m => m.senderId !== ME) && state.activeId === id) {
        ChatService.markRead(id).catch(() => undefined);
      }
    } catch {
      // The next poll tries again
    }
  },

  /** Admin list: adds the manage actions of every chat */
  async loadManaged() {
    try {
      const rows = await ChatService.listManaged();
      const actions: Record<string, string[]> = {};
      rows.forEach(r => {
        actions[r.id] = r.actions;
      });
      const old = new Map(state.conversations.map(c => [c.id, c]));
      const ids = new Set(rows.map(r => r.id));
      setState({
        manageActions: actions,
        conversations: [
          ...rows.map(r => {
            const prev = old.get(r.id);
            return mergeConversation(prev, { ...r, actions: prev?.actions ?? [] });
          }),
          ...state.conversations.filter(c => !ids.has(c.id)),
        ],
      });
    } catch (e) {
      showError('Could not load groups', e);
    }
  },

  /** Pinned messages of one chat (or all). Merged into the chats so pinnedMessagesOf() sees them. */
  async loadPinned(conversationId?: string) {
    try {
      const found = await ChatService.pinned(conversationId);
      const byConv = new Map<string, ChatMessage[]>();
      found.forEach(f => byConv.set(f.conversationId, [...(byConv.get(f.conversationId) ?? []), f.message]));
      setState({
        conversations: state.conversations.map(c => {
          if (conversationId && c.id !== conversationId) {
            return c;
          }
          const pinned = byConv.get(c.id) ?? [];
          const ids = new Set(pinned.map(m => m.id));
          const cleared = c.messages.map(m => (m.pinned && !ids.has(m.id) ? { ...m, pinned: false } : m));
          return { ...c, messages: mergeMessages(cleared, pinned) };
        }),
      });
    } catch (e) {
      showError('Could not load pinned messages', e);
    }
  },

  /** The open chat room (null when none). Opening a room marks it read. */
  setActive(id: string | null) {
    setState({ activeId: id });
    if (id && (state.conversations.find(c => c.id === id)?.unread ?? 0) > 0) {
      patchConversation(id, c => ({ ...c, unread: 0 }));
      ChatService.markRead(id).catch(() => undefined);
    }
  },

  /** Shows my message at once, then confirms it with the server */
  async send(conversationId: string, draft: MessageDraft) {
    const temp: ChatMessage = {
      id: `tmp-${Date.now()}`,
      conversationId,
      senderId: ME,
      type: draft.type,
      text: draft.text,
      attachment: draft.attachment,
      createdAt: new Date().toISOString(),
      pinned: false,
      deleted: false,
      status: 'sending',
    };
    patchConversation(conversationId, c => ({ ...c, messages: [...c.messages, temp] }));
    try {
      const sent = await ChatService.send(conversationId, draft);
      patchConversation(conversationId, c => ({
        ...c,
        messages: mergeMessages(
          c.messages.filter(m => m.id !== temp.id),
          [sent],
        ),
      }));
    } catch (e) {
      patchConversation(conversationId, c => ({
        ...c,
        messages: c.messages.filter(m => m.id !== temp.id),
      }));
      showError('Message not sent', e);
    }
  },

  async setConversationPinned(id: string, pinned: boolean) {
    patchConversation(id, c => ({ ...c, pinned }));
    try {
      await ChatService.setConversationPinned(id, pinned);
    } catch (e) {
      patchConversation(id, c => ({ ...c, pinned: !pinned }));
      showError('Could not update', e);
    }
  },

  /** A chat can have several pinned messages, up to CHAT_PINS.MAX_PINNED_PER_CHAT */
  async setMessagePinned(conversationId: string, messageId: string, pinned: boolean) {
    if (pinned) {
      const c = state.conversations.find(x => x.id === conversationId);
      if (c && pinnedMessagesOf(c).length >= CHAT_PINS.MAX_PINNED_PER_CHAT) {
        AppAlert.show(
          'Pin limit reached',
          `You can pin up to ${CHAT_PINS.MAX_PINNED_PER_CHAT} messages in a chat. Unpin one first.`,
        );
        return;
      }
    }
    const setPin = (value: boolean) =>
      patchConversation(conversationId, c => ({
        ...c,
        messages: c.messages.map(m => (m.id === messageId ? { ...m, pinned: value } : m)),
      }));
    setPin(pinned);
    try {
      await ChatService.setMessagePinned(conversationId, messageId, pinned);
    } catch (e) {
      setPin(!pinned);
      showError('Could not update', e);
    }
  },

  async renameConversation(id: string, title: string): Promise<boolean> {
    try {
      await ChatService.renameConversation(id, title);
      patchConversation(id, c => ({ ...c, title: title.trim() }));
      return true;
    } catch (e) {
      showError('Could not rename', e);
      return false;
    }
  },

  async deleteMessage(conversationId: string, messageId: string) {
    try {
      await ChatService.deleteMessage(conversationId, messageId);
      patchConversation(conversationId, c => ({
        ...c,
        messages: c.messages.map(m =>
          m.id === messageId ? { ...m, deleted: true, text: '', attachment: undefined, pinned: false } : m,
        ),
      }));
    } catch (e) {
      showError('Could not delete', e);
    }
  },

  /** Returns the conversation id, or null when it failed */
  async openPersonal(userId: string): Promise<string | null> {
    const existing = state.conversations.find(c => c.kind === 'personal' && c.memberIds[0] === userId);
    if (existing) {
      return existing.id;
    }
    try {
      const c = await ChatService.openPersonal(userId);
      upsert(c);
      return c.id;
    } catch (e) {
      showError('Could not open chat', e);
      return null;
    }
  },

  async createChannel(
    kind: Exclude<ConversationKind, 'personal'>,
    title: string,
    memberIds: string[],
  ): Promise<string | null> {
    try {
      const c = await ChatService.createChannel(kind, title, memberIds);
      upsert(c);
      return c.id;
    } catch (e) {
      showError('Could not create', e);
      return null;
    }
  },

  async removeMember(conversationId: string, userId: string): Promise<boolean> {
    try {
      await ChatService.removeMember(conversationId, userId);
      patchConversation(conversationId, c => ({ ...c, memberIds: c.memberIds.filter(id => id !== userId) }));
      return true;
    } catch (e) {
      showError('Could not remove', e);
      return false;
    }
  },

  async addMembers(conversationId: string, ids: string[]): Promise<boolean> {
    try {
      const c = await ChatService.addMembers(conversationId, ids);
      patchConversation(conversationId, old => ({ ...old, memberIds: c.memberIds }));
      return true;
    } catch (e) {
      showError('Could not add members', e);
      return false;
    }
  },

  /** On logout */
  reset() {
    state = EMPTY;
    listeners.forEach(l => l());
  },
};

export const useChatState = () => useSyncExternalStore(subscribe, getChatState);

/** Total unread chats for the floating button badge */
export const useChatUnread = () =>
  useSyncExternalStore(subscribe, () => state.conversations.reduce((sum, c) => sum + c.unread, 0));

/** Permission-based access, overridden by what the server says on the chat list (capabilities.manage) */
export const useServerChatAccess = () => {
  const base = useChatAccess();
  const { capabilities } = useChatState();
  return { ...base, canManage: capabilities.manage ?? base.canManage };
};
