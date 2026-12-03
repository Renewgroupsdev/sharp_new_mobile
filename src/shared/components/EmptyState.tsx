import React, { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { IconProps } from '../icons/HeaderIcons';

/** Blue circle icon with a message, for empty lists */
const EmptyState = ({ Icon, text }: { Icon: ComponentType<IconProps>; text: string }) => (
  <View style={styles.empty}>
    <View style={styles.circle}>
      <Icon color={colors.onPrimary} size={28} />
    </View>
    <Text style={styles.text}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingTop: 32, gap: 12 },
  circle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 14.5, color: colors.textSecondary },
});

export default EmptyState;
