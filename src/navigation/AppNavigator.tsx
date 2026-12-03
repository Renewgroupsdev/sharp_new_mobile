import React, { useEffect } from 'react';
import { DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import { setUnauthorizedHandler, TokenStorage } from '../core/api';
import { SessionStorage } from '../core/storage/sessionStorage';
import { colors } from '../core/theme/colors';
import { setSessionUser } from '../features/login/model/sessionUser';
import SplashScreen from '../features/splash/view/SplashScreen';
import LoginScreen from '../features/login/view/LoginScreen';
import ModuleScreen from '../features/admin/view/ModuleScreen';
import { NotificationStore } from '../features/notifications/model/notificationStore';
import NotificationsScreen from '../features/notifications/view/NotificationsScreen';
import AttendanceScreen from '../features/attendance/view/AttendanceScreen';
import SubmissionScreen from '../features/submissions/view/SubmissionScreen';
import QuizScreen from '../features/quiz/view/QuizScreen';
import AssessmentScreen from '../features/assessments/view/AssessmentScreen';
import AssignmentScreen from '../features/assignments/view/AssignmentScreen';
import CourseManagementScreen from '../features/courses/view/CourseManagementScreen';
import CertificateScreen from '../features/certificates/view/CertificateScreen';
import BatchManagementScreen from '../features/batches/view/BatchManagementScreen';
import { ChatStore } from '../features/chat/model/chatStore';
import ChatListScreen from '../features/chat/view/ChatListScreen';
import ChatRoomScreen from '../features/chat/view/ChatRoomScreen';
import CommunityGroupsScreen from '../features/chat/view/CommunityGroupsScreen';
import PinnedMessagesScreen from '../features/chat/view/PinnedMessagesScreen';
import { GalleryStore } from '../features/gallery/model/galleryStore';
import EventGalleryScreen from '../features/gallery/view/EventGalleryScreen';
import GalleryScreen from '../features/gallery/view/GalleryScreen';
import InstituteManagementScreen from '../features/institutes/view/InstituteManagementScreen';
import UserProfileScreen from '../features/users/view/UserProfileScreen';
import UserManagementScreen from '../features/users/view/UserManagementScreen';
import MainTabNavigator from './MainTabNavigator';
import { NavConfigService } from './dynamic/navConfigStore';
import { navigationRef, NavigationService } from './navigationRef';
import { Routes } from './routes';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

const noHeader: NativeStackNavigationOptions = {
  headerShown: false,
  gestureEnabled: false,
  animation: 'fade',
};

/** Screens opened on top of the tabs (back arrow + swipe back) */
const pushedScreen: NativeStackNavigationOptions = {
  animation: 'slide_from_right',
  gestureEnabled: true,
};

/**
 * Root flow:  Splash -> (saved session?) -> MainTabs  |  Login -> MainTabs
 * MainTabs shows the tabs + dashboard of the logged-in user's ROLE.
 */
const AppNavigator = () => {
  // Session expired (401) on any API -> back to Login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      const current = navigationRef.getCurrentRoute()?.name;
      // On Login a 401 just means wrong password: stay there
      if (current === Routes.Login || current === Routes.Splash) {
        return;
      }
      TokenStorage.clear();
      setSessionUser(null);
      SessionStorage.clearSession();
      NavConfigService.reset();
      NotificationStore.reset();
      GalleryStore.reset();
      ChatStore.reset();
      NavigationService.reset(Routes.Login);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <Stack.Navigator initialRouteName={Routes.Splash} screenOptions={noHeader}>
        <Stack.Screen name={Routes.Splash} component={SplashScreen} />
        <Stack.Screen name={Routes.Login} component={LoginScreen} />
        <Stack.Screen name={Routes.MainTabs} component={MainTabNavigator} />
        <Stack.Screen
          name={Routes.Module}
          component={ModuleScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.Notifications}
          component={NotificationsScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.UserManagement}
          component={UserManagementScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.UserProfile}
          component={UserProfileScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.InstituteManagement}
          component={InstituteManagementScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.BatchManagement}
          component={BatchManagementScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.Attendance}
          component={AttendanceScreen}
          options={pushedScreen}
        />
        <Stack.Screen name={Routes.Quizzes} component={QuizScreen} options={pushedScreen} />
        <Stack.Screen name={Routes.Submissions} component={SubmissionScreen} options={pushedScreen} />
        <Stack.Screen
          name={Routes.Assessments}
          component={AssessmentScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.Assignments}
          component={AssignmentScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.CourseManagement}
          component={CourseManagementScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.Certificates}
          component={CertificateScreen}
          options={pushedScreen}
        />
        <Stack.Screen name={Routes.Gallery} component={GalleryScreen} options={pushedScreen} />
        <Stack.Screen
          name={Routes.GalleryEvent}
          component={EventGalleryScreen}
          options={pushedScreen}
        />
        <Stack.Screen name={Routes.Chat} component={ChatListScreen} options={pushedScreen} />
        <Stack.Screen name={Routes.ChatRoom} component={ChatRoomScreen} options={pushedScreen} />
        <Stack.Screen
          name={Routes.PinnedMessages}
          component={PinnedMessagesScreen}
          options={pushedScreen}
        />
        <Stack.Screen
          name={Routes.CommunityGroups}
          component={CommunityGroupsScreen}
          options={pushedScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
