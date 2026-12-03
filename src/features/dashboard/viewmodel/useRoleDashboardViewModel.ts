import { useCallback, useEffect, useMemo, useState } from 'react';

import { KnownRole, useCurrentRole } from '../../../core/auth';
import { useApi } from '../../../core/hooks/useApi';
import { usePermissions } from '../../../core/permissions';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { AdminMenuKey } from '../../admin/model/adminMenu';
import { useSessionUser } from '../../login/model/sessionUser';
import { confirmLogout } from '../../login/service/confirmLogout';
import { NotificationStore, useUnreadCount } from '../../notifications/model/notificationStore';
import { greetingFor } from '../model/dashboard.types';
import { findInMenu, findMenuItem, ROLE_MENUS, ROLE_QUICK_ACTIONS } from '../model/roleMenus';
import { DashboardService } from '../service/dashboardService';

/**
 * Dashboard ViewModel for EVERY role. The role decides the side menu, the quick actions
 * and the numbers; the screen only renders what this returns.
 */
export const useRoleDashboardViewModel = () => {
  const user = useSessionUser();
  const role = useCurrentRole();
  const granted = usePermissions();
  const known = role.known as KnownRole | null;

  const dashboard = useApi(DashboardService.get);
  const { execute, data, loading, error } = dashboard;
  const [refreshing, setRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const menu = useMemo(() => (known ? ROLE_MENUS[known] : []), [known]);

  const quickActions = useMemo(
    () =>
      known
        ? ROLE_QUICK_ACTIONS[known]
            .map(key => findInMenu(menu, key) ?? findMenuItem(key))
            .filter((i): i is NonNullable<typeof i> => !!i)
        : [],
    [known, menu],
  );

  const unreadCount = useUnreadCount();
  useEffect(() => {
    NotificationStore.ensureLoaded();
  }, []);

  useEffect(() => {
    if (known) {
      execute(known);
    }
  }, [execute, known]);

  const onRefresh = useCallback(async () => {
    if (!known) {
      return;
    }
    setRefreshing(true);
    await execute(known);
    setRefreshing(false);
  }, [execute, known]);

  /** Open the screen of a module. A module not built yet opens the "Coming soon" page. */
  const openModule = useCallback(
    (key: AdminMenuKey) => {
      setMenuOpen(false);
      switch (key) {
        case 'users':
          NavigationService.navigate(Routes.UserManagement);
          break;
        case 'colleges':
          NavigationService.navigate(Routes.InstituteManagement);
          break;
        case 'batches':
          NavigationService.navigate(Routes.BatchManagement);
          break;
        case 'attendance':
          NavigationService.navigate(Routes.Attendance);
          break;
        case 'certificates':
          NavigationService.navigate(Routes.Certificates);
          break;
        case 'courses':
        case 'course_list':
          NavigationService.navigate(Routes.CourseManagement);
          break;
        case 'submissions':
          NavigationService.navigate(Routes.Submissions);
          break;
        case 'quiz':
          NavigationService.navigate(Routes.Quizzes);
          break;
        case 'assessments':
          NavigationService.navigate(Routes.Assessments);
          break;
        case 'assignments':
          NavigationService.navigate(Routes.Assignments);
          break;
        case 'gallery':
          NavigationService.navigate(Routes.Gallery);
          break;
        case 'community':
          // Admins manage the groups; everyone else just opens their chats
          NavigationService.navigate(granted.has('chat.manage') ? Routes.CommunityGroups : Routes.Chat);
          break;
        default:
          NavigationService.navigate(Routes.Module, { key });
      }
    },
    [granted],
  );

  return {
    greeting: greetingFor(),
    userName: user?.name ?? 'there',
    roleLabel: role.raw ?? 'User',

    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    data,
    onRefresh,
    onRetry: dashboard.retry,

    menu,
    quickActions,
    openModule,

    menuOpen,
    openMenu: () => setMenuOpen(true),
    closeMenu: () => setMenuOpen(false),
    onMenuLogout: () => {
      setMenuOpen(false);
      confirmLogout();
    },
    onNotifications: () => NavigationService.navigate(Routes.Notifications),
    unreadCount,
  };
};
