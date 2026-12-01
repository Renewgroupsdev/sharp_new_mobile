import { useSyncExternalStore } from 'react';

import { toApiError } from '../../../core/api';
import { CHAT_PINS } from '../../../core/constants/appConstants';
import { AppAlert } from '../../../shared/alert';
import { ChatService } from '../service/chatService';
import {
  ChatEvent,
  ChatMessage,
  ChatPerson,
  Conversation,
  ConversationKind,
  MessageDraft,
  ME,
  pinnedMessagesOf,
} from './chat.types';

interface State {
  conversations: Conversation[];
  people: ChatPerson[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  /** conversationId -> who is typing right now */
  typing: Record<string, string | undefined>;
  /** The chat room that is open (its new messages count as read at once) */
  activeId: string | null;
}

const EMPTY: State = {
  conversations: [],
  people: [],
  loaded: false,
  loading: false,
  error: null,
  typing: {},
  activeId: null,
};

let state: State = EMPTY;
const listeners = new Set<() => void>();
let unsubscribe: (() => void) | null = null;
const typingTimers: Record<string, ReturnType<typeof setTimeout> | undefined> = {};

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

const upsert = (c: Conversation) => {
  const exists = state.conversations.some(x => x.id === c.id);
  setState({
    conversations: exists
      ? state.conversations.map(x => (x.id === c.id ? c : x))
      : [c, ...state.conversations],
  });
};

const patchConversation = (id: string, fn: (c: Conversation) => Conversation) =>
  setState({ conversations: state.conversations.map(c => (c.id === id ? fn(c) : c)) });

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/** Live events from the service (a socket in a real app) */
const onEvent = (e: ChatEvent) => {
  if (e.type === 'typing') {
    setState({ typing: { ...state.typing, [e.conversationId]: e.userId } });
    clearTimeout(typingTimers[e.conversationId]);
    typingTimers[e.conversationId] = setTimeout(
      () => setState({ typing: { ...state.typing, [e.conversationId]: undefined } }),
      3500,
    );
    return;
  }
  const m = e.message;
  const open = state.activeId === m.conversationId;
  patchConversation(m.conversationId, c => ({
    ...c,
    messages: c.messages.some(x => x.id === m.id) ? c.messages : [...c.messages, m],
    unread: open ? 0 : c.unread + 1,
  }));
  setState({ typing: { ...state.typing, [m.conversationId]: undefined } });
  if (open) {
    ChatService.markRead(m.conversationId).catch(() => undefined);
  }
};

export const ChatStore = {
  async load() {
    if (state.loading) {
      return;
    }
    setState({ loading: true, error: null });
    try {
      const [conversations, people] = await Promise.all([ChatService.list(), ChatService.people()]);
      setState({ conversations, people, loaded: true, loading: false });
      if (!unsubscribe) {
        unsubscribe = ChatService.subscribe(onEvent);
      }
    } catch (e) {
      setState({ loading: false, error: toApiError(e).message });
    }
  },

  ensureLoaded() {
    if (!state.loaded && !state.loading) {
      ChatStore.load();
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
        messages: c.messages.map(m => (m.id === temp.id ? sent : m)),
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
    patchConversation(conversationId, c => ({
      ...c,
      messages: c.messages.map(m => (m.id === messageId ? { ...m, pinned } : m)),
    }));
    try {
      await ChatService.setMessagePinned(conversationId, messageId, pinned);
    } catch (e) {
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
    patchConversation(conversationId, c => ({
      ...c,
      messages: c.messages.map(m =>
        m.id === messageId ? { ...m, deleted: true, text: '', attachment: undefined, pinned: false } : m,
      ),
    }));
    try {
      await ChatService.deleteMessage(conversationId, messageId);
    } catch (e) {
      showError('Could not delete', e);
    }
  },

  /** Returns the conversation id, or null when it failed */
  async openPersonal(userId: string): Promise<string | null> {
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
    unsubscribe?.();
    unsubscribe = null;
    state = EMPTY;
    listeners.forEach(l => l());
  },
};

export const useChatState = () => useSyncExternalStore(subscribe, getChatState);

/** Total unread chats for the floating button badge */
export const useChatUnread = () =>
  useSyncExternalStore(subscribe, () => state.conversations.reduce((sum, c) => sum + c.unread, 0));
