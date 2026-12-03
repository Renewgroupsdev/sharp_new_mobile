import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import {
  BottomSheet,
  ScreenHeader,
  StateView,
} from '../../../shared/components';
import {
  CloseIcon,
  MegaphoneIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  UserPlusIcon,
} from '../../../shared/icons/ActionIcons';
import {
  ChevronRightIcon,
  CommunityIcon,
  UsersIcon,
} from '../../../shared/icons/MenuIcons';
import {
  CHAT_TABS,
  useChatListViewModel,
} from '../viewmodel/useChatListViewModel';
import ConversationRow from './components/ConversationRow';
import PeopleModal from './components/PeopleModal';
import { Option } from './components/RoomSheets';

/** Personal (one-to-one) chat is hidden for now */
const SHOW_PERSONAL_CHAT = false;

const ChatListScreen = () => {
  const vm = useChatListViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();
  const { canManage } = vm.access;

  const newButton =
    canManage || SHOW_PERSONAL_CHAT ? (
      <Pressable
        // Managers choose what to create; everyone else can only start a personal chat (when shown)
        onPress={canManage ? vm.openMenu : () => vm.startNew('personal')}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="New chat"
        style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}
      >
        <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
      </Pressable>
    ) : undefined;

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyHalo}>
        <View style={styles.emptyCircle}>
          <CommunityIcon color={colors.onPrimary} size={30} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>
        {vm.search ? 'No chats found' : 'No chats yet'}
      </Text>
      <Text style={styles.emptyText}>
        {vm.search ? 'Try a different name.' : 'Tap + to start a chat.'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Chat" onBack={vm.onBack} right={newButton} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView
          loading={vm.isInitialLoading}
          error={vm.errorMessage}
          onRetry={vm.onRetry}
        />
      ) : (
        <>
          {/* Tabs */}
          <View style={styles.tabs}>
            {CHAT_TABS.map(t => {
              const active = vm.tab === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => vm.setTab(t.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.tab,
                    t.key === 'announcement' && styles.tabWide,
                    active && styles.tabActive,
                  ]}
                >
                  <Text
                    style={[styles.tabText, active && styles.tabTextActive]}
                    numberOfLines={1}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Search */}
          <View style={styles.search}>
            <SearchIcon color={colors.textMuted} size={18} />
            <TextInput
              value={vm.search}
              onChangeText={vm.setSearch}
              placeholder="Search chats"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {vm.search ? (
              <Pressable
                onPress={() => vm.setSearch('')}
                hitSlop={8}
                accessibilityLabel="Clear search"
              >
                <CloseIcon
                  color={colors.textMuted}
                  size={16}
                  strokeWidth={2.2}
                />
              </Pressable>
            ) : null}
          </View>

          {/* All pinned messages, from every chat */}
          {vm.pinnedTotal > 0 ? (
            <Pressable
              onPress={vm.openPinned}
              accessibilityRole="button"
              accessibilityLabel={`Pinned messages, ${vm.pinnedTotal}`}
              style={({ pressed }) => [
                styles.pinnedRow,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.pinnedIcon}>
                <PinIcon color={colors.primary} size={18} strokeWidth={2.2} />
              </View>
              <Text style={styles.pinnedText}>Pinned messages</Text>
              <View style={styles.pinnedCount}>
                <Text style={styles.pinnedCountText}>{vm.pinnedTotal}</Text>
              </View>
              <ChevronRightIcon color={colors.textMuted} size={18} />
            </Pressable>
          ) : null}

          <FlatList
            data={vm.rows}
            keyExtractor={r => r.id}
            renderItem={({ item }) => (
              <ConversationRow row={item} onPress={vm.openRoom} />
            )}
            ItemSeparatorComponent={Separator}
            ListEmptyComponent={empty}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={vm.refreshing}
                onRefresh={vm.onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
          />
        </>
      )}

      {/* New chat menu (admins) */}
      <BottomSheet
        visible={vm.menuOpen}
        title="New chat"
        onClose={vm.closeMenu}
      >
        <View style={styles.menu}>
          {/* Personal chat is hidden for now: set SHOW_PERSONAL_CHAT to true to show it again */}
          {SHOW_PERSONAL_CHAT ? (
            <Option
              Icon={UserPlusIcon}
              label="Personal chat"
              hint="Message one person"
              onPress={() => vm.startNew('personal')}
            />
          ) : null}
          <Option
            Icon={UsersIcon}
            label="Group"
            hint="Everyone in it can chat"
            onPress={() => vm.startNew('group')}
          />
          <Option
            Icon={MegaphoneIcon}
            label="Announcement channel"
            hint="Only admins can post"
            onPress={() => vm.startNew('channel')}
          />
        </View>
      </BottomSheet>

      {vm.newMode ? (
        <PeopleModal
          mode={vm.newMode}
          people={vm.people}
          onClose={vm.closeNew}
          onSubmit={vm.onNewSubmit}
        />
      ) : null}
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.7 },
  newButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: { elevation: 4 },
    }),
  },

  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 4,
    margin: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  tabWide: { flex: 1.7 },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.onPrimary },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    color: colors.text,
    paddingVertical: 0,
  },

  pinnedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    height: 50,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pinnedIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinnedText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.text,
  },
  pinnedCount: {
    minWidth: 24,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 7,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinnedCountText: { fontSize: 12, fontWeight: '800', color: colors.primary },

  list: { paddingBottom: 90, flexGrow: 1 },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: 80,
  },
  menu: { paddingHorizontal: 12, paddingBottom: 8, gap: 4 },

  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 24 },
  emptyHalo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  emptyText: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default ChatListScreen;
