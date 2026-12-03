import { useCallback, useEffect, useMemo } from 'react';

import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import {
  ChatMessage,
  Conversation,
  ConversationKind,
  conversationTitle,
  formatActivity,
  ME,
  pinnedMessagesOf,
  previewText,
} from '../model/chat.types';
import { ChatStore, useChatState, useServerChatAccess } from '../model/chatStore';

export interface PinnedRow {
  id: string;
  conversationId: string;
  senderName: string;
  type: ChatMessage['type'];
  text: string;
  time: string;
}

export interface PinnedSection {
  conversationId: string;
  title: string;
  kind: ConversationKind;
  data: PinnedRow[];
}

/**
 * Pinned messages ViewModel. With a conversationId it lists that chat's pinned messages;
 * without one it lists the pinned messages of every chat, grouped by chat.
 */
export const usePinnedMessagesViewModel = (conversationId?: string) => {
  const { conversations, people, loaded } = useChatState();
  const access = useServerChatAccess();

  useEffect(() => {
    ChatStore.ensureLoaded();
    ChatStore.loadPinned(conversationId);
  }, [conversationId]);

  const nameById = useCallback(
    (id: string, fallback?: string) => (id === ME ? 'You' : people.find(p => p.id === id)?.name ?? fallback),
    [people],
  );

  const sections = useMemo<PinnedSection[]>(() => {
    const out: PinnedSection[] = [];
    conversations.forEach((c: Conversation) => {
      if (conversationId && c.id !== conversationId) {
        return;
      }
      const pinned = pinnedMessagesOf(c);
      if (pinned.length === 0) {
        return;
      }
      out.push({
        conversationId: c.id,
        title: conversationTitle(c, id => people.find(p => p.id === id)?.name),
        kind: c.kind,
        data: pinned.map(m => ({
          id: m.id,
          conversationId: c.id,
          senderName: nameById(m.senderId, m.senderName) ?? 'Member',
          type: m.type,
          text: previewText(m, ''),
          time: formatActivity(m.createdAt),
        })),
      });
    });
    // Chats with the most recent pinned message first
    return out;
  }, [conversations, people, conversationId, nameById]);

  const total = sections.reduce((sum, s) => sum + s.data.length, 0);

  const open = useCallback((row: PinnedRow) => {
    NavigationService.navigate(Routes.ChatRoom, {
      conversationId: row.conversationId,
      focusMessageId: row.id,
    });
  }, []);

  const unpin = useCallback(
    (row: PinnedRow) => ChatStore.setMessagePinned(row.conversationId, row.id, false),
    [],
  );

  return {
    sections,
    total,
    /** One chat (true) or all chats (false) */
    single: !!conversationId,
    canUnpin: access.canManage,
    isLoading: !loaded,
    open,
    unpin,
    onBack: NavigationService.goBack,
  };
};
