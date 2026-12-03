import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { formatDate } from '../../../core/utils/dateUtils';
import { EmptyState, FilterButton, ScreenHeader, SearchBar, SelectSheet, StatTiles, StateView } from '../../../shared/components';
import { FilterIcon } from '../../../shared/icons/ActionIcons';
import { CourseIcon } from '../../../shared/icons/MenuIcons';
import { Course, CourseCategory } from '../model/course.types';
import { useCourseManagementViewModel } from '../viewmodel/useCourseManagementViewModel';
import CourseCard, { Cover } from './components/CourseCard';
import CourseDetailsSheet from './components/CourseDetailsSheet';
import StudentsSheet from './components/StudentsSheet';

const CategoryRow = ({ item }: { item: CourseCategory }) => (
  <View style={styles.row}>
    <View style={styles.catBadge}>
      <Text style={styles.catBadgeText}>{item.name.slice(0, 2).toUpperCase()}</Text>
    </View>
    <View style={styles.flex}>
      <Text style={styles.rowTitle}>{item.name}</Text>
      <Text style={styles.rowSub} numberOfLines={2}>
        {item.description}
      </Text>
      <Text style={styles.rowSub}>
        {item.courses} course{item.courses === 1 ? '' : 's'}
      </Text>
    </View>
    <View style={[styles.activePill, !item.active && styles.inactivePill]}>
      <Text style={[styles.activeText, !item.active && styles.inactiveText]}>
        {item.active ? 'Active' : 'Inactive'}
      </Text>
    </View>
  </View>
);

const DeletedRow = ({
  item,
  busy,
  onRestore,
}: {
  item: Course;
  busy: boolean;
  onRestore: (c: Course) => void;
}) => (
  <View style={styles.row}>
    <Cover course={item} size={44} />
    <View style={styles.flex}>
      <Text style={styles.rowTitle} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={styles.rowSub}>
        {item.code} · {item.category}
      </Text>
      <Text style={styles.rowSub}>Deleted on {formatDate(item.deletedOn)}</Text>
    </View>
    {busy ? (
      <ActivityIndicator color={colors.primary} />
    ) : item.actions.includes('restore') ? (
      <Pressable
        onPress={() => onRestore(item)}
        accessibilityRole="button"
        accessibilityLabel="Restore"
        style={({ pressed }) => [styles.activePill, pressed && styles.pressed]}
      >
        <Text style={styles.activeText}>Restore</Text>
      </Pressable>
    ) : null}
  </View>
);

const CourseManagementScreen = () => {
  const vm = useCourseManagementViewModel();
  const insets = useSafeAreaInsets();

  const header = (
    <View style={styles.headerBlock}>
      {vm.tab === 'courses' && vm.stats.length > 0 ? <StatTiles items={vm.stats} /> : null}

      <View style={styles.padded}>
        <SearchBar value={vm.search} onChange={vm.setSearch} placeholder="Search…" />

        {vm.tab === 'courses' && (vm.hasStatusFilter || vm.hasCategoryFilter) ? (
          <View style={styles.filterRow}>
            {vm.hasStatusFilter ? (
              <FilterButton Icon={FilterIcon} label={vm.statusLabel} active={vm.status !== 'all'} onPress={() => vm.openSheet('status')} />
            ) : null}
            {vm.hasCategoryFilter ? (
              <FilterButton label={vm.categoryLabel} active={vm.category !== 'all'} onPress={() => vm.openSheet('category')} />
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );

  const emptyText =
    vm.tab === 'deleted' ? 'No deleted courses.' : vm.tab === 'categories' ? 'No categories found.' : 'No courses match.';
  const empty = vm.listLoading ? (
    <ActivityIndicator color={colors.primary} style={styles.loader} />
  ) : (
    <EmptyState Icon={CourseIcon} text={emptyText} />
  );

  const listProps = {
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
      <ScreenHeader title="Course Management" onBack={vm.onBack} />

      {/* Tabs */}
      <View style={styles.segment}>
        {vm.tabs.map(t => {
          const active = vm.tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => vm.setTab(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segmentItem, active && styles.segmentActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]} numberOfLines={1}>
                {t.label}
                {t.count != null ? ` (${t.count})` : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : vm.tab === 'courses' ? (
        <FlatList
          key="courses"
          data={vm.courses}
          keyExtractor={c => c.id}
          renderItem={({ item }) => (
            <CourseCard
              course={item}
              busy={vm.busyId === item.id}
              onView={vm.onView}
              onApprove={vm.onApprove}
              onDelete={vm.onDelete}
              onStudents={vm.onStudents}
            />
          )}
          {...listProps}
        />
      ) : vm.tab === 'categories' ? (
        <FlatList
          key="categories"
          data={vm.categories}
          keyExtractor={c => c.id}
          renderItem={({ item }) => <CategoryRow item={item} />}
          {...listProps}
        />
      ) : (
        <FlatList
          key="deleted"
          data={vm.courses}
          keyExtractor={c => c.id}
          renderItem={({ item }) => (
            <DeletedRow item={item} busy={vm.busyId === item.id} onRestore={vm.onRestore} />
          )}
          {...listProps}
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
        visible={vm.sheet === 'category'}
        title="Select category"
        options={vm.categoryOptions}
        value={vm.category}
        onChange={vm.setCategory}
        onClose={vm.closeSheet}
      />
      <CourseDetailsSheet
        course={vm.viewing}
        onClose={vm.closeView}
        onApprove={vm.onApprove}
        onStudents={vm.onStudents}
      />
      <StudentsSheet
        course={vm.studentsOf}
        students={vm.students}
        loading={vm.studentsLoading}
        error={vm.studentsError}
        onClose={vm.closeStudents}
      />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  loader: { marginTop: 32 },
  separator: { height: 12 },
  headerBlock: { gap: 12, marginBottom: 14, marginHorizontal: -16 },
  padded: { paddingHorizontal: 16, gap: 10 },

  segment: {
    flexDirection: 'row',
    backgroundColor: '#E6EDF4',
    borderRadius: 16,
    padding: 4,
    marginHorizontal: 16,
    marginTop: 14,
  },
  segmentItem: { flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentActive: { backgroundColor: colors.surface },
  segmentText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  segmentTextActive: { color: colors.primary },

  filterRow: { flexDirection: 'row', gap: 10 },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  rowTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  rowSub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
  catBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catBadgeText: { fontSize: 14, fontWeight: '800', color: colors.primary },
  activePill: { backgroundColor: colors.successSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  activeText: { fontSize: 12, fontWeight: '800', color: colors.success },
  inactivePill: { backgroundColor: '#EEF1F5' },
  inactiveText: { color: colors.textSecondary },

});

export default CourseManagementScreen;
