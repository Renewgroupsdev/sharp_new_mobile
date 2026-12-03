import { ComponentType, useCallback, useEffect, useMemo, useState } from 'react';

import { filterLabel, filterOptions, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { AppAlert } from '../../../shared/alert';
import { StatItem } from '../../../shared/components';
import { FilterIcon } from '../../../shared/icons/ActionIcons';
import { IconProps } from '../../../shared/icons/HeaderIcons';
import { MENU_ICONS, iconFor } from '../../dashboard/model/roleMenus';
import { ManagedUser } from '../model/user.types';
import { UserService } from '../service/userService';

export type FormState = { mode: 'add' } | { mode: 'edit'; user: ManagedUser } | null;

const SEARCH_DELAY = 350;

const showError = (e: unknown) => AppAlert.show('Something went wrong', toApiError(e).message);

/**
 * User Management ViewModel: loads users from the API, sends search + filters as query params
 * (the server answers with rows, stats, filter options, tabs and capabilities) and runs every row action.
 */
export const useUserManagementViewModel = () => {
  const listApi = useApi(UserService.query);
  const { execute, data, loading, error } = listApi;

  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  /** Chosen value per filter key ("all" = no filter) */
  const [values, setValues] = useState<Record<string, string>>({});
  const [sheet, setSheet] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Debounce typing, then reload
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), SEARCH_DELAY);
    return () => clearTimeout(t);
  }, [search]);

  // Any change of search or filters asks the server again
  useEffect(() => {
    execute({ search: debouncedSearch, filters: values });
  }, [execute, debouncedSearch, values]);

  const reload = useCallback(
    () => execute({ search: debouncedSearch, filters: values }),
    [execute, debouncedSearch, values],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  const users = data?.users ?? [];
  const filters = data?.filters;

  const setFilter = useCallback((key: string, value: string) => {
    setValues(v => ({ ...v, [key]: value, ...(key === 'institute' ? { batch: 'all' } : {}) }));
  }, []);

  const roleValue = values.role ?? 'all';

  // Role strip: server tabs when sent, else the options of the `role` filter
  const roleChips = useMemo(() => {
    if (data?.tabs.length) {
      return data.tabs.map(t => ({ value: t.key, label: t.label, count: t.count ?? null }));
    }
    return (filters?.find(f => f.key === 'role')?.options ?? []).map(o => ({
      value: o.value,
      label: o.label,
      count: o.count ?? null,
    }));
  }, [data, filters]);

  const stats: StatItem[] = useMemo(
    () =>
      (data?.stats ?? []).map(s => ({
        key: s.key,
        Icon: iconFor(s.icon),
        label: s.label,
        value: s.value,
        filled: s.filled,
      })),
    [data],
  );

  // Dropdown filters (everything except the role strip)
  const filterButtons = useMemo(
    () =>
      (filters ?? [])
        .filter(f => f.key !== 'role' && f.type === 'select')
        .map(f => {
          const value = values[f.key] ?? 'all';
          const Icon: ComponentType<IconProps> = (f.icon && MENU_ICONS[f.icon]) || FilterIcon;
          return {
            key: f.key,
            title: f.label,
            Icon,
            value,
            active: value !== 'all' && value !== '',
            text: filterLabel(filters, f.key, value),
            options: filterOptions(filters, f.key),
          };
        }),
    [filters, values],
  );

  const hasFilters = search.trim() !== '' || Object.values(values).some(v => v && v !== 'all');

  const clearFilters = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setValues({});
  }, []);

  // ---- Row actions ----
  const onView = useCallback(
    (u: ManagedUser) => NavigationService.navigate(Routes.UserProfile, { userId: u.id }),
    [],
  );
  const onAdd = useCallback(() => setForm({ mode: 'add' }), []);
  const onEdit = useCallback((u: ManagedUser) => setForm({ mode: 'edit', user: u }), []);
  const closeForm = useCallback(() => setForm(null), []);

  const onSaved = useCallback(
    (u: ManagedUser, mode: 'add' | 'edit', message: string) => {
      setForm(null);
      reload();
      AppAlert.show(
        mode === 'add' ? 'User created' : 'Changes saved',
        message || (mode === 'add' ? `${u.name} was added.` : `${u.name}'s details were updated.`),
        undefined,
        { tone: 'success' },
      );
    },
    [reload],
  );

  const onResetPassword = useCallback((u: ManagedUser) => {
    AppAlert.confirm({
      title: 'Reset password?',
      message: `${u.name} will need the new temporary password to sign in.`,
      confirmText: 'Reset',
      tone: 'warning',
      onConfirm: async () => {
        setBusyId(u.id);
        try {
          const r = await UserService.resetPassword(u.id);
          const lines = [r.message];
          if (r.password) {
            lines.push(`Temporary password for ${u.name}:\n${r.password}`);
          }
          if (r.sentTo) {
            lines.push(`Sent to ${r.sentTo}.`);
          }
          AppAlert.show('Password reset', lines.filter(Boolean).join('\n\n'), undefined, {
            tone: 'success',
          });
        } catch (e) {
          showError(e);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  const onToggleStatus = useCallback(
    (u: ManagedUser) => {
      const suspending = u.status !== 'suspended';
      AppAlert.confirm({
        title: suspending ? 'Suspend user?' : 'Activate user?',
        message: suspending
          ? `${u.name} will not be able to sign in until activated again.`
          : `${u.name} will be able to sign in again.`,
        confirmText: suspending ? 'Suspend' : 'Activate',
        tone: suspending ? 'warning' : 'info',
        onConfirm: async () => {
          setBusyId(u.id);
          try {
            const r = await UserService.setStatus(u.id, suspending ? 'suspended' : 'active');
            await reload();
            AppAlert.show(suspending ? 'User suspended' : 'User activated', r.message, undefined, {
              tone: 'success',
            });
          } catch (e) {
            showError(e);
          } finally {
            setBusyId(null);
          }
        },
      });
    },
    [reload],
  );

  const onDelete = useCallback(
    (u: ManagedUser) => {
      AppAlert.confirm({
        title: 'Delete user?',
        message: `${u.name} (${u.code}) will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: async () => {
          setBusyId(u.id);
          try {
            const message = await UserService.remove(u.id);
            await reload();
            AppAlert.show('User deleted', message, undefined, { tone: 'success' });
          } catch (e) {
            // 409: the server says why the user cannot be removed
            showError(e);
          } finally {
            setBusyId(null);
          }
        },
      });
    },
    [reload],
  );

  return {
    // list
    users,
    totalCount: data?.total ?? users.length,
    stats,
    canCreate: data?.capabilities.create === true,
    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    onRetry: listApi.retry,

    // filters
    search,
    setSearch,
    roleValue,
    setRole: (v: string) => setFilter('role', v),
    roleChips,
    filterButtons,
    setFilter,
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    // actions
    busyId,
    form,
    onAdd,
    onEdit,
    closeForm,
    onSaved,
    onView,
    onResetPassword,
    onToggleStatus,
    onDelete,
    onBack: NavigationService.goBack,
  };
};
