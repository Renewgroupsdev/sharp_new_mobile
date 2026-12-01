import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { InstituteService } from '../../institutes/service/instituteService';
import { Batch, BatchStatus, STATUS_FILTER_OPTIONS, STATUS_LABEL } from '../model/batch.types';
import { BatchService } from '../service/batchService';

export type StatusFilter = BatchStatus | 'all';
export type FormState = { mode: 'add' } | { mode: 'edit'; batch: Batch } | null;

/**
 * Batch Management ViewModel: loads batches (plus the institutes and courses the form and
 * details need), search + status filter, stats and row actions. Every number is computed
 * from the loaded data, so it stays correct when the mock service becomes the real API.
 */
export const useBatchManagementViewModel = () => {
  const listApi = useApi(BatchService.list);
  const institutesApi = useApi(InstituteService.list);
  const coursesApi = useApi(BatchService.courses);
  const { execute, data, loading, error } = listApi;
  const { execute: loadInstitutes } = institutesApi;
  const { execute: loadCourses } = coursesApi;

  // Local copy so add / edit / delete update the list instantly
  const [items, setItems] = useState<Batch[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [statusSheet, setStatusSheet] = useState(false);

  const [form, setForm] = useState<FormState>(null);
  const [viewing, setViewing] = useState<Batch | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    execute();
    loadInstitutes();
    loadCourses();
  }, [execute, loadInstitutes, loadCourses]);

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([execute(), loadInstitutes(), loadCourses()]);
    setRefreshing(false);
  }, [execute, loadInstitutes, loadCourses]);

  const institutes = useMemo(() => institutesApi.data ?? [], [institutesApi.data]);
  const courses = useMemo(() => coursesApi.data ?? [], [coursesApi.data]);

  // ---- Stats (always for ALL batches, not the filtered list) ----
  const stats = useMemo(
    () => ({
      batches: items.length,
      inProgress: items.filter(b => b.status === 'in_progress').length,
      upcoming: items.filter(b => b.status === 'upcoming').length,
      seats: items.reduce((sum, b) => sum + b.seats, 0),
    }),
    [items],
  );

  // ---- Filtered list ----
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(b => {
      if (status !== 'all' && b.status !== status) {
        return false;
      }
      if (!q) {
        return true;
      }
      const names =
        b.instituteIds.length === 0
          ? ['all institutes']
          : institutes.filter(i => b.instituteIds.includes(i.id)).map(i => i.name.toLowerCase());
      return b.name.toLowerCase().includes(q) || b.id === q || names.some(n => n.includes(q));
    });
  }, [items, search, status, institutes]);

  const hasFilters = search.trim() !== '' || status !== 'all';

  const clearFilters = useCallback(() => {
    setSearch('');
    setStatus('all');
  }, []);

  // ---- Row actions ----
  const onAdd = useCallback(() => setForm({ mode: 'add' }), []);
  const onView = useCallback((b: Batch) => setViewing(b), []);
  const onEdit = useCallback((b: Batch) => {
    setViewing(null);
    setForm({ mode: 'edit', batch: b });
  }, []);

  const onSaved = useCallback((saved: Batch, mode: 'add' | 'edit') => {
    setItems(list => (mode === 'add' ? [saved, ...list] : list.map(x => (x.id === saved.id ? saved : x))));
    setForm(null);
    AppAlert.show(
      mode === 'add' ? 'Batch created' : 'Changes saved',
      mode === 'add' ? `${saved.name} was added.` : `${saved.name} was updated.`,
      undefined,
      { tone: 'success' },
    );
  }, []);

  const onDelete = useCallback((b: Batch) => {
    setViewing(null);
    AppAlert.confirm({
      title: 'Delete batch?',
      message:
        b.students > 0
          ? `${b.name} will be removed and its ${b.students} assigned students will be unassigned.`
          : `${b.name} will be removed permanently.`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        setBusyId(b.id);
        try {
          await BatchService.remove(b.id);
          setItems(list => list.filter(x => x.id !== b.id));
        } catch (e) {
          AppAlert.show('Could not delete', toApiError(e).message);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  return {
    // list
    batches: filtered,
    allBatches: items,
    totalCount: items.length,
    stats,
    institutes,
    courses,
    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    onRetry: listApi.retry,

    // filters
    search,
    setSearch,
    status,
    setStatus: (v: string) => setStatus(v as StatusFilter),
    statusLabel: status === 'all' ? 'All status' : STATUS_LABEL[status],
    statusOptions: [{ value: 'all', label: 'All status' }, ...STATUS_FILTER_OPTIONS],
    statusSheet,
    openStatusSheet: () => setStatusSheet(true),
    closeStatusSheet: () => setStatusSheet(false),
    hasFilters,
    clearFilters,

    // actions
    busyId,
    viewing,
    closeView: () => setViewing(null),
    form,
    closeForm: () => setForm(null),
    onAdd,
    onView,
    onEdit,
    onSaved,
    onDelete,
    onBack: NavigationService.goBack,
  };
};
