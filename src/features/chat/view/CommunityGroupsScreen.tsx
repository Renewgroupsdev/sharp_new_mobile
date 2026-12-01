import React, { useState } from 'react';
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
  AppButton,
  AppTextField,
  BottomSheet,
  ScreenHeader,
  SelectSheet,
  StatTiles,
  StateView,
} from '../../../shared/components';
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  FilterIcon,
  MegaphoneIcon,
  PlusIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { CommunityIcon, UsersIcon } from '../../../shared/icons/MenuIcons';
import { useCommunityGroupsViewModel } from '../viewmodel/useCommunityGroupsViewModel';
import GroupCard from './components/GroupCard';
import ManageMembersModal from './components/ManageMembersModal';
import PeopleModal from './components/PeopleModal';

const STAT_ICONS = {
  chat: [UsersIcon, UsersIcon, UsersIcon, CheckIcon],
  announcement: [MegaphoneIcon, MegaphoneIcon, MegaphoneIcon, MegaphoneIcon],
} as const;

/** Rename form: mounted fresh for each group so it starts with that group's name */
const RenameForm = ({
  initial,
  onClose,
  onSave,
}: {
  initial: string;
  onClose: () => void;
  onSave: (title: string) => void;
}) => {
  const [title, setTitle] = useState(initial);
  const [error, setError] = useState<string | undefined>();
  const submit = () => (title.trim() ? onSave(title) : setError('Enter a name.'));
  return (
    <View style={styles.renameBody}>
      <AppTextField
        label="Group name"
        required
        icon={CommunityIcon}
        value={title}
        onChangeText={t => {
          setTitle(t);
          setError(undefined);
        }}
        error={error}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <View style={styles.renameButtons}>
        <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.flex} />
        <AppButton title="Save" onPress={submit} style={styles.flex} />
      </View>
    </View>
  );
};

