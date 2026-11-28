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
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
