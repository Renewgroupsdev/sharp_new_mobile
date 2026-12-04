import React from 'react';
import { FlatList, Platform, Pressable, RefreshControl, StatusBar, StyleSheet, Text, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { formatDate } from '../../../core/utils/dateUtils';
import {
  DatePickerSheet,
  EmptyState,
  FilterButton,
  PillTabs,
  ScreenHeader,
  SearchBar,
  SelectSheet,
  StateView,
} from '../../../shared/components';
import { ChevronDownIcon, FilterIcon } from '../../../shared/icons/ActionIcons';
import { CalendarIcon } from '../../../shared/icons/MenuIcons';
import { useAttendanceViewModel } from '../viewmodel/useAttendanceViewModel';
import ManualRow from './components/ManualRow';
import MarkSheet from './components/MarkSheet';
import ReportCard from './components/ReportCard';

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

  // ---- Hero: numbers from the server ----
  const hero = (
    <View style={styles.hero}>
      <Text style={styles.heroTitle}>Today</Text>
      <Text style={styles.heroSub}>Students report from their login. Review and mark each one.</Text>
      <View style={styles.heroRow}>
        {vm.stats.map(s => (
          <View key={s.key} style={styles.heroStat}>
            <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit>
              {s.value}
            </Text>
            <Text style={styles.heroLabel} numberOfLines={2}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  // ---- Reports tab ----
  const reportsHeader = (
    <View style={styles.headerBlock}>
      {vm.stats.length > 0 ? hero : null}
      <SearchBar value={vm.search} onChange={vm.setSearch} placeholder="Search student, ID or college" />
      {vm.statusOptions.length > 0 ? (
        <View style={styles.chipRow}>
          {vm.statusOptions.map(f => {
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
      ) : null}
      {vm.reportFilterButtons.length > 0 ? (
        <View style={styles.filterRow}>
          {vm.reportFilterButtons.map(f => (
            <FilterButton
              key={f.key}
              label={f.label}
              active={f.active}
              Icon={f.key === 'date' ? CalendarIcon : FilterIcon}
              onPress={() => vm.openFilterSheet('reports', f.key)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );

  // ---- Manual tab ----
  const manualHeader = (
    <View style={styles.headerBlock}>
      {vm.stats.length > 0 ? hero : null}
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
      <SearchBar value={vm.manualSearch} onChange={vm.setManualSearch} placeholder="Search name, ID or college" />
      {vm.manualFilterButtons.length > 0 ? (
        <View style={styles.filterRow}>
          {vm.manualFilterButtons.map(f => (
            <FilterButton
              key={f.key}
              label={f.label}
              active={f.active}
              Icon={FilterIcon}
              onPress={() => vm.openFilterSheet('manual', f.key)}
            />
          ))}
        </View>
      ) : null}
      <View style={styles.selectRow}>
        {vm.canBulkMark ? (
          <Pressable onPress={vm.toggleAll} hitSlop={8} accessibilityRole="button">
            <Text style={styles.link}>{vm.allSelected ? 'Unselect all' : `Select all (${vm.students.length})`}</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Text style={styles.count}>{vm.totalUnmarked} students</Text>
      </View>
    </View>
  );

  const loading = vm.tab === 'reports' ? vm.reportsLoading : vm.manualLoading;
  const error = vm.tab === 'reports' ? vm.reportsError : vm.manualError;
  const retry = vm.tab === 'reports' ? vm.retryReports : vm.retryManual;

  const bulkBar = vm.canBulkMark && vm.tab === 'manual' && vm.selected.length > 0;

  return (
    <View style={[styles.screen, { paddingBottom: bulkBar ? 0 : insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Attendance" onBack={vm.onBack} />
      {vm.tabs.length > 0 ? <PillTabs tabs={vm.tabs} value={vm.tab} onChange={vm.setTab} /> : null}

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
          ListEmptyComponent={<EmptyState Icon={CalendarIcon} text="No reports match. Try another filter." />}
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
              selectable={vm.canBulkMark}
              selected={vm.selected.includes(item.id)}
              onToggle={vm.toggleSelect}
              onMark={vm.openMarkOne}
            />
          )}
          ListHeaderComponent={manualHeader}
          ListEmptyComponent={<EmptyState Icon={CalendarIcon} text="All caught up. Every student has attendance for this day." />}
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
        visible={vm.filterSheetOpen}
        title={vm.filterSheetTitle}
        options={vm.filterSheetOptions}
        value={vm.filterSheetValue}
        onChange={vm.onFilterSheetChange}
        onClose={vm.closeFilterSheet}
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
        allowed={vm.markAllowed}
        reasons={vm.reasons}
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
  actingRow: { flexDirection: 'row', gap: 10 },
  actingCol: { flex: 1, gap: 6 },
  fieldLabel: { fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
  headerBlock: { gap: 12, marginBottom: 14 },
  filterRow: { flexDirection: 'row', gap: 10 },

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
  // Wraps to a second row when the server sends many numbers, so tiles never get squeezed
  heroRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  heroStat: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 84,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroValue: { fontSize: 22, fontWeight: '800', color: colors.onPrimary, maxWidth: '100%' },
  heroLabel: {
    marginTop: 2,
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
    color: 'rgba(255,255,255,0.85)',
  },

  // ---- Filters ----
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
  pickText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text },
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
});

export default AttendanceScreen;
