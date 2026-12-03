import React, { useCallback } from 'react';
import { FlatList, Platform, Pressable, RefreshControl, StatusBar, StyleSheet, Text, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import {
  EmptyState,
  FilterButton,
  ScreenHeader,
  SearchBar,
  SelectSheet,
  StateView,
  StatTiles,
} from '../../../shared/components';
import { PlusIcon } from '../../../shared/icons/ActionIcons';
import { UsersIcon } from '../../../shared/icons/MenuIcons';
import { ManagedUser } from '../model/user.types';
import { useUserManagementViewModel } from '../viewmodel/useUserManagementViewModel';
import RoleStrip from './components/RoleStrip';
import UserCard from './components/UserCard';
import UserFormModal from './components/UserFormModal';

const UserManagementScreen = () => {
  const vm = useUserManagementViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();

  // The + button only shows when the server allows creating
  const addButton = vm.canCreate ? (
    <Pressable
      onPress={vm.onAdd}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Add user"
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
    </Pressable>
  ) : undefined;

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
    <EmptyState
      Icon={UsersIcon}
      text={vm.hasFilters ? 'No matching users. Try a different search or clear the filters.' : 'No users yet.'}
    />
  );

  const openFilter = vm.filterButtons.find(f => f.key === vm.sheet);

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
            {vm.stats.length > 0 ? <StatTiles items={vm.stats} /> : null}

            {vm.roleChips.length > 0 ? (
              <RoleStrip chips={vm.roleChips} value={vm.roleValue} onChange={vm.setRole} />
            ) : null}

            <View style={styles.padded}>
              <SearchBar
                value={vm.search}
                onChange={vm.setSearch}
                placeholder="Search name, ID, username, email, mobile"
              />

              {vm.filterButtons.length > 0 ? (
                <View style={styles.filterRow}>
                  {vm.filterButtons.map(f => (
                    <FilterButton
                      key={f.key}
                      Icon={f.Icon}
                      label={f.text}
                      active={f.active}
                      onPress={() => vm.openSheet(f.key)}
                    />
                  ))}
                </View>
              ) : null}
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

      {/* Filter sheet: options come from the server (batch options follow the chosen institute) */}
      <SelectSheet
        visible={!!openFilter}
        title={openFilter ? `Select ${openFilter.title.toLowerCase()}` : ''}
        options={openFilter?.options ?? []}
        value={openFilter?.value ?? 'all'}
        onChange={v => (openFilter ? vm.setFilter(openFilter.key, v) : undefined)}
        onClose={vm.closeSheet}
      />
      {vm.form ? (
        <UserFormModal
          mode={vm.form.mode}
          user={vm.form.mode === 'edit' ? vm.form.user : undefined}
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
  filterRow: { flexDirection: 'row', gap: 10 },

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
});

export default UserManagementScreen;
