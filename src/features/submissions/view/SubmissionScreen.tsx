import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { ScreenHeader, SelectSheet, StatTiles, StateView } from '../../../shared/components';
import type { StatItem } from '../../../shared/components';
import {
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  FilterIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { CalendarIcon, FileTextIcon, HelpCircleIcon, InboxIcon, UsersIcon } from '../../../shared/icons/MenuIcons';
import { SubmissionKind } from '../model/submission.types';
import { useSubmissionViewModel } from '../viewmodel/useSubmissionViewModel';
import AttemptSheet from './components/AttemptSheet';
import { AssignmentCard, StudentCard } from './components/SubmissionCards';

const TABS: { key: SubmissionKind; label: string }[] = [
  { key: 'quiz', label: 'Quizzes' },
  { key: 'assessment', label: 'Assessments' },
  { key: 'assignment', label: 'Assignments' },
];

const Filter = ({
  label,
  active,
  icon,
  onPress,
}: {
  label: string;
  active: boolean;
  icon: React.ReactNode;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.filter, active && styles.filterActive, pressed && styles.pressed]}
  >
    {icon}
    <Text style={[styles.filterText, active && styles.filterTextActive]} numberOfLines={1}>
      {label}
    </Text>
    <ChevronDownIcon color={active ? colors.primary : colors.textSecondary} size={16} />
  </Pressable>
);

const SubmissionScreen = () => {
  const vm = useSubmissionViewModel();
  const insets = useSafeAreaInsets();
  const isAssign = vm.kind === 'assignment';

  const stats: StatItem[] = isAssign
    ? [
        { key: 'total', Icon: InboxIcon, label: 'Submissions', value: vm.assignStats.total, filled: true },
        { key: 'waiting', Icon: ClockIcon, label: 'Waiting', value: vm.assignStats.waiting },
        { key: 'under', Icon: FileTextIcon, label: 'Under review', value: vm.assignStats.under },
        { key: 'graded', Icon: CheckIcon, label: 'Graded', value: vm.assignStats.graded },
      ]
    : [
        { key: 'students', Icon: UsersIcon, label: 'Students', value: vm.attemptStats.students, filled: true },
        { key: 'attempts', Icon: HelpCircleIcon, label: 'Attempts', value: vm.attemptStats.attempts },
        { key: 'passed', Icon: CheckIcon, label: 'Passed', value: vm.attemptStats.passed },
        { key: 'failed', Icon: CloseIcon, label: 'Not passed', value: vm.attemptStats.failed },
        { key: 'review', Icon: ClockIcon, label: 'Needs review', value: vm.attemptStats.review },
      ];

  const header = (
    <View style={styles.headerBlock}>
      <StatTiles items={stats} />
      <View style={styles.search}>
        <SearchIcon color={colors.textMuted} size={18} />
        <TextInput
          value={vm.search}
          onChangeText={vm.setSearch}
          placeholder={isAssign ? 'Search student, ID, assignment or review' : 'Search student, ID, title or course'}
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
        <Filter
          label={vm.statusLabel}
          active={vm.status !== 'all'}
          icon={<FilterIcon color={vm.status !== 'all' ? colors.primary : colors.textSecondary} size={16} strokeWidth={2} />}
          onPress={() => vm.openSheet('status')}
        />
        <Filter
          label={vm.dateLabel}
          active={vm.range !== 'all'}
          icon={<CalendarIcon color={vm.range !== 'all' ? colors.primary : colors.textSecondary} size={16} />}
          onPress={() => vm.openSheet('date')}
        />
      </View>
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyCircle}>
        <InboxIcon color={colors.onPrimary} size={28} />
      </View>
      <Text style={styles.emptyText}>No submissions found.</Text>
    </View>
  );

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

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TABS.map(t => {
            const active = vm.kind === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => vm.setKind(t.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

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
        visible={vm.sheet === 'status'}
        title="Select status"
        options={vm.statusOptions}
        value={vm.status}
        onChange={v => vm.setStatus(v as typeof vm.status)}
        onClose={vm.closeSheet}
      />
      <SelectSheet
        visible={vm.sheet === 'date'}
        title="Select dates"
        options={vm.dateOptions}
        value={vm.range}
        onChange={v => vm.setRange(v as typeof vm.range)}
        onClose={vm.closeSheet}
      />

      <AttemptSheet
        row={vm.viewRow}
        attempt={vm.viewAttempt}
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
  pressed: { opacity: 0.7 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  separator: { height: 12 },
  headerBlock: { gap: 12, marginBottom: 14 },

  tabs: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, gap: 8 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#E6EDF4',
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13.5, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.onPrimary },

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

export default SubmissionScreen;
