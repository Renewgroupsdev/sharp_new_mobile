import { useCallback, useState } from 'react';

import { filterLabel, filterOptions, toApiError } from '../../../core/api';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { useServerList } from '../../assignments/viewmodel/useServerList';
import { Batch } from '../model/batch.types';
import { BatchService } from '../service/batchService';

export type FormState = { mode: 'add' } | { mode: 'edit'; batch: Batch } | null;

/**
 * Batch Management ViewModel: server list (search + status / institute / course filters),
 * stats, capabilities and per-row actions all come from the API.
 */
export const useBatchManagementViewModel = () => {
  const list = useServerList(BatchService.query);
  const { reload } = list;

  const [sheet, setSheet] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const onAdd = useCallback(() => setForm({ mode: 'add' }), []);
  const onView = useCallback((b: Batch) => setViewingId(b.id), []);
  const onEdit = useCallback((b: Batch) => {
    setViewingId(null);
    setForm({ mode: 'edit', batch: b });
  }, []);

  const onSaved = useCallback(
    (saved: Batch, mode: 'add' | 'edit', message: string) => {
      setForm(null);
      reload();
      AppAlert.show(
        mode === 'add' ? 'Batch created' : 'Changes saved',
        message ||
          (mode === 'add'
            ? `${saved.name} was added.`
            : `${saved.name} was updated.`),
        undefined,
        { tone: 'success' },
      );
    },
    [reload],
  );

  const onDelete = useCallback(
    (b: Batch) => {
      setViewingId(null);
      AppAlert.confirm({
        title: 'Delete batch?',
        message: `${b.name} will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: async () => {
          setBusyId(b.id);
          try {
            await BatchService.remove(b.id);
            await reload();
          } catch (e) {
            AppAlert.show('Could not delete', toApiError(e).message);
          } finally {
            setBusyId(null);
          }
        },
      });
    },
    [reload],
  );

  const filters = list.filters;
  const valueOf = (key: string) => list.values[key] ?? 'all';

  return {
    // list
    batches: list.items,
    totalCount: list.total,
    stats: list.stats,
    capabilities: list.capabilities,
    isInitialLoading: list.initialLoading,
    errorMessage: list.errorMessage,
    refreshing: list.refreshing,
    onRefresh: list.onRefresh,
    onRetry: list.retry,

    // filters (built by the server)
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

    // actions
    busyId,
    viewing: list.items.find(b => b.id === viewingId) ?? null,
    closeView: () => setViewingId(null),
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
