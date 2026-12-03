import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { Assignment, AssignmentStatus, STATUS_OPTIONS } from '../model/assignment.types';
import { AssignmentService } from '../service/assignmentService';

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/** Assignment ViewModel: list, search + filters, stats, view details, delete, download document. */
export const useAssignmentViewModel = () => {
  const listApi = useApi(AssignmentService.list);
  const { execute, data, loading, error } = listApi;

  const [items, setItems] = useState<Assignment[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AssignmentStatus | 'all'>('all');
  const [course, setCourse] = useState('all');
  const [sheet, setSheet] = useState<'status' | 'course' | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [studentsOfId, setStudentsOfId] = useState<string | null>(null);
  const [tab, setTab] = useState<'list' | 'settings'>('list');

  useEffect(() => {
    execute();
  }, [execute]);

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await execute();
    setRefreshing(false);
  }, [execute]);

  const courses = useMemo(() => Array.from(new Set(items.map(a => a.course))).sort(), [items]);

  const stats = useMemo(
    () => ({
      total: items.length,
      published: items.filter(a => a.status === 'published').length,
      draft: items.filter(a => a.status === 'draft').length,
      closed: items.filter(a => a.status === 'closed').length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(a => {
      if (status !== 'all' && a.status !== status) {
        return false;
      }
      if (course !== 'all' && a.course !== course) {
        return false;
      }
      return !q || [a.title, a.id, a.course, a.module, a.topic].some(f => f.toLowerCase().includes(q));
    });
  }, [items, search, status, course]);

  const hasFilters = search.trim() !== '' || status !== 'all' || course !== 'all';
  const clearFilters = useCallback(() => {
    setSearch('');
    setStatus('all');
    setCourse('all');
  }, []);

  const onDelete = useCallback((a: Assignment) => {
    AppAlert.confirm({
      title: 'Delete assignment?',
      message: `${a.title} will be removed permanently.`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        setBusyId(a.id);
        try {
          await AssignmentService.remove(a.id);
          setItems(list => list.filter(x => x.id !== a.id));
          setViewingId(null);
        } catch (e) {
          showError('Could not delete', e);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  const onDownload = useCallback(async (a: Assignment) => {
    setBusyId(a.id);
    try {
      const { fileName } = await AssignmentService.download(a.id);
      AppAlert.show('Download ready', `${fileName} is ready.`, undefined, { tone: 'success' });
    } catch (e) {
      showError('Could not download', e);
    } finally {
      setBusyId(null);
    }
  }, []);

  return {
    assignments: filtered,
    totalCount: items.length,
    stats,
    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    onRetry: listApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    status,
    setStatus: (v: string) => setStatus(v as AssignmentStatus | 'all'),
    statusLabel: STATUS_OPTIONS.find(s => s.value === status)?.label ?? 'Status',
    statusOptions: STATUS_OPTIONS,
    course,
    setCourse,
    courseLabel: course === 'all' ? 'All courses' : course,
    courseOptions: [{ value: 'all', label: 'All courses' }, ...courses.map(c => ({ value: c, label: c }))],
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    busyId,
    viewing: items.find(a => a.id === viewingId) ?? null,
    onView: (a: Assignment) => setViewingId(a.id),
    closeView: () => setViewingId(null),
    onDelete,
    onDownload,

    studentsOf: items.find(a => a.id === studentsOfId) ?? null,
    onStudents: (a: Assignment) => setStudentsOfId(a.id),
    closeStudents: () => setStudentsOfId(null),

    tab,
    setTab,
    allAssignments: items,
  };
};
