import React, { useEffect } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from 'react-native';

import { isDevSession } from '../../../core/api';
import { colors } from '../../../core/theme/colors';
import { Routes } from '../../../navigation/routes';
import { ScreenProps } from '../../../navigation/types';
import { NavPlan } from '../../../navigation/dynamic/navPlan';
import { getSessionUser } from '../../login/model/sessionUser';
import { AuthService } from '../../login/service/authService';

const MIN_SPLASH_TIME = 1200;

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/**
 * App start: restore the saved session.
 *  - logged in  -> resolve the role's tabs again -> MainTabs
 *  - not logged -> Login
 */
const SplashScreen = ({ navigation }: ScreenProps<'Splash'>) => {
  useEffect(() => {
    let active = true;

    Promise.all([AuthService.restoreSession().catch(() => false), wait(MIN_SPLASH_TIME)]).then(
      async ([isLoggedIn]) => {
        if (isLoggedIn) {
          // Fresh role, permissions, menu and tabs from the server (kept saved copy if offline)
          if (!isDevSession()) {
            await AuthService.bootstrap();
          }
          await NavPlan.refresh(getSessionUser()).catch(() => undefined);
        }
        if (active) {
          navigation.replace(isLoggedIn ? Routes.MainTabs : Routes.Login);
        }
      },
    );

    return () => {
      active = false;
    };
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>Sharp</Text>
      <ActivityIndicator color={colors.onPrimary} style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  title: { fontSize: 34, fontWeight: '800', color: colors.onPrimary, letterSpacing: 1 },
  loader: { marginTop: 24 },
});

export default SplashScreen;
