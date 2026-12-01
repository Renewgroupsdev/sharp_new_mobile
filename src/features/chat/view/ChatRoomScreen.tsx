import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CHAT_ATTACHMENT } from '../../../core/constants/appConstants';
import { colors } from '../../../core/theme/colors';
import { Routes } from '../../../navigation/routes';
import { ScreenProps } from '../../../navigation/types';
import { StateView } from '../../../shared/components';
import { PinIcon, UserPlusIcon } from '../../../shared/icons/ActionIcons';
import { BackIcon, ChevronRightIcon } from '../../../shared/icons/MenuIcons';
import { ChatMessage, ME } from '../model/chat.types';
import { ListItem, useChatRoomViewModel } from '../viewmodel/useChatRoomViewModel';
import ChatAvatar from './components/ChatAvatar';
import Composer from './components/Composer';
import MessageBubble from './components/MessageBubble';
import PeopleModal from './components/PeopleModal';
import { AttachmentPreview, AttachSheet, MessageActionsSheet } from './components/RoomSheets';

const ChatRoomScreen = ({ route }: ScreenProps<typeof Routes.ChatRoom>) => {
  const focusId = route.params.focusMessageId;
  const vm = useChatRoomViewModel(route.params.conversationId, focusId);
  const { conversation, nameOf, kind, mentionNames, openActions, openPreview, focusIndex } = vm;
  // Keeps the Members list above the system navigation bar (the composer handles it in Chat)
  const insets = useSafeAreaInsets();

  // Opened from the pinned list: scroll to that message once and outline it for a moment
  const listRef = useRef<FlatList<ListItem>>(null);
  const focused = useRef(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  useEffect(() => {
    if (!focusId || focusIndex < 0 || focused.current) {
      return;
    }
    focused.current = true;
    const jump = setTimeout(() => {
      listRef.current?.scrollToIndex({ index: focusIndex, viewPosition: 0.5, animated: true });
      setHighlightId(focusId);
    }, 400);
    const clear = setTimeout(() => setHighlightId(null), 3000);
    return () => {
      clearTimeout(jump);
      clearTimeout(clear);
    };
  }, [focusId, focusIndex]);

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => {
      if (item.kind === 'day') {
        return (
          <View style={styles.dayWrap}>
            <Text style={styles.day}>{item.label}</Text>
          </View>
        );
      }
      const m = item.message;
      return (
        <MessageBubble
          message={m}
          mine={m.senderId === ME}
          senderName={nameOf(m.senderId)}
          showSender={kind !== 'personal'}
          mentionNames={mentionNames}
          highlight={highlightId === m.id}
          onLongPress={openActions}
          onOpenAttachment={openPreview}
        />
      );
    },
    [nameOf, kind, mentionNames, highlightId, openActions, openPreview],
  );

  if (!conversation) {
    return (
      <View style={styles.screen}>
        <StatusBar barStyle="dark-content" />
        <SafeAreaView edges={['top']} style={styles.simpleHeader}>
          <Pressable onPress={vm.onBack} accessibilityRole="button" accessibilityLabel="Back" style={styles.backButton}>
            <BackIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
          </Pressable>
        </SafeAreaView>
        <StateView loading={!vm.notFound} error={vm.notFound ? 'This chat is not available.' : null} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Header: blue, like the web chat */}
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={vm.onBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
          >
            <BackIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
          </Pressable>
          <ChatAvatar kind={vm.kind} name={vm.title} size={44} />
          <View style={styles.flex}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {vm.title}
            </Text>
            <Text style={styles.headerSub} numberOfLines={1}>
              {vm.subtitle}
            </Text>
          </View>
          {vm.canPinConversation ? (
            <Pressable
              onPress={vm.togglePinConversation}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={conversation.pinned ? 'Unpin chat' : 'Pin chat'}
              style={({ pressed }) => [
                styles.headerButton,
                conversation.pinned && styles.headerButtonOn,
                pressed && styles.pressed,
              ]}
            >
              <PinIcon color={conversation.pinned ? colors.primary : colors.onPrimary} size={19} strokeWidth={2} />
            </Pressable>
          ) : null}
          {vm.canAddMembers ? (
            <Pressable
              onPress={vm.openAddMembers}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Add members"
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
            >
              <UserPlusIcon color={colors.onPrimary} size={20} strokeWidth={2} />
            </Pressable>
          ) : null}
        </View>

        {vm.showTabs ? (
          <View style={styles.tabs}>
            {(['chat', 'members'] as const).map(t => {
              const active = vm.tab === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => vm.setTab(t)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {t === 'chat' ? 'Chat' : `Members (${vm.memberRows.length})`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </SafeAreaView>

      {/* 'padding' on both platforms: Android is edge-to-edge and no longer resizes for the keyboard */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        {vm.tab === 'members' && vm.showTabs ? (
          <FlatList
            data={vm.memberRows}
            keyExtractor={r => r.id}
            contentContainerStyle={[styles.members, { paddingBottom: insets.bottom }]}
            ItemSeparatorComponent={Separator}
            renderItem={({ item: r }) => (
              <View style={styles.member}>
                <ChatAvatar name={r.name} size={46} online={r.online} />
                <View style={styles.flex}>
                  <Text style={styles.memberName} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <Text style={styles.memberDetail} numberOfLines={1}>
                    {r.detail}
                  </Text>
                </View>
                <View style={styles.presence}>
                  <View style={[styles.presenceDot, r.online && styles.presenceOn]} />
                  <Text style={[styles.presenceText, r.online && styles.presenceTextOn]}>{r.presence}</Text>
                </View>
              </View>
            )}
          />
        ) : (
          <>
            {/* Pinned messages: newest one here, tap for the full list */}
            {vm.pinnedMessage ? (
              <Pressable
                onPress={vm.openPinned}
                accessibilityRole="button"
                accessibilityLabel={`${vm.pinnedCount} pinned ${vm.pinnedCount === 1 ? 'message' : 'messages'}. Open list`}
                style={({ pressed }) => [styles.pinned, pressed && styles.pressed]}
              >
                <PinIcon color={colors.primary} size={16} strokeWidth={2.2} />
                <View style={styles.flex}>
                  <Text style={styles.pinnedLabel}>
                    {vm.pinnedCount === 1
                      ? `Pinned · ${vm.nameOf(vm.pinnedMessage.senderId)}`
                      : `${vm.pinnedCount} pinned messages`}
                  </Text>
                  <Text style={styles.pinnedText} numberOfLines={1}>
                    {vm.pinnedMessage.text || vm.pinnedMessage.attachment?.name || 'Attachment'}
                  </Text>
                </View>
                <ChevronRightIcon color={colors.textMuted} size={18} />
              </Pressable>
            ) : null}

            <FlatList
              ref={listRef}
              onScrollToIndexFailed={info =>
                setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, viewPosition: 0.5 }), 300)
              }
              data={vm.items}
              keyExtractor={i => i.id}
              renderItem={renderItem}
              inverted
              style={styles.flex}
              contentContainerStyle={styles.messages}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <View style={styles.emptyChat}>
                  <Text style={styles.emptyChatText}>No messages yet. Say hello!</Text>
                </View>
              }
            />

            <Composer
              canPost={vm.canPost}
              text={vm.text}
              onChangeText={vm.setText}
              onSend={vm.send}
              onAttach={vm.openAttach}
              pending={vm.pending}
              onClearPending={vm.clearPending}
              suggestions={vm.suggestions}
              onPickMention={vm.onPickMention}
              placeholder={vm.isPersonal ? `Message ${vm.title}…` : `Message ${vm.title}… (@ to mention)`}
            />
          </>
        )}
      </KeyboardAvoidingView>

      <AttachSheet
        visible={vm.attachSheet}
        onClose={vm.closeAttach}
        onPick={vm.attach}
        limits={{
          image: CHAT_ATTACHMENT.MAX_IMAGE_MB,
          video: CHAT_ATTACHMENT.MAX_VIDEO_MB,
          file: CHAT_ATTACHMENT.MAX_FILE_MB,
        }}
      />
      <MessageActionsSheet
        message={vm.actionsFor}
        canPin={vm.actionsFor ? vm.canPinMessage(vm.actionsFor) : false}
        canDelete={vm.actionsFor ? vm.canDeleteMessage(vm.actionsFor) : false}
        onClose={vm.closeActions}
        onTogglePin={(m: ChatMessage) => vm.togglePin(m)}
        onDelete={(m: ChatMessage) => vm.confirmDelete(m)}
      />
      <AttachmentPreview message={vm.preview} onClose={vm.closePreview} />
      {vm.addMembersOpen ? (
        <PeopleModal
          mode="members"
          people={vm.people}
          excludeIds={vm.memberIds}
          onClose={vm.closeAddMembers}
          onSubmit={vm.addMembers}
        />
      ) : null}
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: '#E9F0F6' },

  simpleHeader: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingBottom: 14 },
  backButton: {
    width: 40,
    height: 40,
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    ...Platform.select({ android: { elevation: 4 } }),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, paddingBottom: 10 },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonOn: { backgroundColor: colors.onPrimary },
  headerTitle: { fontSize: 17, fontWeight: '800', color: colors.onPrimary },
  headerSub: { marginTop: 1, fontSize: 12.5, color: 'rgba(255,255,255,0.8)' },

  tabs: { flexDirection: 'row', marginHorizontal: -12, backgroundColor: colors.surface },
  tab: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.primary },

  pinned: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pinnedLabel: { fontSize: 11.5, fontWeight: '800', color: colors.primary },
  pinnedText: { fontSize: 13.5, color: colors.text },

  messages: { paddingVertical: 10 },
  dayWrap: { alignItems: 'center', paddingVertical: 8 },
  day: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  emptyChat: { padding: 30, alignItems: 'center', transform: [{ scaleY: -1 }] },
  emptyChatText: { fontSize: 14, color: colors.textMuted },

  members: { backgroundColor: colors.surface, flexGrow: 1 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 74 },
  member: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 11 },
  memberName: { fontSize: 15.5, fontWeight: '800', color: colors.text },
  memberDetail: { marginTop: 1, fontSize: 12.5, color: colors.textSecondary },
  presence: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  presenceDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  presenceOn: { backgroundColor: colors.success },
  presenceText: { fontSize: 12, color: colors.textMuted },
  presenceTextOn: { color: '#178A52', fontWeight: '700' },
});

export default ChatRoomScreen;
