import React, { useCallback } from 'react';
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
import { ScreenHeader, SelectSheet, StatTiles, StateView } from '../../../shared/components';
import {
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  FilterIcon,
  LayersIcon,
  PlusIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { CalendarIcon, UsersIcon } from '../../../shared/icons/MenuIcons';
import { Batch } from '../model/batch.types';
import { useBatchManagementViewModel } from '../viewmodel/useBatchManagementViewModel';
import BatchCard from './components/BatchCard';
import BatchDetailsSheet from './components/BatchDetailsSheet';
import BatchFormModal from './components/BatchFormModal';

const BatchManagementScreen = () => {
  const vm = useBatchManagementViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();

  const addButton = (
    <Pressable
      onPress={vm.onAdd}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Add batch"
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
    </Pressable>
  );

  const instituteText = useCallback((b: Batch) => {
    const n = b.instituteIds.length;
    return n === 0 ? 'All institutes' : `${n} institute${n === 1 ? '' : 's'}`;
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Batch }) => (
      <BatchCard
        batch={item}
        instituteText={instituteText(item)}
        busy={vm.busyId === item.id}
        onView={vm.onView}
        onEdit={vm.onEdit}
        onDelete={vm.onDelete}
      />
    ),
    [vm.busyId, vm.onView, vm.onEdit, vm.onDelete, instituteText],
  );

  const listHeader = (
    <View style={styles.listHead}>
      <View style={styles.listTitleIcon}>
        <LayersIcon color={colors.primary} size={18} strokeWidth={2} />
      </View>
      <Text style={styles.listTitle}>Batches</Text>
      <View style={styles.records}>
        <Text style={styles.recordsText}>
          {vm.batches.length === vm.totalCount
            ? `${vm.totalCount} record${vm.totalCount === 1 ? '' : 's'}`
            : `${vm.batches.length} of ${vm.totalCount}`}
        </Text>
      </View>
      {vm.hasFilters ? (
        <Pressable onPress={vm.clearFilters} hitSlop={8} accessibilityRole="button" style={styles.clear}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      ) : null}
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyHalo}>
        <View style={styles.emptyCircle}>
          <LayersIcon color={colors.onPrimary} size={30} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>{vm.hasFilters ? 'No matching batches' : 'No batches yet'}</Text>
      <Text style={styles.emptyText}>
        {vm.hasFilters ? 'Try a different search or clear the filters.' : 'Tap + to create the first batch.'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Batches" onBack={vm.onBack} right={addButton} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <>
          {/* Overview + filters (fixed above the list) */}
          <View style={styles.filters}>
            <StatTiles
              items={[
                { key: 'batches', Icon: LayersIcon, label: 'Batches', value: vm.stats.batches, filled: true },
                { key: 'progress', Icon: ClockIcon, label: 'In progress', value: vm.stats.inProgress },
                { key: 'upcoming', Icon: CalendarIcon, label: 'Upcoming', value: vm.stats.upcoming },
                { key: 'seats', Icon: UsersIcon, label: 'Total seats', value: vm.stats.seats },
              ]}
            />

            <View style={styles.padded}>
              <View style={styles.search}>
                <SearchIcon color={colors.textMuted} size={18} />
                <TextInput
                  value={vm.search}
                  onChangeText={vm.setSearch}
                  placeholder="Search batch name, ID or institute"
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

              <Pressable
                onPress={vm.openStatusSheet}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.filter,
                  vm.status !== 'all' && styles.filterActive,
                  pressed && styles.pressed,
                ]}
              >
                <FilterIcon
                  color={vm.status !== 'all' ? colors.primary : colors.textSecondary}
                  size={16}
                  strokeWidth={2}
                />
                <Text
                  style={[styles.filterText, vm.status !== 'all' && styles.filterTextActive]}
                  numberOfLines={1}
                >
                  {vm.statusLabel}
                </Text>
                <ChevronDownIcon
                  color={vm.status !== 'all' ? colors.primary : colors.textSecondary}
                  size={16}
                />
              </Pressable>
            </View>
          </View>

          <FlatList
            data={vm.batches}
            keyExtractor={b => b.id}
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
        visible={vm.statusSheet}
        title="Select status"
        options={vm.statusOptions}
        value={vm.status}
        onChange={vm.setStatus}
        onClose={vm.closeStatusSheet}
      />
      <BatchDetailsSheet
        batch={vm.viewing}
        institutes={vm.institutes}
        courses={vm.courses}
        onClose={vm.closeView}
        onEdit={vm.onEdit}
        onDelete={vm.onDelete}
      />
      {vm.form ? (
        <BatchFormModal
          mode={vm.form.mode}
          batch={vm.form.mode === 'edit' ? vm.form.batch : undefined}
          existing={vm.allBatches}
          institutes={vm.institutes}
          courses={vm.courses}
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

export default BatchManagementScreen;
