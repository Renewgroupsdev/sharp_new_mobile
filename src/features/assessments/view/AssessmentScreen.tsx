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
import {
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  EditIcon,
  FilterIcon,
  LayersIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { CircleCheckIcon, HelpCircleIcon } from '../../../shared/icons/MenuIcons';
import { AssessmentTab, useAssessmentViewModel } from '../viewmodel/useAssessmentViewModel';
import { useAssessmentSettingsViewModel } from '../viewmodel/useAssessmentSettingsViewModel';
import { AssessmentCard, GroupCard, QuestionCard } from './components/AssessmentCards';
import AssessmentSettingsTab from './components/AssessmentSettingsTab';
import { AssessmentSheet, GroupSheet, QuestionSheet } from './components/AssessmentSheets';

// Groups and Question bank are built but hidden for now: add them back here to show them again
const TABS: { key: AssessmentTab; label: string }[] = [
  { key: 'list', label: 'List' },
  { key: 'settings', label: 'Settings' },
];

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

const AssessmentScreen = () => {
  const vm = useAssessmentViewModel();
  const settings = useAssessmentSettingsViewModel(vm.allAssessments, vm.allGroups);
  const insets = useSafeAreaInsets();

  const searchBox = (placeholder: string) => (
    <View style={styles.search}>
      <SearchIcon color={colors.textMuted} size={18} />
      <TextInput
        value={vm.search}
        onChangeText={vm.setSearch}
        placeholder={placeholder}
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
  );

  const header =
    vm.tab === 'list' ? (
      <View style={styles.headerBlock}>
        <StatTiles
          items={[
            { key: 'total', Icon: CircleCheckIcon, label: 'Total', value: vm.stats.total, filled: true },
            { key: 'published', Icon: CheckIcon, label: 'Published', value: vm.stats.published },
            { key: 'draft', Icon: EditIcon, label: 'Draft', value: vm.stats.draft },
            { key: 'closed', Icon: ClockIcon, label: 'Closed', value: vm.stats.closed },
          ]}
        />
        <View style={styles.padded}>
          {searchBox('Search title, ID, course or module')}
          <View style={styles.filterRow}>
            <Filter label={vm.courseLabel} active={vm.course !== 'all'} onPress={() => vm.openSheet('course')} />
            <Filter icon label={vm.statusLabel} active={vm.status !== 'all'} onPress={() => vm.openSheet('status')} />
          </View>
        </View>
      </View>
    ) : vm.tab === 'groups' ? (
      <View style={[styles.headerBlock, styles.padded]}>
        <Text style={styles.note}>
          Question groups collect related questions. An assessment draws its questions from the groups chosen in its
          settings.
        </Text>
        {searchBox('Search question groups')}
      </View>
    ) : (
      <View style={[styles.headerBlock, styles.padded]}>
        {searchBox('Search questions')}
        <View style={styles.filterRow}>
          <Filter label={vm.groupLabel} active={vm.group !== 'all'} onPress={() => vm.openSheet('group')} />
          <Filter icon label={vm.typeLabel} active={vm.type !== 'all'} onPress={() => vm.openSheet('type')} />
        </View>
      </View>
    );

  const emptyText =
    vm.tab === 'groups' ? 'No question groups found.' : vm.tab === 'bank' ? 'No questions found.' : 'No assessments found.';
  const listProps = {
    ListHeaderComponent: header,
    ListEmptyComponent: (
      <View style={styles.empty}>
        <View style={styles.emptyCircle}>
          <HelpCircleIcon color={colors.onPrimary} size={28} />
        </View>
        <Text style={styles.emptyText}>{emptyText}</Text>
      </View>
    ),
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

  const countOf = (t: AssessmentTab) =>
    t === 'list' ? vm.counts.list : t === 'groups' ? vm.counts.groups : t === 'bank' ? vm.counts.bank : null;

  // Questions shown inside the sheets
  const assessmentGroups = vm.viewingAssessment
    ? vm.allGroups.filter(g => vm.viewingAssessment!.groupIds.includes(g.id))
    : [];
  const assessmentQuestions = vm.viewingAssessment
    ? vm.allQuestions.filter(q => vm.viewingAssessment!.groupIds.includes(q.groupId))
    : [];
  const groupQuestions = vm.viewingGroup ? vm.allQuestions.filter(q => q.groupId === vm.viewingGroup!.id) : [];

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Assessments" onBack={vm.onBack} />

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TABS.map(t => {
            const active = vm.tab === t.key;
            const count = countOf(t.key);
            return (
              <Pressable
                key={t.key}
                onPress={() => vm.setTab(t.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.tab, active && styles.tabActive]}
              >
                {t.key === 'groups' ? (
                  <LayersIcon color={active ? colors.onPrimary : colors.textSecondary} size={16} />
                ) : null}
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                  {count !== null ? ` (${count})` : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : vm.tab === 'list' ? (
        <FlatList
          key="list"
          data={vm.assessments}
          keyExtractor={a => a.id}
          renderItem={({ item }) => (
            <AssessmentCard
              assessment={item}
              marks={vm.marksOf(item)}
              questions={vm.questionCountOf(item)}
              busy={vm.busyId === item.id}
              onView={vm.onViewAssessment}
              onDelete={vm.onDeleteAssessment}
            />
          )}
          {...listProps}
        />
      ) : vm.tab === 'groups' ? (
        <FlatList
          key="groups"
          data={vm.groups}
          keyExtractor={g => g.id}
          renderItem={({ item }) => (
            <GroupCard
              group={item}
              busy={vm.busyId === item.id}
              onView={vm.onViewGroup}
              onDelete={vm.onDeleteGroup}
            />
          )}
          {...listProps}
        />
      ) : vm.tab === 'bank' ? (
        <FlatList
          key="bank"
          data={vm.questions}
          keyExtractor={q => q.id}
          renderItem={({ item }) => (
            <QuestionCard
              question={item}
              groupName={vm.groupName(item.groupId)}
              busy={vm.busyId === item.id}
              onView={vm.onViewQuestion}
              onDelete={vm.onDeleteQuestion}
            />
          )}
          {...listProps}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.settingsContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <AssessmentSettingsTab vm={settings} groups={vm.allGroups} />
        </ScrollView>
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
      <SelectSheet
        visible={vm.sheet === 'group'}
        title="Select group"
        options={vm.groupOptions}
        value={vm.group}
        onChange={vm.setGroup}
        onClose={vm.closeSheet}
      />
      <SelectSheet
        visible={vm.sheet === 'type'}
        title="Select type"
        options={vm.typeOptions}
        value={vm.type}
        onChange={vm.setType}
        onClose={vm.closeSheet}
      />

      <AssessmentSheet
        assessment={vm.viewingAssessment}
        marks={vm.viewingAssessment ? vm.marksOf(vm.viewingAssessment) : 0}
        groups={assessmentGroups}
        questions={assessmentQuestions}
        onClose={vm.closeAssessment}
        onDelete={vm.onDeleteAssessment}
      />
      <GroupSheet
        group={vm.viewingGroup}
        questions={groupQuestions}
        onClose={vm.closeGroup}
        onDelete={vm.onDeleteGroup}
      />
      <QuestionSheet
        question={vm.viewingQuestion}
        groupName={vm.viewingQuestion ? vm.groupName(vm.viewingQuestion.groupId) : ''}
        onClose={vm.closeQuestion}
        onDelete={vm.onDeleteQuestion}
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
  separator: { height: 12 },
  headerBlock: { gap: 12, marginBottom: 14 },
  padded: { paddingHorizontal: 0, gap: 10 },
  note: { fontSize: 12.5, lineHeight: 18, color: colors.textSecondary },

  tabs: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, gap: 8 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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

export default AssessmentScreen;
