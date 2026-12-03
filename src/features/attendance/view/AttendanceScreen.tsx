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
import { formatDate } from '../../../core/utils/dateUtils';
import {
  DatePickerSheet,
  ScreenHeader,
  SelectSheet,
  StateView,
} from '../../../shared/components';
import { ChevronDownIcon, CloseIcon, SearchIcon } from '../../../shared/icons/ActionIcons';
import { CalendarIcon } from '../../../shared/icons/MenuIcons';
import { STATUS_FILTERS } from '../model/attendance.types';
import { AttendanceTab, useAttendanceViewModel } from '../viewmodel/useAttendanceViewModel';
import ManualRow from './components/ManualRow';
import MarkSheet from './components/MarkSheet';
import ReportCard from './components/ReportCard';

const SearchBox = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) => (
  <View style={styles.search}>
    <SearchIcon color={colors.textMuted} size={18} />
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      style={styles.searchInput}
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="search"
    />
    {value ? (
      <Pressable onPress={() => onChange('')} hitSlop={8} accessibilityLabel="Clear search">
        <CloseIcon color={colors.textMuted} size={16} strokeWidth={2.2} />
      </Pressable>
    ) : null}
  </View>
);

const Empty = ({ title, text }: { title: string; text: string }) => (
  <View style={styles.empty}>
    <View style={styles.emptyHalo}>
      <View style={styles.emptyCircle}>
        <CalendarIcon color={colors.onPrimary} size={28} />
      </View>
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyText}>{text}</Text>
  </View>
);

const TABS: { key: AttendanceTab; label: string }[] = [
  { key: 'reports', label: 'Student reports' },
  { key: 'manual', label: 'Mark manually' },
];

