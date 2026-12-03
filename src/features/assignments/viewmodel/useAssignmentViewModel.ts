import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { filterLabel, filterOptions } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { Assignment } from '../model/assignment.types';
import { errorText } from '../service/mappers';
import { AssignmentService } from '../service/assignmentService';
import { useServerList } from './useServerList';

const showError = (title: string, e: unknown) => AppAlert.show(title, errorText(e));

/** Tabs this screen can show. The server decides which of them appear (list response `tabs`). */
export type AssignmentTab = 'list' | 'settings';
const KNOWN_TABS: AssignmentTab[] = ['list', 'settings'];
const FALLBACK_TABS = [
  { key: 'list', label: 'List' },
  { key: 'settings', label: 'Settings' },
];

/** Assignment ViewModel: server list (search + filters), view details, delete, download document. */
export const useAssignmentViewModel = () => {
  const list = useServerList(AssignmentService.list);
  const { reload } = list;
  const detailApi = useApi(AssignmentService.detail);
  const { execute: loadDetail } = detailApi;

  const [sheet, setSheet] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [studentsOfId, setStudentsOfId] = useState<string | null>(null);
  const [tab, setTab] = useState<AssignmentTab>('list');

  // Students of the opened assignment come from the detail endpoint
  useEffect(() => {
    if (studentsOfId) {
      loadDetail(studentsOfId);
    }
  }, [studentsOfId, loadDetail]);

  const onDelete = useCallback(
    (a: Assignment) => {
      AppAlert.confirm({
        title: 'Delete assignment?',
        message: `${a.title} will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: async () => {
          setBusyId(a.id);
          try {
            const message = await AssignmentService.remove(a.id);
            setViewingId(null);
            await reload();
            AppAlert.show('Deleted', message, undefined, { tone: 'success' });
          } catch (e) {
            showError('Could not delete', e);
          } finally {
            setBusyId(null);
          }
        },
      });
    },
    [reload],
  );

  const onDownload = useCallback(async (a: Assignment) => {
    setBusyId(a.id);
    try {
      const { url, message } = await AssignmentService.download(a.id);
      if (url) {
        await Linking.openURL(url);
      }
      AppAlert.show('Download ready', message, undefined, { tone: 'success' });
    } catch (e) {
      showError('Could not download', e);
    } finally {
      setBusyId(null);
    }
  }, []);

  const tabs = (list.tabs?.length ? list.tabs : FALLBACK_TABS).filter(t =>
    KNOWN_TABS.includes(t.key as AssignmentTab),
  );
  const filters = list.filters;
  const valueOf = (key: string) => list.values[key] ?? 'all';

  return {
    assignments: list.items,
    total: list.total,
    stats: list.stats,
    capabilities: list.capabilities,
    isInitialLoading: list.initialLoading,
    errorMessage: list.errorMessage,
    refreshing: list.refreshing,
    onRefresh: list.onRefresh,
    onRetry: list.retry,
    onBack: NavigationService.goBack,

    search: list.search,
    setSearch: list.setSearch,
    filters: (filters ?? []).filter(f => f.type === 'select'),
    valueOf,
    labelOf: (key: string) => filterLabel(filters, key, valueOf(key)),
    optionsOf: (key: string) => filterOptions(filters, key),
    setFilter: list.setFilter,
    sheet,
    sheetTitle: filters?.find(f => f.key === sheet)?.label ?? '',
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters: list.hasFilters,
    clearFilters: list.clear,

    busyId,
    viewing: list.items.find(a => a.id === viewingId) ?? null,
    onView: (a: Assignment) => setViewingId(a.id),
    closeView: () => setViewingId(null),
    onDelete,
    onDownload,

    studentsOf: list.items.find(a => a.id === studentsOfId) ?? null,
    students: detailApi.data?.item.id === studentsOfId ? detailApi.data?.students ?? [] : [],
    studentsLoading: detailApi.loading,
    studentsError: detailApi.error?.message ?? null,
    onStudents: (a: Assignment) => setStudentsOfId(a.id),
    closeStudents: () => setStudentsOfId(null),

    tab,
    setTab: (t: AssignmentTab) => {
      if (t === 'settings') {
        // The settings picker lists every assignment, not the filtered ones
        list.clear();
      }
      setTab(t);
    },
    tabs,
    allAssignments: list.items,
  };
};
