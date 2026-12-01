import { useCallback, useEffect, useMemo, useState } from 'react';

import { CHAT_ATTACHMENT } from '../../../core/constants/appConstants';
import { AppAlert } from '../../../shared/alert';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import {
  Attachment,
  AttachmentKind,
  ChatMessage,
  ChatPerson,
  formatDayHeader,
  isOnline,
  isSameDay,
  memberCount,
  ME,
  pinnedMessagesOf,
  presenceText,
  useChatAccess,
  validateAttachment,
} from '../model/chat.types';
import { ChatStore, useChatState } from '../model/chatStore';
import { pickAttachment } from '../service/chatPicker';

export type RoomTab = 'chat' | 'members';

export type ListItem =
  | { kind: 'day'; id: string; label: string }
  | { kind: 'message'; id: string; message: ChatMessage };

export interface MemberRow {
  id: string;
  name: string;
  detail: string;
  presence: string;
  online: boolean;
  isMe: boolean;
}

/** Text after the last "@" when the user is in the middle of a mention */
const mentionQuery = (text: string) => /(?:^|\s)@([^\s@]*)$/.exec(text)?.[1] ?? null;

/**
 * Chat room ViewModel: messages (with day separators), composer (text, @mention, attachment),
 * long-press actions, members, pinning and role checks.
 */