const CommunityGroupsScreen = () => {
  const vm = useCommunityGroupsViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();
  const kind = vm.tab === 'chat' ? 'group' : 'announcement';
  const icons = STAT_ICONS[vm.tab];

  const addButton = vm.access.canManage ? (
    <Pressable
      onPress={vm.startCreate}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={vm.tab === 'chat' ? 'Create chat group' : 'Create announcement group'}
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
    </Pressable>
  ) : null;

  const header = (
    <View style={styles.headerWrap}>
      <StatTiles
        items={vm.stats.map((s, i) => ({
          key: s.key,
          Icon: icons[i],
          label: s.label,
          value: s.value,
          filled: s.filled,
        }))}
      />

      <Text style={styles.note}>
        {vm.tab === 'chat' ? (
          <>
            <Text style={styles.bold}>Common Floor</Text> is for every user. A course group is made
            automatically when a batch takes a course. <Text style={styles.bold}>Admin, Super Admin and OB</Text>{' '}
            are in every group.
          </>
        ) : (
          <>Announcement groups are read-only for members. Only admins can post in them.</>
        )}
      </Text>

      <View style={styles.filters}>
        <View style={styles.search}>
          <SearchIcon color={colors.textMuted} size={18} />
          <TextInput
            value={vm.search}
            onChangeText={vm.setSearch}
            placeholder="Search groups"
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {vm.search ? (
            <Pressable onPress={() => vm.setSearch('')} hitSlop={8} accessibilityLabel="Clear search">
              <CloseIcon color={colors.textMuted} size={16} strokeWidth={2.2} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={vm.openScopeSheet}
          accessibilityRole="button"
          style={({ pressed }) => [styles.filter, vm.scope !== 'all' && styles.filterActive, pressed && styles.pressed]}
        >
          <FilterIcon color={vm.scope !== 'all' ? colors.primary : colors.textSecondary} size={16} strokeWidth={2} />
          <Text style={[styles.filterText, vm.scope !== 'all' && styles.filterTextActive]} numberOfLines={1}>
            {vm.scopeLabel}
          </Text>
          <ChevronDownIcon color={vm.scope !== 'all' ? colors.primary : colors.textSecondary} size={16} />
        </Pressable>
      </View>

      <View style={styles.countRow}>
        <Text style={styles.count}>
          {vm.rows.length} {vm.rows.length === 1 ? 'group' : 'groups'}
        </Text>
        {vm.hasFilters ? (
          <Pressable onPress={vm.clearFilters} hitSlop={8} accessibilityRole="button">
            <Text style={styles.clearText}>Clear filters</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  if (!vm.access.canManage) {
    return (
      <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
        <StatusBar barStyle="dark-content" />
        <ScreenHeader title="SHARP Community" onBack={vm.onBack} />
        <StateView error="Only admins can manage community groups." />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="SHARP Community" onBack={vm.onBack} right={addButton} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <>
          {/* Tabs */}
          <View style={styles.tabs}>
            {(
              [
                { key: 'chat', label: 'Chat groups', count: vm.chatCount },
                { key: 'announcement', label: 'Announcement groups', count: vm.announcementCount },
              ] as const
            ).map(t => {
              const active = vm.tab === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => vm.setTab(t.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                    {t.label}
                  </Text>
                  <View style={[styles.tabCount, active && styles.tabCountActive]}>
                    <Text style={[styles.tabCountText, active && styles.tabCountTextActive]}>{t.count}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <FlatList
            data={vm.rows}
            keyExtractor={r => r.id}
            renderItem={({ item }) => (
              <GroupCard
                row={item}
                kind={kind}
                onView={vm.view}
                onAdd={vm.openAdd}
                onManage={vm.openManage}
                onEdit={vm.openRename}
              />
            )}
            ItemSeparatorComponent={Separator}
            ListHeaderComponent={header}
            ListEmptyComponent={
              <View style={styles.empty}>
                <View style={styles.emptyHalo}>
                  <View style={styles.emptyCircle}>
                    <CommunityIcon color={colors.onPrimary} size={30} />
                  </View>
                </View>
                <Text style={styles.emptyTitle}>{vm.hasFilters ? 'No matching groups' : 'No groups yet'}</Text>
                <Text style={styles.emptyText}>
                  {vm.hasFilters ? 'Try a different search or clear the filters.' : 'Tap + to create one.'}
                </Text>
              </View>
            }
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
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

      <SelectSheet
        visible={vm.scopeSheet}
        title="Select type"
        options={vm.scopeOptions}
        value={vm.scope}
        onChange={vm.setScope}
        onClose={vm.closeScopeSheet}
      />

      {/* The same people picker the chat uses */}
      {vm.createMode ? (
        <PeopleModal mode={vm.createMode} people={vm.people} onClose={vm.closeCreate} onSubmit={vm.onCreate} />
      ) : null}
      {vm.manageTarget ? (
        <ManageMembersModal
          title={vm.manageTarget.title}
          members={vm.manageMembers}
          onClose={vm.closeManage}
          onAdd={() => vm.openAdd(vm.manageTarget!.id)}
          onRemove={vm.onRemoveMember}
        />
      ) : null}
      {vm.addForId && vm.addTarget ? (
        <PeopleModal
          mode="members"
          people={vm.people}
          excludeIds={vm.addTarget.memberIds}
          onClose={vm.closeAdd}
          onSubmit={vm.onAddMembers}
        />
      ) : null}

      <BottomSheet visible={!!vm.renaming} title="Rename group" onClose={vm.closeRename}>
        {vm.renaming ? (
          <RenameForm
            key={vm.renaming.id}
            initial={vm.renaming.title}
            onClose={vm.closeRename}
            onSave={vm.onRename}
          />
        ) : null}
      </BottomSheet>
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.7 },
  addButton: {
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
    marginBottom: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { flexShrink: 1, fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.onPrimary },
  tabCount: { minWidth: 22, height: 20, borderRadius: 10, paddingHorizontal: 6, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  tabCountActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  tabCountText: { fontSize: 11.5, fontWeight: '800', color: colors.primary },
  tabCountTextActive: { color: colors.onPrimary },

  list: { paddingHorizontal: 16, paddingBottom: 32, flexGrow: 1 },
  headerWrap: { gap: 12, paddingBottom: 12, marginHorizontal: -16, paddingTop: 8 },
  note: { fontSize: 12.5, lineHeight: 18, color: colors.textSecondary, paddingHorizontal: 16 },
  bold: { fontWeight: '800', color: colors.text },
  filters: { paddingHorizontal: 16, gap: 10 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: colors.text, paddingVertical: 0 },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  filterActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  filterText: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.text },
  filterTextActive: { color: colors.primary },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  count: { fontSize: 14, fontWeight: '800', color: colors.textSecondary },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  separator: { height: 12 },

  renameBody: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4, gap: 18 },
  renameButtons: { flexDirection: 'row', gap: 12 },

  empty: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 24 },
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
  emptyText: { marginTop: 6, fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});

export default CommunityGroupsScreen;
