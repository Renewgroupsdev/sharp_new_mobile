import React from 'react';
import { FlatList, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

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
import { LayersIcon } from '../../../shared/icons/ActionIcons';
import { HelpCircleIcon } from '../../../shared/icons/MenuIcons';
import { AssessmentTab, useAssessmentViewModel } from '../viewmodel/useAssessmentViewModel';
import { useAssessmentSettingsViewModel } from '../viewmodel/useAssessmentSettingsViewModel';
import { iconByName, toStatItems } from '../../assignments/view/serverUi';
import { AssessmentCard, GroupCard, QuestionCard } from './components/AssessmentCards';
import AssessmentSettingsTab from './components/AssessmentSettingsTab';
import { AssessmentSheet, GroupSheet, QuestionSheet } from './components/AssessmentSheets';

const AssessmentScreen = () => {
  const vm = useAssessmentViewModel();
  const settings = useAssessmentSettingsViewModel(vm.allAssessments, vm.capabilities.edit === true);
  const insets = useSafeAreaInsets();

  const searchBox = (placeholder: string) => (
    <SearchBar value={vm.search} onChange={vm.setSearch} placeholder={placeholder} />
  );

  const filterRow =
    vm.filters.length > 0 ? (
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
    ) : null;

  const header =
    vm.tab === 'list' ? (
      <View style={styles.headerBlock}>
        {vm.stats?.length ? <StatTiles items={toStatItems(vm.stats)} /> : null}
        <View style={styles.padded}>
          {searchBox('Search title, ID, course or module')}
          {filterRow}
        </View>
      </View>
    ) : vm.tab === 'groups' ? (
      <View style={[styles.headerBlock, styles.padded]}>
        <Text style={styles.note}>
          Question groups collect related questions. An assessment draws its questions from the groups chosen in its
          settings.
        </Text>
        {searchBox('Search question groups')}
        {filterRow}
      </View>
    ) : (
      <View style={[styles.headerBlock, styles.padded]}>
        {searchBox('Search questions')}
        {filterRow}
      </View>
    );

  const emptyText =
    vm.tab === 'groups' ? 'No question groups found.' : vm.tab === 'bank' ? 'No questions found.' : 'No assessments found.';
  const listProps = {
    ListHeaderComponent: header,
    ListEmptyComponent: <EmptyState Icon={HelpCircleIcon} text={emptyText} />,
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

  // Questions shown inside the sheets (the server sends them with the opened item)
  const detail = vm.assessmentDetail;
  const assessmentGroups = detail?.groups ?? [];
  const assessmentQuestions = detail?.questions ?? [];
  const groupQuestions = vm.groupQuestions;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Assessments" onBack={vm.onBack} />

      <PillTabs
        tabs={vm.tabs.map(t => ({
          key: t.key as AssessmentTab,
          label: t.label,
          count: t.count,
          Icon: t.key === 'groups' ? LayersIcon : undefined,
        }))}
        value={vm.tab}
        onChange={vm.setTab}
      />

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
              marks={item.marks}
              questions={item.questions}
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
              groupName={item.groupName}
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
          <AssessmentSettingsTab vm={settings} />
        </ScrollView>
      )}

      <SelectSheet
        visible={vm.sheet !== null}
        title={vm.sheetTitle ? `Select ${vm.sheetTitle.toLowerCase()}` : ''}
        options={vm.sheet ? vm.optionsOf(vm.sheet) : []}
        value={vm.sheet ? vm.valueOf(vm.sheet) : 'all'}
        onChange={v => vm.sheet && vm.setFilter(vm.sheet, v)}
        onClose={vm.closeSheet}
      />

      <AssessmentSheet
        assessment={vm.viewingAssessment}
        marks={vm.viewingAssessment?.marks ?? 0}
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
        groupName={vm.viewingQuestion?.groupName ?? ''}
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

  filterRow: { flexDirection: 'row', gap: 10 },
});

export default AssessmentScreen;
