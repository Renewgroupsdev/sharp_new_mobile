import React from 'react';
import { FlatList, RefreshControl, StatusBar, StyleSheet, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import {
  EmptyState,
  FilterButton,
  PillTabs,
  ScreenHeader,
  SearchBar,
  SelectSheet,
  StatTiles,
  StateView,
} from '../../../shared/components';
import type { StatItem } from '../../../shared/components';
import { FilterIcon } from '../../../shared/icons/ActionIcons';
import { InboxIcon } from '../../../shared/icons/MenuIcons';
import { iconByName } from '../model/icons';
import { useSubmissionViewModel } from '../viewmodel/useSubmissionViewModel';
import AttemptSheet from './components/AttemptSheet';
import { AssignmentCard, StudentCard } from './components/SubmissionCards';

const SubmissionScreen = () => {
  const vm = useSubmissionViewModel();
  const insets = useSafeAreaInsets();
  const isAssign = vm.kind === 'assignment';

  const stats: StatItem[] = vm.stats.map((s, i) => ({
    key: s.key,
    Icon: iconByName(s.icon),
    label: s.label,
    value: s.value,
    filled: s.filled ?? i === 0,
  }));

  const header = (
    <View style={styles.headerBlock}>
      {stats.length > 0 ? <StatTiles items={stats} /> : null}
      <SearchBar
        value={vm.search}
        onChange={vm.setSearch}
        placeholder={isAssign ? 'Search student, ID, assignment or review' : 'Search student, ID, title or course'}
      />
      {vm.filterButtons.length > 0 ? (
        <View style={styles.filterRow}>
          {vm.filterButtons.map(f => (
            <FilterButton
              key={f.key}
              label={f.label}
              active={f.active}
              Icon={iconByName(f.icon, FilterIcon)}
              onPress={() => vm.openSheet(f.key)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );

  const empty = <EmptyState Icon={InboxIcon} text="No submissions found." />;

  const common = {
    ListHeaderComponent: header,
    ListEmptyComponent: empty,
    ItemSeparatorComponent: Separator,
    contentContainerStyle: styles.list,
    keyboardShouldPersistTaps: 'handled' as const,
    keyboardDismissMode: 'on-drag' as const,
    refreshControl: (
      <RefreshControl
        refreshing={vm.refreshing}
        onRefresh={vm.onRefresh}
        colors={[colors.primary]}
        tintColor={colors.primary}
      />
    ),
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Submissions" onBack={vm.onBack} />

      <PillTabs tabs={vm.tabs} value={vm.kind} onChange={vm.setKind} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : isAssign ? (
        <FlatList
          key="assignment"
          data={vm.assignments}
          keyExtractor={s => s.id}
          renderItem={({ item }) => <AssignmentCard item={item} />}
          {...common}
        />
      ) : (
        <FlatList
          key="attempts"
          data={vm.students}
          keyExtractor={r => r.id}
          extraData={vm.openRows}
          renderItem={({ item }) => (
            <StudentCard
              row={item}
              open={vm.openRows.includes(item.id)}
              onToggle={vm.toggleRow}
              onView={vm.openAttempt}
            />
          )}
          {...common}
        />
      )}

      <SelectSheet
        visible={vm.sheet !== null}
        title={vm.sheetTitle}
        options={vm.sheetOptions}
        value={vm.sheet ? vm.filterValue(vm.sheet) : 'all'}
        onChange={v => vm.sheet && vm.setFilter(vm.sheet, v)}
        onClose={vm.closeSheet}
      />

      <AttemptSheet
        visible={vm.attemptOpen}
        attempt={vm.attempt}
        loading={vm.attemptLoading}
        error={vm.attemptError}
        kindLabel={vm.kind === 'assessment' ? 'Assessment' : 'Quiz'}
        saving={vm.saving}
        onClose={vm.closeAttempt}
        onSave={vm.markAnswer}
      />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  separator: { height: 12 },
  headerBlock: { gap: 12, marginBottom: 14 },

  filterRow: { flexDirection: 'row', gap: 10 },
});

export default SubmissionScreen;
