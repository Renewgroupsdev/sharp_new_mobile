import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { ManagedUser, ROLES, STATUSES, UserRole, UserStatus } from '../model/user.types';
import { INSTITUTES, UserService } from '../service/userService';

export type RoleFilter = UserRole | 'all';
export type StatusFilter = UserStatus | 'all';
export type FilterSheet = 'status' | 'institute' | null;
export type FormState = { mode: 'add' } | { mode: 'edit'; user: ManagedUser } | null;

const showError = (e: unknown) => AppAlert.show('Something went wrong', toApiError(e).message);

/**
 * User Management ViewModel: loads users, search + filters, and every row action.
 * The View only renders what this returns.
 */
export const useUserManagementViewModel = () => {
  const listApi = useApi(UserService.list);
  const { execute, data, loading, error } = listApi;

  // Local copy so add / edit / delete update the list instantly
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState<RoleFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [institutes, setInstitutes] = useState<string[]>([]);
  const [sheet, setSheet] = useState<FilterSheet>(null);

  const [form, setForm] = useState<FormState>(null);
  const [viewing, setViewing] = useState<ManagedUser | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    execute();
  }, [execute]);

  useEffect(() => {
    if (data) {
      setUsers(data);
    }
  }, [data]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await execute();
    setRefreshing(false);
  }, [execute]);

  // ---- Role strip counts (all users, not filtered) ----
  const roleCounts = useMemo(() => {
    const counts: Record<string, number> = { all: users.length };
    users.forEach(u => {
      counts[u.role] = (counts[u.role] ?? 0) + 1;
    });
    return counts;
  }, [users]);

  // ---- Filtered list ----
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(u => {
      if (role !== 'all' && u.role !== role) {
        return false;
      }
      if (status !== 'all' && u.status !== status) {
        return false;
      }
      if (institutes.length && !(u.instituteId && institutes.includes(u.instituteId))) {
        return false;
      }
      if (!q) {
        return true;
      }
      return [u.name, u.code, u.username, u.email, u.mobile].some(f =>
        f.toLowerCase().includes(q),
      );
    });
  }, [users, search, role, status, institutes]);

  const hasFilters = search.trim() !== '' || role !== 'all' || status !== 'all' || institutes.length > 0;

  const clearFilters = useCallback(() => {
    setSearch('');
    setRole('all');
    setStatus('all');
    setInstitutes([]);
  }, []);

  // ---- Helpers ----
  const replaceUser = (u: ManagedUser) => setUsers(list => list.map(x => (x.id === u.id ? u : x)));

  // ---- Row actions ----
  const onView = useCallback((u: ManagedUser) => setViewing(u), []);
  const onAdd = useCallback(() => setForm({ mode: 'add' }), []);
  const onEdit = useCallback((u: ManagedUser) => {
    setViewing(null);
    setForm({ mode: 'edit', user: u });
  }, []);
  const closeForm = useCallback(() => setForm(null), []);

  const onSaved = useCallback((u: ManagedUser, mode: 'add' | 'edit') => {
    setUsers(list => (mode === 'add' ? [u, ...list] : list.map(x => (x.id === u.id ? u : x))));
    setForm(null);
    AppAlert.show(
      mode === 'add' ? 'User created' : 'Changes saved',
      mode === 'add'
        ? `${u.name} was added as invited. Share the temporary password with them.`
        : `${u.name}'s details were updated.`,
      undefined,
      { tone: 'success' },
    );
  }, []);

  const onResetPassword = useCallback((u: ManagedUser) => {
    AppAlert.confirm({
      title: 'Reset password?',
      message: `${u.name} will need the new temporary password to sign in.`,
      confirmText: 'Reset',
      tone: 'warning',
      onConfirm: async () => {
        setBusyId(u.id);
        try {
          const password = await UserService.resetPassword(u.id);
          AppAlert.show(
            'Password reset',
            `New temporary password for ${u.name}:\n\n${password}\n\nShare it with them securely.`,
            undefined,
            { tone: 'success' },
          );
        } catch (e) {
          showError(e);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  const onToggleStatus = useCallback((u: ManagedUser) => {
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
          replaceUser(await UserService.setStatus(u.id, suspending ? 'suspended' : 'active'));
        } catch (e) {
          showError(e);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  const onDelete = useCallback((u: ManagedUser) => {
    AppAlert.confirm({
      title: 'Delete user?',
      message: `${u.name} (${u.code}) will be removed permanently.`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        setBusyId(u.id);
        try {
          await UserService.remove(u.id);
          setUsers(list => list.filter(x => x.id !== u.id));
        } catch (e) {
          showError(e);
        } finally {
          setBusyId(null);
        }
      },
    });
  }, []);

  // ---- Filter labels ----
  const statusLabel =
    status === 'all' ? 'All status' : STATUSES.find(s => s.value === status)?.label ?? 'Status';
  const instituteLabel =
    institutes.length === 0
      ? 'All institutes'
      : institutes.length === 1
      ? INSTITUTES.find(i => i.id === institutes[0])?.name ?? '1 institute'
      : `${institutes.length} institutes`;

  return {
    // list
    users: filtered,
    allUsers: users,
    totalCount: users.length,
    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    onRetry: listApi.retry,

    // filters
    search,
    setSearch,
    role,
    setRole,
    roleChips: [{ value: 'all' as RoleFilter, label: 'All' }, ...ROLES].map(r => ({
      ...r,
      count: roleCounts[r.value] ?? 0,
    })),
    status,
    setStatus: (v: string) => setStatus(v as StatusFilter),
    statusLabel,
    statusOptions: [{ value: 'all', label: 'All status' }, ...STATUSES],
    institutes,
    setInstitutes,
    instituteLabel,
    instituteOptions: INSTITUTES.map(i => ({ value: i.id, label: i.name })),
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    // actions
    busyId,
    viewing,
    closeView: () => setViewing(null),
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
