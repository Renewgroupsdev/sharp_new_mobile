import { useCallback, useEffect, useMemo, useState } from 'react';

import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import {
  ChatMessage,
  Conversation,
  ConversationKind,
  formatListTime,
  isOnline,
  memberCount,
  ME,
  pinnedMessagesOf,
  presenceText,
  previewText,
} from '../model/chat.types';
import { ChatStore, useChatState, useServerChatAccess } from '../model/chatStore';

export type ChatTab = 'all' | ConversationKind;
export type NewChatMode = 'personal' | 'group' | 'channel';

export const CHAT_TABS: { key: ChatTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'group', label: 'Groups' },
  // Personal tab is hidden for now: add { key: 'personal', label: 'Personal' } back here to show it again
  { key: 'announcement', label: 'Announcements' },
];

export interface ChatRow {
  id: string;
  kind: ConversationKind;
  title: string;
  /** Person avatar seed (personal chats) */
  avatarName: string;
  subtitle: string;
  time: string;
  unread: number;
  pinned: boolean;
  online: boolean;
}

const lastOf = (c: Conversation): ChatMessage | undefined => c.messages[c.messages.length - 1];

/** Chat list ViewModel: tabs, search, rows (pinned first, newest first) and "new chat" flows */
export const useChatListViewModel = () => {
  const { conversations, people, loaded, loading, error, typing, pinnedTotal: serverPinned } = useChatState();
  const access = useServerChatAccess();
  const [tab, setTab] = useState<ChatTab>('all');
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [newMode, setNewMode] = useState<NewChatMode | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    ChatStore.ensureLoaded();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await ChatStore.load();
    setRefreshing(false);
  }, []);

  const peopleById = useMemo(() => new Map(people.map(p => [p.id, p])), [people]);

  const rows = useMemo<ChatRow[]>(() => {
    const q = search.trim().toLowerCase();
    return conversations
      .map(c => {
        const other = c.kind === 'personal' ? peopleById.get(c.memberIds[0]) : undefined;
        const title = c.kind === 'personal' ? other?.name ?? 'Unknown user' : c.title;
        const last = lastOf(c);
        const sender =
          last && c.kind !== 'personal' && !last.deleted
            ? last.senderId === ME
              ? 'You'
              : (peopleById.get(last.senderId)?.name ?? last.senderName ?? '').split(' ')[0]
            : last?.senderId === ME && c.kind === 'personal'
            ? 'You'
            : '';
        const typingId = typing[c.id];
        const subtitle = typingId
          ? `${peopleById.get(typingId)?.name.split(' ')[0] ?? 'Someone'} is typing…`
          : last
          ? previewText(last, sender)
          : c.kind === 'personal'
          ? other
            ? presenceText(other)
            : ''
          : c.kind === 'group'
          ? `${memberCount(c)} members`
          : 'Announcements';
        return {
          conv: c,
          row: {
            id: c.id,
            kind: c.kind,
            title,
            avatarName: title,
            subtitle,
            time: last ? formatListTime(last.createdAt) : '',
            unread: c.unread,
            pinned: c.pinned,
            online: !!other && isOnline(other),
          } as ChatRow,
          lastAt: last ? new Date(last.createdAt).getTime() : 0,
        };
      })
      .filter(({ row }) => (tab === 'all' || row.kind === tab) && (!q || row.title.toLowerCase().includes(q)))
      .sort((a, b) => Number(b.row.pinned) - Number(a.row.pinned) || b.lastAt - a.lastAt)
      .map(x => x.row);
  }, [conversations, peopleById, typing, tab, search]);

  // Pinned messages across every chat (opens the all-chats pinned list)
  const pinnedTotal = useMemo(
    () => serverPinned ?? conversations.reduce((sum, c) => sum + pinnedMessagesOf(c).length, 0),
    [conversations, serverPinned],
  );
  const openPinned = useCallback(() => NavigationService.navigate(Routes.PinnedMessages), []);

  const openRoom = useCallback((id: string) => {
    NavigationService.navigate(Routes.ChatRoom, { conversationId: id });
  }, []);

  /** Result of the people picker for each "new chat" flow */
  const onNewSubmit = useCallback(
    async (ids: string[], title?: string) => {
      const mode = newMode;
      setNewMode(null);
      let id: string | null = null;
      if (mode === 'personal' && ids[0]) {
        id = await ChatStore.openPersonal(ids[0]);
      } else if (mode === 'group' || mode === 'channel') {
        id = await ChatStore.createChannel(mode === 'group' ? 'group' : 'announcement', title ?? '', ids);
      }
      if (id) {
        openRoom(id);
      }
    },
    [newMode, openRoom],
  );

  return {
    access,
    people,
    tab,
    setTab,
    search,
    setSearch,
    rows,
    totalCount: conversations.length,
    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    refreshing,
    onRefresh,
    onRetry: ChatStore.load,
    openRoom,
    pinnedTotal,
    openPinned,

    menuOpen,
    openMenu: () => setMenuOpen(true),
    closeMenu: () => setMenuOpen(false),
    newMode,
    startNew: (mode: NewChatMode) => {
      setMenuOpen(false);
      // Wait for the sheet to close before the full-screen picker opens
      setTimeout(() => setNewMode(mode), 260);
    },
    closeNew: () => setNewMode(null),
    onNewSubmit,
    onBack: NavigationService.goBack,
  };
};
