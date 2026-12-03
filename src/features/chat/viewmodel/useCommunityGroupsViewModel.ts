import { useCallback, useEffect, useMemo, useState } from 'react';

import { AppAlert } from '../../../shared/alert';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import {
  ChatPerson,
  Conversation,
  conversationNumber,
  formatActivity,
  GroupScope,
  memberCount,
  ME,
  SCOPE_LABEL,
} from '../model/chat.types';
import { ChatStore, useChatState, useServerChatAccess } from '../model/chatStore';

export type GroupTab = 'chat' | 'announcement';
export type ScopeFilter = 'all' | GroupScope;
export type CreateMode = 'group' | 'channel';

export interface GroupRow {
  id: string;
  number: string;
  name: string;
  scope: GroupScope;
  members: number;
  messages: number;
  /** "26 Nov, 3:39 PM · J. Saranya" or "—" */
  lastActivity: string;
  createdBy: string;
  /** Org-wide groups already include everyone */
  canAdd: boolean;
  /** Only custom groups can be renamed */
  canEdit: boolean;
  /** Org-wide groups have everyone, so their members cannot be edited */
  canManageMembers: boolean;
}

const ONLINE_WINDOW_MS = 5 * 60 * 1000;

/** SHARP Community admin screen: chat groups and announcement groups */
export const useCommunityGroupsViewModel = () => {
  const { conversations, people, loaded, loading, error, manageActions } = useChatState();
  const access = useServerChatAccess();

  const [tab, setTab] = useState<GroupTab>('chat');
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [scopeSheet, setScopeSheet] = useState(false);
  const [createMode, setCreateMode] = useState<CreateMode | null>(null);
  const [addForId, setAddForId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [manageId, setManageId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    ChatStore.ensureLoaded();
    ChatStore.loadManaged();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await ChatStore.load();
    await ChatStore.loadManaged();
    setRefreshing(false);
  }, []);

  const nameOf = useCallback(
    (id: string, fallback?: string) =>
      id === ME ? 'You' : people.find(p => p.id === id)?.name ?? fallback ?? 'Member',
    [people],
  );

  // Groups only (personal chats are not managed here)
  const chatGroups = useMemo(() => conversations.filter(c => c.kind === 'group'), [conversations]);
  const announcementGroups = useMemo(
    () => conversations.filter(c => c.kind === 'announcement'),
    [conversations],
  );
  const current = tab === 'chat' ? chatGroups : announcementGroups;

  const countScope = (s: GroupScope) => current.filter(c => c.scope === s).length;
  const onlineNow = people.filter(
    p => p.lastSeen && Date.now() - new Date(p.lastSeen).getTime() < ONLINE_WINDOW_MS,
  ).length;

  const stats = useMemo(
    () =>
      tab === 'chat'
        ? [
            { key: 'all', label: 'Chat groups', value: String(current.length), filled: true },
            { key: 'course', label: 'Course groups (auto)', value: String(countScope('course')) },
            { key: 'custom', label: 'Custom groups', value: String(countScope('custom')) },
            { key: 'online', label: 'Online now (5 min)', value: `${onlineNow} / ${people.length}` },
          ]
        : [
            { key: 'all', label: 'Announcement groups', value: String(current.length), filled: true },
            { key: 'org', label: 'Org-wide', value: String(countScope('org')) },
            { key: 'course', label: 'Course groups', value: String(countScope('course')) },
            { key: 'custom', label: 'Custom groups', value: String(countScope('custom')) },
          ],
    // countScope reads `current`
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tab, current, onlineNow, people.length],
  );

  const toRow = useCallback(
    (c: Conversation): GroupRow => {
      const last = [...c.messages].reverse().find(m => !m.deleted);
      // Row actions come from the manage list: rename, members, delete
      const actions = manageActions[c.id] ?? [];
      return {
        id: c.id,
        number: conversationNumber(c),
        name: c.title,
        scope: c.scope,
        members: memberCount(c),
        messages: c.messageCount ?? c.messages.filter(m => !m.deleted).length,
        lastActivity: last ? `${formatActivity(last.createdAt)} · ${nameOf(last.senderId, last.senderName)}` : '—',
        createdBy: c.createdBy === 'system' ? 'System' : nameOf(c.createdBy),
        canAdd: actions.includes('members'),
        canEdit: actions.includes('rename'),
        canManageMembers: actions.includes('members'),
      };
    },
    [nameOf, manageActions],
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return current
      .filter(c => (scope === 'all' || c.scope === scope) && (!q || c.title.toLowerCase().includes(q)))
      .map(toRow);
  }, [current, scope, search, toRow]);

  const hasFilters = search.trim() !== '' || scope !== 'all';

  // ---- Actions ----
  const view = useCallback((id: string) => {
    NavigationService.navigate(Routes.ChatRoom, { conversationId: id });
  }, []);

  const onCreate = useCallback(
    async (ids: string[], title?: string) => {
      const mode = createMode;
      setCreateMode(null);
      if (!mode) {
        return;
      }
      const id = await ChatStore.createChannel(mode === 'group' ? 'group' : 'announcement', title ?? '', ids);
      if (id) {
        AppAlert.show(
          mode === 'group' ? 'Group created' : 'Announcement group created',
          `${title} was created with ${ids.length} member${ids.length === 1 ? '' : 's'}.`,
          undefined,
          { tone: 'success' },
        );
      }
    },
    [createMode],
  );

  const onAddMembers = useCallback(
    async (ids: string[]) => {
      const id = addForId;
      setAddForId(null);
      if (id && ids.length > 0 && (await ChatStore.addMembers(id, ids))) {
        AppAlert.show('Members added', `${ids.length} member${ids.length === 1 ? '' : 's'} added.`, undefined, {
          tone: 'success',
        });
      }
    },
    [addForId],
  );

  const onRename = useCallback(
    async (title: string) => {
      const target = renaming;
      setRenaming(null);
      if (target) {
        await ChatStore.renameConversation(target.id, title);
      }
    },
    [renaming],
  );

  const addTarget = addForId ? conversations.find(c => c.id === addForId) : undefined;

  // ---- Edit members (list, remove, add) ----
  const manageTarget = manageId ? conversations.find(c => c.id === manageId) : undefined;
  const manageMembers = useMemo(
    () =>
      (manageTarget?.memberIds ?? [])
        .map(id => people.find(p => p.id === id))
        .filter((p): p is ChatPerson => !!p)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [manageTarget, people],
  );

  const onRemoveMember = useCallback(
    (person: ChatPerson) => {
      if (!manageTarget) {
        return;
      }
      AppAlert.confirm({
        title: 'Remove member?',
        message: `${person.name} will be removed from ${manageTarget.title} and can no longer see its messages.`,
        confirmText: 'Remove',
        destructive: true,
        onConfirm: () => {
          ChatStore.removeMember(manageTarget.id, person.id);
        },
      });
    },
    [manageTarget],
  );

  return {
    access,
    people,
    tab,
    setTab,
    chatCount: chatGroups.length,
    announcementCount: announcementGroups.length,
    stats,
    rows,
    hasFilters,
    search,
    setSearch,
    scope,
    setScope: (v: string) => setScope(v as ScopeFilter),
    scopeLabel: scope === 'all' ? 'All types' : SCOPE_LABEL[scope],
    scopeOptions: [
      { value: 'all', label: 'All types' },
      ...(Object.keys(SCOPE_LABEL) as GroupScope[]).map(s => ({ value: s, label: SCOPE_LABEL[s] })),
    ],
    scopeSheet,
    openScopeSheet: () => setScopeSheet(true),
    closeScopeSheet: () => setScopeSheet(false),
    clearFilters: () => {
      setSearch('');
      setScope('all');
    },

    isInitialLoading: !loaded && (loading || !error),
    errorMessage: !loaded && error ? error : null,
    refreshing,
    onRefresh,
    onRetry: ChatStore.load,

    view,
    createMode,
    startCreate: () => setCreateMode(tab === 'chat' ? 'group' : 'channel'),
    closeCreate: () => setCreateMode(null),
    onCreate,

    addForId,
    addTarget,
    openAdd: (id: string) => setAddForId(id),
    closeAdd: () => setAddForId(null),
    onAddMembers,

    manageTarget,
    manageMembers,
    openManage: (id: string) => setManageId(id),
    closeManage: () => setManageId(null),
    onRemoveMember,

    renaming,
    openRename: (row: GroupRow) => setRenaming({ id: row.id, title: row.name }),
    closeRename: () => setRenaming(null),
    onRename,

    onBack: NavigationService.goBack,
  };
};
