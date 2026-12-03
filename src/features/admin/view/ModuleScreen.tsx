import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { ScreenProps } from '../../../navigation/types';
import { Routes } from '../../../navigation/routes';
import { ScreenHeader } from '../../../shared/components';
import { findInMenu, useMenu } from '../../dashboard/model/roleMenus';

/**
 * Page opened from the side menu. Placeholder until each module is built:
 * swap this for the real screen per menu key.
 */
const ModuleScreen = ({ route, navigation }: ScreenProps<typeof Routes.Module>) => {
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();
  const menu = useMenu();
  const item = findInMenu(menu, route.params.key);
  const title = item?.title ?? 'Module';

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title={title} onBack={navigation.goBack} />

      <View style={styles.body}>
        <View style={styles.halo}>
          <View style={styles.iconCircle}>
            {item ? <item.Icon color={colors.onPrimary} size={34} strokeWidth={1.8} /> : null}
          </View>
        </View>
        <Text style={styles.heading}>{title}</Text>
        {item ? <Text style={styles.description}>{item.description}</Text> : null}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Coming soon</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  halo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { fontSize: 22, fontWeight: '800', color: colors.text, textAlign: 'center' },
  description: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  badge: {
    marginTop: 20,
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  badgeText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});

export default ModuleScreen;
