import React, { useMemo } from 'react';
import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import { colors } from '../core/theme/colors';
import { MainTabParamList } from './types';
import { useNavConfig } from './dynamic/navConfigStore';
import { SCREEN_REGISTRY } from './dynamic/screenRegistry';
import { getTabBarIcon } from './dynamic/iconRegistry';

const Tab = createBottomTabNavigator<MainTabParamList>();

/**
 * Bottom tabs built from the logged-in role's nav config.
 * 1 tab only (e.g. restricted access) = the bottom bar is hidden.
 */
const MainTabNavigator = () => {
  const config = useNavConfig();
  const hideTabBar = config.tabs.length <= 1;

  const screenOptions = useMemo<BottomTabNavigationOptions>(
    () => ({
      headerStyle: { backgroundColor: colors.primary },
      headerTintColor: colors.onPrimary,
      headerTitleStyle: { fontWeight: '700' },
      headerShadowVisible: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      tabBarStyle: hideTabBar ? { display: 'none' } : undefined,
      sceneStyle: { backgroundColor: colors.background },
      lazy: true,
    }),
    [hideTabBar],
  );

  return (
    <Tab.Navigator
      // New tab structure = clean rebuild
      key={config.id}
      initialRouteName={config.initialTab}
      screenOptions={screenOptions}
    >
      {config.tabs.map(tab => (
        <Tab.Screen
          key={tab.key}
          name={tab.key}
          getComponent={SCREEN_REGISTRY[tab.screen]}
          initialParams={tab.params}
          options={{
            title: tab.title ?? tab.label,
            tabBarLabel: tab.label,
            tabBarIcon: getTabBarIcon(tab.icon),
            headerShown: tab.headerShown ?? true,
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
