import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { batchesForInstitute } from '../../batches/model/batch.types';
import { BatchService } from '../../batches/service/batchService';
import { Institute, InstituteStatus } from '../model/institute.types';
import { InstituteService } from '../service/instituteService';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export type StatusFilter = InstituteStatus | 'all';
export type FilterSheet = 'status' | 'city' | null;
export type FormState = { mode: 'add' } | { mode: 'edit'; institute: Institute } | null;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Institute Management ViewModel: loads institutes, search + filters, stats and row actions.
 * Every number and every filter option is computed from the loaded data, so it stays
 * correct when the mock service is replaced by the real API.
 */
export const useInstituteManagementViewModel = () => {
  const listApi = useApi(InstituteService.list);
  const batchesApi = useApi(BatchService.list);
  const { execute, data, loading, error } = listApi;
  const { execute: loadBatches } = batchesApi;

  // Local copy so add / edit / delete update the list instantly
  const [items, setItems] = useState<Institute[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [city, setCity] = useState('all');
  const [sheet, setSheet] = useState<FilterSheet>(null);

  const [form, setForm] = useState<FormState>(null);
  const [viewing, setViewing] = useState<Institute | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    execute();
    loadBatches();
  }, [execute, loadBatches]);

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([execute(), loadBatches()]);
    setRefreshing(false);
  }, [execute, loadBatches]);

  /** Batches the institute being viewed takes part in (shown in its details sheet) */
  const viewingBatches = useMemo(
    () => (viewing ? batchesForInstitute(batchesApi.data ?? [], viewing.id) : []),
    [viewing, batchesApi.data],
  );

  // ---- Stats (always for ALL institutes, not the filtered list) ----
  const cities = useMemo(
    () => Array.from(new Set(items.map(i => i.city.trim()).filter(Boolean))).sort(),
    [items],
  );

  const stats = useMemo(
    () => ({
      institutes: items.length,
      active: items.filter(i => i.status === 'active').length,
      students: items.reduce((sum, i) => sum + i.students, 0),
      cities: cities.length,
    }),
    [items, cities],
  );

  // ---- Filtered list ----
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(i => {
      if (status !== 'all' && i.status !== status) {
        return false;
      }
      if (city !== 'all' && i.city !== city) {
        return false;
      }
      if (!q) {
        return true;
      }
      return [i.name, i.code, i.city, i.principal, i.phone, i.email].some(f =>
        f.toLowerCase().includes(q),
      );
    });
  }, [items, search, status, city]);

  const hasFilters = search.trim() !== '' || status !== 'all' || city !== 'all';

  const clearFilters = useCallback(() => {
    setSearch('');
    setStatus('all');
    setCity('all');
  }, []);

  // ---- Row actions ----
  const onAdd = useCallback(() => setForm({ mode: 'add' }), []);
  const onView = useCallback((i: Institute) => setViewing(i), []);
  const onEdit = useCallback((i: Institute) => {
    setViewing(null);
    setForm({ mode: 'edit', institute: i });
  }, []);

  const onSaved = useCallback((saved: Institute, mode: 'add' | 'edit') => {
    setItems(list => (mode === 'add' ? [saved, ...list] : list.map(x => (x.id === saved.id ? saved : x))));
    setForm(null);
    AppAlert.show(
      mode === 'add' ? 'Institute created' : 'Changes saved',
      mode === 'add'
        ? `${saved.name} was added with code ${saved.code}. Student IDs will use this code.`
        : `${saved.name} was updated.`,
      undefined,
      { tone: 'success' },
    );
  }, []);

  const onDelete = useCallback((i: Institute) => {
    AppAlert.confirm({
      title: 'Delete institute?',
      message: `${i.name} (${i.code}) will be removed permanently.`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        setBusyId(i.id);
        try {
          await InstituteService.remove(i.id);
          setItems(list => list.filter(x => x.id !== i.id));
        } catch (e) {
          showError('Could not delete', e);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  // ---- Filter labels / options ----
  const statusLabel =
    status === 'all' ? 'All status' : STATUS_OPTIONS.find(s => s.value === status)?.label ?? 'Status';
  const cityLabel = city === 'all' ? 'All cities' : city;

  return {
    // list
    institutes: filtered,
    allInstitutes: items,
    totalCount: items.length,
    stats,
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
    statusLabel,
    statusOptions: [{ value: 'all', label: 'All status' }, ...STATUS_OPTIONS],
    city,
    setCity,
    cityLabel,
    cityOptions: [{ value: 'all', label: 'All cities' }, ...cities.map(c => ({ value: c, label: c }))],
    cities,
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    // actions
    busyId,
    viewing,
    viewingBatches,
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
