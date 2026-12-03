import { useCallback, useEffect, useMemo, useState } from 'react';

import { cleanParams } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { ListParams, ListResult } from '../model/common.types';

/** Returns `value` after it stayed the same for `ms` milliseconds (search boxes) */
export function useDebouncedValue<T>(value: T, ms = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

/**
 * One server-driven list: search (debounced) and filter values are sent as query params and the
 * list reloads. Stats, filters, tabs and capabilities come back with the list.
 * `enabled` = false pauses loading (for tabs that are not open).
 */
export function useServerList<T>(
  fetcher: (signal: AbortSignal, params: ListParams) => Promise<ListResult<T>>,
  enabled = true,
) {
  const api = useApi(fetcher);
  const { execute, data, loading, error } = api;

  const [search, setSearch] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 350);

  const params = useMemo<ListParams>(
    () => cleanParams({ search: debouncedSearch.trim(), ...values }) as ListParams,
    [debouncedSearch, values],
  );

  useEffect(() => {
    if (enabled) {
      execute(params);
    }
  }, [enabled, params, execute]);

  const reload = useCallback(() => execute(params), [execute, params]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await execute(params);
    setRefreshing(false);
  }, [execute, params]);

  const setFilter = useCallback((key: string, value: string) => {
    setValues(v => ({ ...v, [key]: value }));
  }, []);

  const clear = useCallback(() => {
    setSearch('');
    setValues({});
  }, []);

  const items = useMemo(() => data?.items ?? [], [data]);
  const hasFilters = search.trim() !== '' || Object.values(values).some(v => v && v !== 'all');

  return {
    items,
    total: data?.total ?? items.length,
    stats: data?.stats,
    filters: data?.filters,
    tabs: data?.tabs,
    capabilities: data?.capabilities ?? {},
    loaded: !!data,
    initialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    retry: api.retry,
    reload,
    search,
    setSearch,
    values,
    setFilter,
    hasFilters,
    clear,
  };
}