const AttendanceScreen = () => {
  const vm = useAttendanceViewModel();
  const insets = useSafeAreaInsets();
  const refresh = (
    <RefreshControl
      refreshing={vm.refreshing}
      onRefresh={vm.onRefresh}
      colors={[colors.primary]}
      tintColor={colors.primary}
    />
  );

  // ---- Hero: today's numbers ----
  const hero = (
    <View style={styles.hero}>
      <Text style={styles.heroTitle}>Today</Text>
      <Text style={styles.heroSub}>Students report from their login. Review and mark each one.</Text>
      <View style={styles.heroRow}>
        {[
          { label: 'Reports', value: vm.stats.reports },
          { label: 'Waiting', value: vm.stats.pending },
          { label: 'Present', value: vm.stats.present },
          { label: 'Absent', value: vm.stats.absent },
        ].map(s => (
          <View key={s.label} style={styles.heroStat}>
            <Text style={styles.heroValue}>{s.value}</Text>
            <Text style={styles.heroLabel}>{s.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const segmented = (
    <View style={styles.segment}>
      {TABS.map(t => {
        const active = vm.tab === t.key;
        return (
          <Pressable
            key={t.key}
            onPress={() => vm.setTab(t.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segmentItem, active && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{t.label}</Text>
            {t.key === 'reports' && vm.stats.pending > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{vm.stats.pending}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );

  // ---- Reports tab ----
  const reportsHeader = (
    <View style={styles.headerBlock}>
      {hero}
      <SearchBox value={vm.search} onChange={vm.setSearch} placeholder="Search student, ID or college" />
      <View style={styles.chipRow}>
        {STATUS_FILTERS.map(f => {
          const active = vm.status === f.value;
          return (
            <Pressable
              key={f.value}
              onPress={() => vm.setStatus(f.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={() => vm.setBatchSheet(true)}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.pickButton,
          vm.batch !== 'all' && styles.pickButtonActive,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.pickText, vm.batch !== 'all' && styles.pickTextActive]}>{vm.batchLabel}</Text>
        <ChevronDownIcon color={vm.batch !== 'all' ? colors.primary : colors.textSecondary} size={16} />
      </Pressable>
    </View>
  );

  // ---- Manual tab ----
  const manualHeader = (
    <View style={styles.headerBlock}>
      {hero}
      <View style={styles.actingRow}>
        <View style={styles.actingCol}>
          <Text style={styles.fieldLabel}>Acting as</Text>
          <Pressable
            onPress={() => vm.setActorSheet(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.pickButton, pressed && styles.pressed]}
          >
            <Text style={styles.pickText} numberOfLines={1}>
              {vm.actorLabel}
            </Text>
            <ChevronDownIcon color={colors.textSecondary} size={16} />
          </Pressable>
        </View>
        <View style={styles.actingCol}>
          <Text style={styles.fieldLabel}>Date</Text>
          <Pressable
            onPress={() => vm.setDateSheet(true)}
        accessibilityRole="button"
            accessibilityLabel="Change date"
            style={({ pressed }) => [styles.pickButton, styles.dateButton, pressed && styles.pressed]}
          >
            <CalendarIcon color={colors.primary} size={18} />
            <Text style={styles.dateText} numberOfLines={1}>
              {formatDate(vm.date)}
            </Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.hint}>
        Students with no attendance for this day are listed here. Students who sent a report, or are
        already marked, are not shown. A remark is required.
      </Text>
      <SearchBox value={vm.manualSearch} onChange={vm.setManualSearch} placeholder="Search name, ID or college" />
      <View style={styles.selectRow}>
        <Pressable onPress={vm.toggleAll} hitSlop={8} accessibilityRole="button">
          <Text style={styles.link}>{vm.allSelected ? 'Unselect all' : `Select all (${vm.students.length})`}</Text>
        </Pressable>
        <Text style={styles.count}>{vm.totalUnmarked} students</Text>
      </View>
    </View>
  );

  const loading = vm.tab === 'reports' ? vm.reportsLoading : vm.manualLoading;
  const error = vm.tab === 'reports' ? vm.reportsError : vm.manualError;
  const retry = vm.tab === 'reports' ? vm.retryReports : vm.retryManual;

  const bulkBar = vm.tab === 'manual' && vm.selected.length > 0;

  return (
    <View style={[styles.screen, { paddingBottom: bulkBar ? 0 : insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Attendance" onBack={vm.onBack} />
      <View style={styles.tabBar}>{segmented}</View>

      {loading || error ? (
        <StateView loading={loading} error={error} onRetry={retry} />
      ) : vm.tab === 'reports' ? (
        <FlatList
          key="reports"
          data={vm.reports}
          keyExtractor={r => r.id}
          renderItem={({ item }) => (
            <ReportCard report={item} busy={vm.busyId === item.id} onMark={vm.markReport} />
          )}
          ListHeaderComponent={reportsHeader}
          ListEmptyComponent={<Empty title="No reports" text="Nothing matches. Try another filter." />}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={refresh}
        />
      ) : (
        <FlatList
          key="manual"
          data={vm.students}
          keyExtractor={s => s.id}
          renderItem={({ item }) => (
            <ManualRow
              student={item}
              selected={vm.selected.includes(item.id)}
              onToggle={vm.toggleSelect}
              onMark={vm.openMarkOne}
            />
          )}
          ListHeaderComponent={manualHeader}
          ListEmptyComponent={
            <Empty title="All caught up" text="Every student has attendance for this day." />
          }
          ItemSeparatorComponent={Separator}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={refresh}
        />
      )}

      {bulkBar ? (
        <View style={[styles.bulkBar, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.bulkInfo}>
            <Text style={styles.bulkCount}>{vm.selected.length} selected</Text>
            <Pressable onPress={vm.clearSelection} hitSlop={8}>
              <Text style={styles.link}>Clear</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={vm.openMarkBulk}
            accessibilityRole="button"
            style={({ pressed }) => [styles.bulkButton, pressed && styles.pressed]}
          >
            <Text style={styles.bulkButtonText}>Bulk mark</Text>
          </Pressable>
        </View>
      ) : null}

      <SelectSheet
        visible={vm.batchSheet}
        title="Select batch"
        options={vm.batchOptions}
        value={vm.batch}
        onChange={vm.setBatch}
        onClose={() => vm.setBatchSheet(false)}
      />
      <SelectSheet
        visible={vm.actorSheet}
        title="Acting as"
        options={vm.actorOptions}
        value={vm.actorId}
        onChange={vm.setActorId}
        onClose={() => vm.setActorSheet(false)}
      />
      <DatePickerSheet
        visible={vm.dateSheet}
        title="Attendance date"
        value={vm.date}
        onChange={vm.setDate}
        onClose={() => vm.setDateSheet(false)}
      />
      <MarkSheet
        visible={vm.markTarget !== null}
        title={vm.markTarget?.kind === 'bulk' ? 'Bulk mark attendance' : vm.markTarget?.student.name ?? ''}
        subtitle={
          vm.markTarget?.kind === 'bulk'
            ? `${vm.markTarget.count} students · ${formatDate(vm.date)}`
            : `${vm.markTarget?.student.college ?? ''} · ${formatDate(vm.date)}`
        }
        saving={vm.saving}
        onSubmit={vm.submitMark}
        onClose={vm.closeMark}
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
  tabBar: { paddingHorizontal: 16, paddingTop: 14 },
  actingRow: { flexDirection: 'row', gap: 10 },
  actingCol: { flex: 1, gap: 6 },
  fieldLabel: { fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
  headerBlock: { gap: 12, marginBottom: 14 },

  // ---- Hero ----
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 16,
      },
      android: { elevation: 6 },
    }),
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.onPrimary },
  heroSub: { marginTop: 4, fontSize: 13, lineHeight: 18, color: 'rgba(255,255,255,0.8)' },
  heroRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  heroStat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroValue: { fontSize: 22, fontWeight: '800', color: colors.onPrimary },
  heroLabel: { marginTop: 2, fontSize: 11.5, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },

  // ---- Segmented tabs ----
  segment: {
    flexDirection: 'row',
    backgroundColor: '#E6EDF4',
    borderRadius: 16,
    padding: 4,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 12,
  },
  segmentActive: {
    backgroundColor: colors.surface,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  segmentText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },
  segmentTextActive: { color: colors.primary },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    backgroundColor: colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11.5, fontWeight: '800', color: colors.onPrimary },

  // ---- Search / filters ----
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
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13.5, fontWeight: '700', color: colors.textSecondary },
  chipTextActive: { color: colors.onPrimary },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  pickButtonActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  pickText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text },
  pickTextActive: { color: colors.primary },
  dateButton: { borderColor: colors.primary },
  dateText: { flex: 1, fontSize: 14.5, fontWeight: '800', color: colors.text },
  hint: { fontSize: 12.5, lineHeight: 18, color: colors.textSecondary },
  selectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  link: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
  count: { fontSize: 13, fontWeight: '700', color: colors.textMuted },

  // ---- Bulk bar ----
  bulkBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: { elevation: 12 },
    }),
  },
  bulkInfo: { flex: 1, gap: 2 },
  bulkCount: { fontSize: 16, fontWeight: '800', color: colors.text },
  bulkButton: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulkButtonText: { fontSize: 15, fontWeight: '800', color: colors.onPrimary },

  // ---- Empty ----
  empty: { alignItems: 'center', paddingTop: 24, paddingHorizontal: 24 },
  emptyHalo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  emptyText: { marginTop: 6, fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});

export default AttendanceScreen;
