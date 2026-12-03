import { useCallback, useEffect, useState } from 'react';

import { filterLabel, filterOptions, TabDef } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { useServerList } from '../../assignments/viewmodel/useServerList';
import { errorText } from '../../assignments/service/mappers';
import { Assessment, GroupSummary, Question } from '../model/assessment.types';
import { AssessmentService } from '../service/assessmentService';

export type AssessmentTab = 'list' | 'groups' | 'bank' | 'settings';

const KNOWN_TABS: AssessmentTab[] = ['list', 'groups', 'bank', 'settings'];
/** Used only when the server sent no `tabs` */
const FALLBACK_TABS: TabDef[] = [
  { key: 'list', label: 'List' },
  { key: 'settings', label: 'Settings' },
];

const showError = (title: string, e: unknown) => AppAlert.show(title, errorText(e));

/**
 * Assessment ViewModel: List / Groups / Bank tabs (view + delete). Stats, filters, tabs, counts,
 * marks, question counts and row buttons all come from the server; search and filters are sent as
 * query params and the list reloads.
 */
export const useAssessmentViewModel = () => {
  const [tab, setTab] = useState<AssessmentTab>('list');

  const list = useServerList(AssessmentService.listAssessments, tab === 'list' || tab === 'settings');
  const groups = useServerList(AssessmentService.listGroups, tab === 'groups');
  const bank = useServerList(AssessmentService.listQuestions, tab === 'bank');
  const active = tab === 'groups' ? groups : tab === 'bank' ? bank : list;

  const detailApi = useApi(AssessmentService.getAssessment);
  const groupQuestionsApi = useApi(AssessmentService.listQuestions);
  const { execute: loadDetail } = detailApi;
  const { execute: loadGroupQuestions } = groupQuestionsApi;

  const [sheet, setSheet] = useState<string | null>(null);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (assessmentId) {
      loadDetail(assessmentId);
    }
  }, [assessmentId, loadDetail]);

  useEffect(() => {
    if (groupId) {
      loadGroupQuestions({ group: groupId });
    }
  }, [groupId, loadGroupQuestions]);

  const changeTab = useCallback(
    (t: AssessmentTab) => {
      if (t === 'settings') {
        // The settings picker lists every assessment, not the filtered ones
        list.clear();
      }
      setTab(t);
    },
    [list],
  );

  // ---- Delete ----
  const run = useCallback(async (id: string, errorTitle: string, task: () => Promise<string>) => {
    setBusyId(id);
    try {
      const message = await task();
      AppAlert.show('Deleted', message, undefined, { tone: 'success' });
    } catch (e) {
      showError(errorTitle, e);
    } finally {
      setBusyId(null);
    }
  }, []);

  const { reload: reloadList } = list;
  const { reload: reloadGroups } = groups;
  const { reload: reloadBank } = bank;

  const onDeleteAssessment = useCallback(
    (a: Assessment) =>
      AppAlert.confirm({
        title: 'Delete assessment?',
        message: `${a.title} will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(a.id, 'Could not delete', async () => {
            const message = await AssessmentService.removeAssessment(a.id);
            setAssessmentId(null);
            await reloadList();
            return message;
          }),
      }),
    [run, reloadList],
  );

  const onDeleteGroup = useCallback(
    (g: GroupSummary) =>
      AppAlert.confirm({
        title: 'Delete question group?',
        message: `${g.name} and its ${g.questions} question${g.questions === 1 ? '' : 's'} will be removed.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(g.id, 'Could not delete', async () => {
            const message = await AssessmentService.removeGroup(g.id);
            setGroupId(null);
            await reloadGroups();
            return message;
          }),
      }),
    [run, reloadGroups],
  );

  const onDeleteQuestion = useCallback(
    (qn: Question) =>
      AppAlert.confirm({
        title: 'Delete question?',
        message: `"${qn.text}" will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(qn.id, 'Could not delete', async () => {
            const message = await AssessmentService.removeQuestion(qn.id);
            setQuestionId(null);
            await reloadBank();
            return message;
          }),
      }),
    [run, reloadBank],
  );

  const filters = (active.filters ?? []).filter(f => f.type === 'select');
  const valueOf = (key: string) => active.values[key] ?? 'all';

  const tabs: TabDef[] = (list.tabs?.length ? list.tabs : FALLBACK_TABS).filter(t =>
    KNOWN_TABS.includes(t.key as AssessmentTab),
  );

  const viewingAssessment = list.items.find(a => a.id === assessmentId) ?? null;
  const viewingGroup = groups.items.find(g => g.id === groupId) ?? null;

  return {
    tab,
    setTab: changeTab,
    tabs,
    stats: list.stats,
    capabilities: list.capabilities,
    isInitialLoading: active.initialLoading,
    errorMessage: active.errorMessage,
    refreshing: active.refreshing,
    onRefresh: active.onRefresh,
    onRetry: active.retry,
    onBack: NavigationService.goBack,

    search: active.search,
    setSearch: active.setSearch,
    total: active.total,
    assessments: list.items,
    allAssessments: list.items,
    groups: groups.items,
    questions: bank.items,

    filters,
    valueOf,
    labelOf: (key: string) => filterLabel(active.filters, key, valueOf(key)),
    optionsOf: (key: string) => filterOptions(active.filters, key),
    setFilter: active.setFilter,
    sheet,
    sheetTitle: filters.find(f => f.key === sheet)?.label ?? '',
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters: active.hasFilters,
    clearFilters: active.clear,

    busyId,
    viewingAssessment,
    viewingGroup,
    viewingQuestion: bank.items.find(x => x.id === questionId) ?? null,
    /** Groups and questions of the opened assessment (detail endpoint) */
    assessmentDetail: detailApi.data?.item.id === assessmentId ? detailApi.data : null,
    assessmentLoading: detailApi.loading,
    groupQuestions: groupQuestionsApi.data?.items ?? [],
    groupQuestionsLoading: groupQuestionsApi.loading,
    onViewAssessment: (a: Assessment) => setAssessmentId(a.id),
    onViewGroup: (g: GroupSummary) => setGroupId(g.id),
    onViewQuestion: (x: Question) => setQuestionId(x.id),
    closeAssessment: () => setAssessmentId(null),
    closeGroup: () => setGroupId(null),
    closeQuestion: () => setQuestionId(null),
    onDeleteAssessment,
    onDeleteGroup,
    onDeleteQuestion,
  };
};