export const useChatRoomViewModel = (conversationId: string, focusMessageId?: string) => {
  const { conversations, people, typing, loaded } = useChatState();
  const access = useChatAccess();
  const conversation = conversations.find(c => c.id === conversationId) ?? null;

  const [tab, setTab] = useState<RoomTab>('chat');
  const [text, setText] = useState('');
  const [pending, setPending] = useState<{ kind: AttachmentKind; attachment: Attachment } | null>(null);
  const [attachSheet, setAttachSheet] = useState(false);
  const [actionsFor, setActionsFor] = useState<ChatMessage | null>(null);
  const [preview, setPreview] = useState<ChatMessage | null>(null);
  const [addMembersOpen, setAddMembersOpen] = useState(false);

  useEffect(() => {
    ChatStore.ensureLoaded();
  }, []);

  // While this room is open its new messages count as read
  useEffect(() => {
    ChatStore.setActive(conversationId);
    return () => ChatStore.setActive(null);
  }, [conversationId, loaded]);

  const peopleById = useMemo(() => new Map<string, ChatPerson>(people.map(p => [p.id, p])), [people]);
  const nameOf = useCallback(
    (id: string) => (id === ME ? 'You' : peopleById.get(id)?.name ?? 'Member'),
    [peopleById],
  );

  const isPersonal = conversation?.kind === 'personal';
  const other = isPersonal ? peopleById.get(conversation?.memberIds[0] ?? '') : undefined;
  const title = isPersonal ? other?.name ?? 'Chat' : conversation?.title ?? 'Chat';

  const members = useMemo(
    () => (conversation?.memberIds ?? []).map(id => peopleById.get(id)).filter((p): p is ChatPerson => !!p),
    [conversation, peopleById],
  );

  // ---- Header text ----
  const typingId = conversation ? typing[conversation.id] : undefined;
  const subtitle = typingId
    ? `${nameOf(typingId).split(' ')[0]} is typing…`
    : !conversation
    ? ''
    : isPersonal
    ? other
      ? presenceText(other)
      : ''
    : conversation.kind === 'group'
    ? `Group chat · ${memberCount(conversation)} members`
    : `Announcements · ${memberCount(conversation)} members`;

  // ---- Messages: newest first for the inverted list, with day separators ----
  const items = useMemo<ListItem[]>(() => {
    const msgs = conversation?.messages ?? [];
    const out: ListItem[] = [];
    msgs.forEach((m, i) => {
      if (i === 0 || !isSameDay(msgs[i - 1].createdAt, m.createdAt)) {
        out.push({ kind: 'day', id: `day-${m.id}`, label: formatDayHeader(m.createdAt) });
      }
      out.push({ kind: 'message', id: m.id, message: m });
    });
    return out.reverse();
  }, [conversation]);

  // Several messages can be pinned: the banner shows the newest and opens the full list
  const pinnedList = useMemo(() => (conversation ? pinnedMessagesOf(conversation) : []), [conversation]);
  const pinnedMessage = pinnedList[0] ?? null;

  // Position of the message to jump to (opened from the pinned list)
  const focusIndex = useMemo(
    () =>
      focusMessageId
        ? items.findIndex(i => i.kind === 'message' && i.message.id === focusMessageId)
        : -1,
    [items, focusMessageId],
  );

  // Names that count as @mentions inside this chat
  const mentionNames = useMemo(() => members.map(m => m.name), [members]);

  // ---- Who may post ----
  const canPost = !!conversation && (conversation.kind !== 'announcement' || access.canManage);

  // ---- Composer ----
  const query = mentionQuery(text);
  const suggestions = useMemo(() => {
    if (query === null || isPersonal) {
      return [];
    }
    const q = query.toLowerCase();
    return members.filter(m => m.name.toLowerCase().includes(q)).slice(0, 5);
  }, [query, members, isPersonal]);

  const onPickMention = useCallback((p: ChatPerson) => {
    setText(t => t.replace(/@([^\s@]*)$/, `@${p.name} `));
  }, []);

  const send = useCallback(() => {
    if (!conversation || !canPost) {
      return;
    }
    const body = text.trim();
    if (!body && !pending) {
      return;
    }
    if (body.length > CHAT_ATTACHMENT.MAX_MESSAGE_CHARS) {
      AppAlert.show('Message too long', `Keep messages under ${CHAT_ATTACHMENT.MAX_MESSAGE_CHARS} characters.`);
      return;
    }
    ChatStore.send(conversation.id, {
      type: pending ? (pending.kind === 'file' ? 'file' : pending.kind) : 'text',
      text: body,
      attachment: pending?.attachment,
    });
    setText('');
    setPending(null);
  }, [conversation, canPost, text, pending]);

  const attach = useCallback(async (kind: AttachmentKind) => {
    setAttachSheet(false);
    const picked = await pickAttachment(kind);
    if (!picked) {
      return;
    }
    const problem = validateAttachment(kind, picked);
    if (problem) {
      AppAlert.show('File not added', problem);
      return;
    }
    setPending({ kind, attachment: picked });
  }, []);

  // ---- Message actions (long press) ----
  const canDeleteMessage = (m: ChatMessage) => !m.deleted && (m.senderId === ME || access.canManage);
  const canPinMessage = (m: ChatMessage) => !m.deleted && access.canManage;

  const togglePin = useCallback(
    (m: ChatMessage) => {
      setActionsFor(null);
      if (conversation) {
        ChatStore.setMessagePinned(conversation.id, m.id, !m.pinned);
      }
    },
    [conversation],
  );

  const confirmDelete = useCallback(
    (m: ChatMessage) => {
      setActionsFor(null);
      if (!conversation) {
        return;
      }
      AppAlert.confirm({
        title: 'Delete message?',
        message: 'It will be removed for everyone in this chat.',
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () => ChatStore.deleteMessage(conversation.id, m.id),
      });
    },
    [conversation],
  );

  // ---- Members tab ----
  const memberRows = useMemo<MemberRow[]>(() => {
    const rows: MemberRow[] = members.map(p => ({
      id: p.id,
      name: p.name,
      detail: [p.roleKey.replace('_', ' '), p.instituteName].filter(Boolean).join(' · '),
      presence: presenceText(p),
      online: isOnline(p),
      isMe: false,
    }));
    rows.sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));
    return [{ id: ME, name: 'You', detail: 'You are in this chat', presence: 'online', online: true, isMe: true }, ...rows];
  }, [members]);

  const addMembers = useCallback(
    async (ids: string[]) => {
      setAddMembersOpen(false);
      if (conversation && ids.length > 0) {
        await ChatStore.addMembers(conversation.id, ids);
      }
    },
    [conversation],
  );

  return {
    access,
    conversation,
    notFound: loaded && !conversation,
    title,
    subtitle,
    isPersonal,
    kind: conversation?.kind,
    people,
    peopleById,
    nameOf,

    tab,
    setTab,
    // Personal chats have no Members tab
    showTabs: !isPersonal,

    items,
    pinnedMessage,
    pinnedCount: pinnedList.length,
    openPinned: () => NavigationService.navigate(Routes.PinnedMessages, { conversationId }),
    focusIndex,
    mentionNames,

    canPost,
    text,
    setText,
    send,
    pending,
    clearPending: () => setPending(null),
    attachSheet,
    openAttach: () => setAttachSheet(true),
    closeAttach: () => setAttachSheet(false),
    attach,
    suggestions,
    onPickMention,

    actionsFor,
    openActions: setActionsFor,
    closeActions: () => setActionsFor(null),
    canDeleteMessage,
    canPinMessage,
    togglePin,
    confirmDelete,
    preview,
    openPreview: setPreview,
    closePreview: () => setPreview(null),

    memberRows,
    canAddMembers: access.canManage && conversation?.kind !== 'personal',
    addMembersOpen,
    openAddMembers: () => setAddMembersOpen(true),
    closeAddMembers: () => setAddMembersOpen(false),
    addMembers,
    memberIds: conversation?.memberIds ?? [],

    canPinConversation: access.canManage,
    togglePinConversation: () => conversation && ChatStore.setConversationPinned(conversation.id, !conversation.pinned),
    onBack: NavigationService.goBack,
  };
};
