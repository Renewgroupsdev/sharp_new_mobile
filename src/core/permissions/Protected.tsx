import React, { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { Permission } from './permissions';
import { useCanAll } from './permissionService';

const AccessDenied = () => (
  <View style={styles.box}>
    <Text style={styles.title}>Access denied</Text>
    <Text style={styles.text}>You do not have permission to open this screen.</Text>
  </View>
);

/**
 * Route guard. Wrap a screen ONCE (module level, not inside render):
 *   withPermissions(ProfileScreen, ['profile.view'])
 * Without the permissions the screen is never rendered, so it never loads data.
 */
export const withPermissions = <P extends object>(
  Component: ComponentType<P>,
  required: readonly Permission[],
): ComponentType<P> => {
  const Guarded = (props: P) =>
    useCanAll(required) ? <Component {...props} /> : <AccessDenied />;
  Guarded.displayName = `Guarded(${Component.displayName ?? Component.name ?? 'Screen'})`;
  return Guarded;
};

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  text: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});
