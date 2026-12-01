import { useCallback, useEffect, useMemo, useState } from 'react';

import { useCurrentRole } from '../../../core/auth';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { useSessionUser } from '../../login/model/sessionUser';
import { confirmLogout } from '../../login/service/confirmLogout';
import { NotificationStore, useUnreadCount } from '../../notifications/model/notificationStore';
import { AdminMenuKey } from '../model/adminMenu';
import { formatCurrencyShort, greetingFor } from '../model/admin.utils';
import { AdminService } from '../service/adminService';

export interface StatItem {
  key: string;
  label: string;
  value: string;
  hint?: string;
}

/**
 * Admin dashboard ViewModel: loads the data, pull-to-refresh, and turns the
 * raw numbers into ready-to-show cards. The View only renders.
 */
export const useAdminDashboardViewModel = () => {
  const user = useSessionUser();
  const role = useCurrentRole();
  const dashboard = useApi(AdminService.getDashboard);
  const { execute, data, loading, error } = dashboard;
  const [refreshing, setRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // ---- Side menu ----
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const onMenuSelect = useCallback((key: AdminMenuKey) => {
    setMenuOpen(false);
    // Built modules get their own screen; the rest show the "Coming soon" page
    if (key === 'users') {
      NavigationService.navigate(Routes.UserManagement);
    } else if (key === 'colleges') {
      NavigationService.navigate(Routes.InstituteManagement);
    } else if (key === 'batches') {
      NavigationService.navigate(Routes.BatchManagement);
    } else if (key === 'community') {
      NavigationService.navigate(Routes.CommunityGroups);
    } else if (key === 'gallery') {
      NavigationService.navigate(Routes.Gallery);
    } else {
      NavigationService.navigate(Routes.Module, { key });
    }
  }, []);

  const onMenuLogout = useCallback(() => {
    setMenuOpen(false);
    confirmLogout();
  }, []);

  // Bell badge: load the shared list once
  const unreadCount = useUnreadCount();
  useEffect(() => {
    NotificationStore.ensureLoaded();
  }, []);

  const onNotifications = useCallback(() => {
    NavigationService.navigate(Routes.Notifications);
  }, []);

  useEffect(() => {
    execute();
  }, [execute]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await execute();
    setRefreshing(false);
  }, [execute]);

  const stats = useMemo<StatItem[]>(() => {
    if (!data) {
      return [];
    }
    const s = data.summary;
    return [
      { key: 'branches', label: 'Branches', value: `${s.totalBranches}` },
      {
        key: 'employees',
        label: 'Employees',
        value: `${s.totalEmployees}`,
        hint: `${s.activeEmployees} active`,
      },
      { key: 'leads', label: 'Leads', value: `${s.totalLeads}` },
      { key: 'appointments', label: "Today's appointments", value: `${s.todayAppointments}` },
      {
        key: 'revenue',
        label: 'Revenue (this month)',
        value: formatCurrencyShort(s.monthRevenue),
      },
    ];
  }, [data]);

  const branches = useMemo(
    () =>
      (data?.branches ?? []).map(b => ({
        id: String(b.id),
        name: b.name,
        detail: `${b.employees} employees`,
        value: formatCurrencyShort(b.revenue),
      })),
    [data],
  );

  return {
    greeting: greetingFor(),
    userName: user?.name ?? 'Admin',
    roleLabel: role.raw ?? 'Admin',

    // First load = full-screen spinner; refresh = pull-to-refresh spinner only
    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,

    stats,
    branches,
    activities: data?.recentActivities ?? [],

    onRefresh,
    onRetry: dashboard.retry,
    onLogout: confirmLogout,

    menuOpen,
    openMenu,
    closeMenu,
    onMenuSelect,
    onMenuLogout,
    onNotifications,
    unreadCount,
  };
};
