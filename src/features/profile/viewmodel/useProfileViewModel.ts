import { useCallback, useEffect, useMemo, useState } from 'react';

import { useCurrentRole } from '../../../core/auth';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { Routes } from '../../../navigation/routes';
import { AppAlert } from '../../../shared/alert';
import { useSessionUser } from '../../login/model/sessionUser';
import { confirmLogout } from '../../login/service/confirmLogout';
import { NotificationStore, useUnreadCount } from '../../notifications/model/notificationStore';
import { initialsOf, toProfileSections } from '../model/profileModel';
import { ProfileService } from '../service/profileService';

const APP_VERSION = '1.0.0';

export const useProfileViewModel = () => {
  const sessionUser = useSessionUser();
  const role = useCurrentRole();
  const profile = useApi(ProfileService.get);
  const { execute, data, loading, error } = profile;
  const [refreshing, setRefreshing] = useState(false);
  const unreadCount = useUnreadCount();

  useEffect(() => {
    execute();
    NotificationStore.ensureLoaded();
  }, [execute]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await execute();
    setRefreshing(false);
  }, [execute]);

  // Until the API answers, show what the login response already gave us
  const name = data?.name ?? sessionUser?.name ?? '';
  const sections = useMemo(() => (data ? toProfileSections(data) : []), [data]);

  const onNotifications = useCallback(() => NavigationService.navigate(Routes.Notifications), []);

  const onChangePassword = useCallback(() => {
    AppAlert.show(
      'Change password',
      'Contact your administrator to change your password. In-app password change is coming soon.',
    );
  }, []);

  const onAbout = useCallback(() => {
    AppAlert.show('About Sharp', `Version ${APP_VERSION}\nSharp management app.`);
  }, []);

  return {
    name: name || 'User',
    initials: initialsOf(name),
    roleLabel: data?.role_name ?? role.raw ?? '',
    empCode: data?.emp_code ?? sessionUser?.emp_code ?? '',
    sections,
    unreadCount,
    appVersion: APP_VERSION,

    isLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,

    onRefresh,
    onRetry: profile.retry,
    onNotifications,
    onChangePassword,
    onAbout,
    onLogout: confirmLogout,
  };
};
