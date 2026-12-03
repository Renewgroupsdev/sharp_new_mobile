import { useCallback, useEffect, useMemo, useState } from 'react';

import { TabDef, fieldErrors, filterLabel, filterOptions, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import {
  AttemptDetail,
  SubmissionKind,
  SubmissionQuery,
} from '../model/submission.types';
import { SubmissionService } from '../service/submissionService';

const SEARCH_DELAY = 350;
const KINDS: SubmissionKind[] = ['quiz', 'assessment', 'assignment'];

/** Only used if the server sends no tabs at all */
const FALLBACK_TABS: TabDef[] = [
  { key: 'quiz', label: 'Quizzes' },
  { key: 'assessment', label: 'Assessments' },
  { key: 'assignment', label: 'Assignments' },
];

/**
 * Submissions ViewModel: Quizzes / Assessments (students with attempts) and Assignments.
 * Rows, stats, filters, tabs and counts all come from the server; search and filters are
 * sent as query params and the list is loaded again.
 */
export const useSubmissionViewModel = () => {
  const attemptsApi = useApi(SubmissionService.listAttempts);
  const assignApi = useApi(SubmissionService.listAssignments);
  const detailApi = useApi(SubmissionService.getAttempt);
  const { execute: loadAttempts } = attemptsApi;
  const { execute: loadAssign } = assignApi;
  const { execute: loadDetail, reset: resetDetail } = detailApi;

  const [kind, setKind] = useState<SubmissionKind>('quiz');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [sheet, setSheet] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tabs, setTabs] = useState<TabDef[]>([]);

  const [openRows, setOpenRows] = useState<string[]>([]);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [marked, setMarked] = useState<AttemptDetail | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), SEARCH_DELAY);
    return () => clearTimeout(t);
  }, [search]);

  const query = useMemo<SubmissionQuery>(
    () => ({ search: debouncedSearch, filters: filterValues }),
    [debouncedSearch, filterValues],
  );

  const reload = useCallback(
    () => (kind === 'assignment' ? loadAssign(query) : loadAttempts(kind, query)),
    [kind, query, loadAssign, loadAttempts],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const attemptList = attemptsApi.data && attemptsApi.data.kind === kind ? attemptsApi.data : null;
  const assignList = kind === 'assignment' ? assignApi.data : null;
  const list = kind === 'assignment' ? assignList : attemptList;

  useEffect(() => {
    if (list && list.tabs.length > 0) {
      setTabs(list.tabs);
    }
  }, [list]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  const changeKind = useCallback((k: SubmissionKind) => {
    setKind(k);
    setSearch('');
    setDebouncedSearch('');
    setFilterValues({});
    setOpenRows([]);
  }, []);

  const setFilter = useCallback((key: string, value: string) => {
    setFilterValues(v => ({ ...v, [key]: value }));
  }, []);

  const toggleRow = useCallback(
    (id: string) => setOpenRows(o => (o.includes(id) ? o.filter(x => x !== id) : [...o, id])),
    [],
  );

  const openAttempt = useCallback(
    (_rowId: string, attemptId: string) => {
      setMarked(null);
      setViewingId(attemptId);
      loadDetail(attemptId);
    },
    [loadDetail],
  );

  const closeAttempt = useCallback(() => {
    setViewingId(null);
    setMarked(null);
    resetDetail();
  }, [resetDetail]);

  const detail = [marked, detailApi.data].find(d => d && d.id === viewingId) ?? null;

  /** Saves marks + feedback for one long answer. Returns true when saved. */
  const markAnswer = useCallback(
    async (answerId: string, marks: number, feedback: string) => {
      if (!viewingId) {
        return false;
      }
      setSaving(true);
      try {
        const res = await SubmissionService.markAnswer(viewingId, answerId, marks, feedback);
        setMarked(res.attempt);
        AppAlert.show('Marks saved', res.message, undefined, { tone: 'success' });
        reload();
        return true;
      } catch (e) {
        AppAlert.show('Could not save marks', fieldErrors(e).marks || toApiError(e).message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [viewingId, reload],
  );

  const filters = list?.filters ?? [];
  const filterButtons = filters.map(f => {
    const value = filterValues[f.key] ?? 'all';
    return {
      key: f.key,
      icon: f.icon,
      label: filterLabel(filters, f.key, value),
      active: value !== 'all',
    };
  });
  const sheetFilter = filters.find(f => f.key === sheet);

  const loading = kind === 'assignment' ? assignApi.loading : attemptsApi.loading;
  const failed = kind === 'assignment' ? assignApi.error : attemptsApi.error;

  const shownTabs = (tabs.length > 0 ? tabs : FALLBACK_TABS).filter(t =>
    KINDS.includes(t.key as SubmissionKind),
  );

  return {
    kind,
    setKind: changeKind,
    tabs: shownTabs.map(t => ({ key: t.key as SubmissionKind, label: t.label, count: t.count })),
    isInitialLoading: loading && !refreshing && !list,
    errorMessage: !list && failed ? failed.message : null,
    refreshing,
    onRefresh,
    onRetry: onRefresh,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    stats: list?.stats ?? [],
    capabilities: list?.capabilities ?? {},
    filterButtons,
    filterValue: (key: string) => filterValues[key] ?? 'all',
    setFilter,
    sheet,
    sheetTitle: sheetFilter ? `Select ${sheetFilter.label.toLowerCase()}` : '',
    sheetOptions: sheet ? filterOptions(filters, sheet) : [],
    openSheet: (key: string) => setSheet(key),
    closeSheet: () => setSheet(null),

    students: attemptList?.items ?? [],
    assignments: assignList?.items ?? [],

    openRows,
    toggleRow,
    attemptOpen: viewingId !== null,
    attempt: detail,
    attemptLoading: viewingId !== null && !detail && detailApi.loading,
    attemptError: viewingId !== null && !detail && detailApi.error ? detailApi.error.message : null,
    openAttempt,
    closeAttempt,
    markAnswer,
    saving,
  };
};
