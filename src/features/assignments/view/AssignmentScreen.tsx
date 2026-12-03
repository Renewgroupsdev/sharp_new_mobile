import React from 'react';
import {
  FlatList,
  ScrollView,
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
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  EditIcon,
  FilterIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { FileTextIcon } from '../../../shared/icons/MenuIcons';
import { useAssignmentViewModel } from '../viewmodel/useAssignmentViewModel';
import AssignmentCard from './components/AssignmentCard';
import AssignmentDetailsSheet from './components/AssignmentDetailsSheet';
import AssignmentSettingsTab from './components/AssignmentSettingsTab';
import StudentsSheet from './components/StudentsSheet';
import { useAssignmentSettingsViewModel } from '../viewmodel/useAssignmentSettingsViewModel';

const Filter = ({ label, active, icon, onPress }: { label: string; active: boolean; icon?: boolean; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.filter, active && styles.filterActive, pressed && styles.pressed]}
  >
    {icon ? <FilterIcon color={active ? colors.primary : colors.textSecondary} size={16} strokeWidth={2} /> : null}
    <Text style={[styles.filterText, active && styles.filterTextActive]} numberOfLines={1}>
      {label}
    </Text>
    <ChevronDownIcon color={active ? colors.primary : colors.textSecondary} size={16} />
  </Pressable>
);

const AssignmentScreen = () => {
  const vm = useAssignmentViewModel();
  const insets = useSafeAreaInsets();
  const settings = useAssignmentSettingsViewModel(vm.allAssignments);

  const header = (
    <View style={styles.headerBlock}>
      <StatTiles
        items={[
          { key: 'total', Icon: FileTextIcon, label: 'Total', value: vm.stats.total, filled: true },
          { key: 'published', Icon: CheckIcon, label: 'Published', value: vm.stats.published },
          { key: 'draft', Icon: EditIcon, label: 'Draft', value: vm.stats.draft },
          { key: 'closed', Icon: ClockIcon, label: 'Closed', value: vm.stats.closed },
        ]}
      />

      <View style={styles.padded}>
        <View style={styles.search}>
          <SearchIcon color={colors.textMuted} size={18} />
          <TextInput
            value={vm.search}
            onChangeText={vm.setSearch}
            placeholder="Search title, ID, course or module"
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
          <Filter label={vm.courseLabel} active={vm.course !== 'all'} onPress={() => vm.openSheet('course')} />
          <Filter icon label={vm.statusLabel} active={vm.status !== 'all'} onPress={() => vm.openSheet('status')} />
        </View>

        <View style={styles.listHead}>
          <Text style={styles.listTitle}>Assignments</Text>
          <View style={styles.records}>
            <Text style={styles.recordsText}>
              {vm.assignments.length === vm.totalCount
                ? `${vm.totalCount} records`
                : `${vm.assignments.length} of ${vm.totalCount}`}
            </Text>
          </View>
          {vm.hasFilters ? (
            <Pressable onPress={vm.clearFilters} hitSlop={8} style={styles.clear}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyCircle}>
        <FileTextIcon color={colors.onPrimary} size={28} />
      </View>
      <Text style={styles.emptyText}>{vm.hasFilters ? 'No matching assignments.' : 'No assignments yet.'}</Text>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Assignments" onBack={vm.onBack} />

      <View style={styles.segment}>
        {(['list', 'settings'] as const).map(t => {
          const active = vm.tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => vm.setTab(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segmentItem, active && styles.segmentActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {t === 'list' ? 'List' : 'Settings'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : vm.tab === 'settings' ? (
        <ScrollView
          contentContainerStyle={styles.settingsContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <AssignmentSettingsTab vm={settings} />
        </ScrollView>
      ) : (
        <FlatList
          data={vm.assignments}
          keyExtractor={a => a.id}
          renderItem={({ item }) => (
            <AssignmentCard
              assignment={item}
              busy={vm.busyId === item.id}
              onView={vm.onView}
              onDelete={vm.onDelete}
              onStudents={vm.onStudents}
            />
          )}
          ListHeaderComponent={header}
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
      )}

      <SelectSheet
        visible={vm.sheet === 'status'}
        title="Select status"
        options={vm.statusOptions}
        value={vm.status}
        onChange={vm.setStatus}
        onClose={vm.closeSheet}
      />
      <SelectSheet
        visible={vm.sheet === 'course'}
        title="Select course"
        options={vm.courseOptions}
        value={vm.course}
        onChange={vm.setCourse}
        onClose={vm.closeSheet}
      />
      <StudentsSheet assignment={vm.studentsOf} onClose={vm.closeStudents} />
      <AssignmentDetailsSheet
        assignment={vm.viewing}
        onClose={vm.closeView}
        onDelete={vm.onDelete}
        onDownload={vm.onDownload}
      />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.7 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  settingsContent: { padding: 16, paddingBottom: 40 },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#E6EDF4',
    borderRadius: 16,
    padding: 4,
    marginHorizontal: 16,
    marginTop: 14,
  },
  segmentItem: { flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: colors.surface },
  segmentText: { fontSize: 13.5, fontWeight: '700', color: colors.textSecondary },
  segmentTextActive: { color: colors.primary },
  separator: { height: 12 },
  headerBlock: { gap: 12, marginBottom: 14, marginHorizontal: -16 },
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

  listHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  listTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  records: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  recordsText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  clear: { marginLeft: 'auto' },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.primary },

  empty: { alignItems: 'center', paddingTop: 32, gap: 12 },
  emptyCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontSize: 14.5, color: colors.textSecondary },
});

export default AssignmentScreen;
