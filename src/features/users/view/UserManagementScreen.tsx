import React, { ComponentType, useCallback } from 'react';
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
import { ScreenHeader, SelectSheet, StateView } from '../../../shared/components';
import {
  ChevronDownIcon,
  CloseIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { IconProps } from '../../../shared/icons/HeaderIcons';
import { InstituteIcon, UsersIcon } from '../../../shared/icons/MenuIcons';
import { ManagedUser } from '../model/user.types';
import { RoleFilter, useUserManagementViewModel } from '../viewmodel/useUserManagementViewModel';
import RoleStrip from './components/RoleStrip';
import UserCard from './components/UserCard';
import UserDetailsSheet from './components/UserDetailsSheet';
import UserFormModal from './components/UserFormModal';

const FilterButton = ({
  Icon,
  label,
  active,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.filter, active && styles.filterActive, pressed && styles.pressed]}
  >
    <Icon color={active ? colors.primary : colors.textSecondary} size={16} strokeWidth={2} />
    <Text style={[styles.filterText, active && styles.filterTextActive]} numberOfLines={1}>
      {label}
    </Text>
    <ChevronDownIcon color={active ? colors.primary : colors.textSecondary} size={16} />
  </Pressable>
);

const UserManagementScreen = () => {
  const vm = useUserManagementViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();

  const addButton = (
    <Pressable
      onPress={vm.onAdd}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Add user"
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
    </Pressable>
  );

  const renderItem = useCallback(
    ({ item }: { item: ManagedUser }) => (
      <UserCard
        user={item}
        busy={vm.busyId === item.id}
        onView={vm.onView}
        onEdit={vm.onEdit}
        onResetPassword={vm.onResetPassword}
        onToggleStatus={vm.onToggleStatus}
        onDelete={vm.onDelete}
      />
    ),
    [vm.busyId, vm.onView, vm.onEdit, vm.onResetPassword, vm.onToggleStatus, vm.onDelete],
  );

  const listHeader = (
    <View style={styles.listHead}>
      <View style={styles.listTitleIcon}>
        <UsersIcon color={colors.primary} size={18} strokeWidth={2} />
      </View>
      <Text style={styles.listTitle}>Users</Text>
      <View style={styles.records}>
        <Text style={styles.recordsText}>
          {vm.users.length === vm.totalCount
            ? `${vm.totalCount} records`
            : `${vm.users.length} of ${vm.totalCount}`}
        </Text>
      </View>
      {vm.hasFilters ? (
        <Pressable onPress={vm.clearFilters} hitSlop={8} accessibilityRole="button" style={styles.clear}>
          <Text style={styles.clearText}>Clear filters</Text>
        </Pressable>
      ) : null}
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyHalo}>
        <View style={styles.emptyCircle}>
          <UsersIcon color={colors.onPrimary} size={30} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>{vm.hasFilters ? 'No matching users' : 'No users yet'}</Text>
      <Text style={styles.emptyText}>
        {vm.hasFilters ? 'Try a different search or clear the filters.' : 'Tap + to add the first user.'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="User Management" onBack={vm.onBack} right={addButton} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <>
          {/* Filters (fixed above the list) */}
          <View style={styles.filters}>
            <RoleStrip
              chips={vm.roleChips}
              value={vm.role}
              onChange={v => vm.setRole(v as RoleFilter)}
            />

            <View style={styles.padded}>
              <View style={styles.search}>
                <SearchIcon color={colors.textMuted} size={18} />
                <TextInput
                  value={vm.search}
                  onChangeText={vm.setSearch}
                  placeholder="Search name, ID, username, email, mobile"
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                />
                {vm.search ? (
                  <Pressable onPress={() => vm.setSearch('')} hitSlop={8} accessibilityLabel="Clear search">
                    <CloseIcon color={colors.textMuted} size={16} strokeWidth={2.2} />
                  </Pressable>
                ) : null}
              </View>

              <View style={styles.filterRow}>
                <FilterButton
                  Icon={FilterIcon}
                  label={vm.statusLabel}
                  active={vm.status !== 'all'}
                  onPress={() => vm.openSheet('status')}
                />
                <FilterButton
                  Icon={InstituteIcon}
                  label={vm.instituteLabel}
                  active={vm.institutes.length > 0}
                  onPress={() => vm.openSheet('institute')}
                />
              </View>
            </View>
          </View>

          <FlatList
            data={vm.users}
            keyExtractor={u => u.id}
            renderItem={renderItem}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={empty}
            ItemSeparatorComponent={Separator}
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

      {/* Sheets + form */}
      <SelectSheet
        visible={vm.sheet === 'status'}
        title="Select status"
        options={vm.statusOptions}
        value={vm.status}
        onChange={vm.setStatus}
        onClose={vm.closeSheet}
      />
      <SelectSheet
        multi
        visible={vm.sheet === 'institute'}
        title="Select institutes"
        options={vm.instituteOptions}
        value={vm.institutes}
        onChange={vm.setInstitutes}
        onClose={vm.closeSheet}
      />
      <UserDetailsSheet user={vm.viewing} onClose={vm.closeView} onEdit={vm.onEdit} />
      {vm.form ? (
        <UserFormModal
          mode={vm.form.mode}
          user={vm.form.mode === 'edit' ? vm.form.user : undefined}
          existing={vm.allUsers}
          onClose={vm.closeForm}
          onSaved={vm.onSaved}
        />
      ) : null}
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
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

  // ---- Filters ----
  filters: { paddingTop: 14, gap: 12 },
  padded: { paddingHorizontal: 16, gap: 10 },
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
  filterRow: { flexDirection: 'row', gap: 10 },
  filter: {
    flex: 1,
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

  // ---- List ----
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  listHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  listTitleIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  records: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  recordsText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  clear: { marginLeft: 'auto' },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  separator: { height: 12 },

  // ---- Empty ----
  empty: { alignItems: 'center', paddingTop: 48, paddingHorizontal: 24 },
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

export default UserManagementScreen;
