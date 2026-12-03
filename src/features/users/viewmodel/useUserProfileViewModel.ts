import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';

import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { hasProfile } from '../model/user.types';
import { StudentProfileService } from '../service/studentProfileService';
import { UserService } from '../service/userService';

export type ProfileTab = 'details' | 'biography' | 'learning' | 'attendance' | 'certificates';

const TAB_LABELS: Record<ProfileTab, string> = {
  details: 'Details',
  biography: 'Biography',
  learning: 'Learning',
  attendance: 'Attendance',
  certificates: 'Certificates',
};

/**
 * User profile ViewModel. Everyone gets Details; roles with a public profile also get
 * Biography; only STUDENTS get Learning, Attendance and Certificates.
 * A student tab loads its data the first time it is opened.
 */
export const useUserProfileViewModel = (userId: string) => {
  const userApi = useApi(UserService.get);
  const learningApi = useApi(StudentProfileService.learning);
  const attendanceApi = useApi(StudentProfileService.attendance);
  const certificatesApi = useApi(StudentProfileService.certificates);

  const [tab, setTab] = useState<ProfileTab>('details');
  const user = userApi.data;
  const { execute: loadUser } = userApi;

  useEffect(() => {
    loadUser(userId);
  }, [loadUser, userId]);

  const tabs = useMemo(() => {
    if (!user) {
      return [];
    }
    const list: ProfileTab[] = ['details'];
    if (hasProfile(user.role)) {
      list.push('biography');
    }
    if (user.role === 'student') {
      list.push('learning', 'attendance', 'certificates');
    }
    return list.map(key => ({ key, label: TAB_LABELS[key] }));
  }, [user]);

  const { execute: loadLearning, data: learning } = learningApi;
  const { execute: loadAttendance, data: attendance } = attendanceApi;
  const { execute: loadCertificates, data: certificates } = certificatesApi;

  // Load a student tab once, when first opened
  useEffect(() => {
    if (tab === 'learning' && !learning) {
      loadLearning(userId);
    } else if (tab === 'attendance' && !attendance) {
      loadAttendance(userId);
    } else if (tab === 'certificates' && !certificates) {
      loadCertificates(userId);
    }
  }, [tab, userId, learning, attendance, certificates, loadLearning, loadAttendance, loadCertificates]);

  const current =
    tab === 'learning' ? learningApi : tab === 'attendance' ? attendanceApi : tab === 'certificates' ? certificatesApi : null;

  const openLink = useCallback((url: string) => {
    Linking.openURL(url).catch(() =>
      AppAlert.show('Could not open link', url, undefined, { tone: 'warning' }),
    );
  }, []);

  return {
    user,
    userLoading: userApi.loading && !user,
    userError: !user && userApi.error ? userApi.error.message : null,
    retryUser: userApi.retry,
    onBack: NavigationService.goBack,

    tabs,
    tab,
    setTab,

    // Student tabs
    tabLoading: !!current && current.loading && !current.data,
    tabError: current && !current.data && current.error ? current.error.message : null,
    retryTab: current?.retry,
    learning,
    attendance,
    certificates,
    openLink,
  };
};
