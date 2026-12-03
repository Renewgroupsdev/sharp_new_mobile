import React from 'react';
import {
  FlatList,
  ScrollView,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { EmptyState, FilterButton, ScreenHeader, SearchBar, SelectSheet, StatTiles, StateView } from '../../../shared/components';
import { FileTextIcon } from '../../../shared/icons/MenuIcons';
import { AssignmentTab, useAssignmentViewModel } from '../viewmodel/useAssignmentViewModel';
import { iconByName, toStatItems } from './serverUi';
import AssignmentCard from './components/AssignmentCard';
import AssignmentDetailsSheet from './components/AssignmentDetailsSheet';
import AssignmentSettingsTab from './components/AssignmentSettingsTab';
import StudentsSheet from './components/StudentsSheet';
import { useAssignmentSettingsViewModel } from '../viewmodel/useAssignmentSettingsViewModel';

const AssignmentScreen = () => {
  const vm = useAssignmentViewModel();
  const insets = useSafeAreaInsets();
  const settings = useAssignmentSettingsViewModel(vm.allAssignments, vm.capabilities.edit === true);

  const header = (
    <View style={styles.headerBlock}>
      {vm.stats?.length ? <StatTiles items={toStatItems(vm.stats)} /> : null}

      <View style={styles.padded}>
        <SearchBar value={vm.search} onChange={vm.setSearch} placeholder="Search title, ID, course or module" />

        {vm.filters.length > 0 ? (
          <View style={styles.filterRow}>
            {vm.filters.map(f => (
              <FilterButton
                key={f.key}
                Icon={f.icon ? iconByName(f.icon) : undefined}
                label={vm.labelOf(f.key)}
                active={vm.valueOf(f.key) !== 'all'}
                onPress={() => vm.openSheet(f.key)}
              />
            ))}
          </View>
        ) : null}

        <View style={styles.listHead}>
          <Text style={styles.listTitle}>Assignments</Text>
          <View style={styles.records}>
            <Text style={styles.recordsText}>{vm.total} records</Text>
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

  const empty = <EmptyState Icon={FileTextIcon} text={vm.hasFilters ? 'No matching assignments.' : 'No assignments yet.'} />;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Assignments" onBack={vm.onBack} />

      <View style={styles.segment}>
        {vm.tabs.map(t => {
          const active = vm.tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => vm.setTab(t.key as AssignmentTab)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segmentItem, active && styles.segmentActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{t.label}</Text>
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
        visible={vm.sheet !== null}
        title={vm.sheetTitle ? `Select ${vm.sheetTitle.toLowerCase()}` : ''}
        options={vm.sheet ? vm.optionsOf(vm.sheet) : []}
        value={vm.sheet ? vm.valueOf(vm.sheet) : 'all'}
        onChange={v => vm.sheet && vm.setFilter(vm.sheet, v)}
        onClose={vm.closeSheet}
      />
      <StudentsSheet
        assignment={vm.studentsOf}
        students={vm.students}
        loading={vm.studentsLoading}
        error={vm.studentsError}
        onClose={vm.closeStudents}
      />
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
  filterRow: { flexDirection: 'row', gap: 10 },

  listHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  listTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  records: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  recordsText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  clear: { marginLeft: 'auto' },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.primary },
});

export default AssignmentScreen;
