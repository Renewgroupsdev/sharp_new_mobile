import React, { memo, ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../core/theme/colors';
import { BackIcon } from '../icons/MenuIcons';

interface Props {
  title: string;
  onBack: () => void;
  /** Optional button on the right (keeps the title centred when absent) */
  right?: ReactNode;
}

/** White header with rounded bottom corners: back arrow, centred title, optional action */
const ScreenHeader = ({ title, onBack, right }: Props) => (
  <SafeAreaView edges={['top']} style={styles.header}>
    <Pressable
      onPress={onBack}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={({ pressed }) => [styles.side, pressed && styles.pressed]}
    >
      <BackIcon color={colors.primary} size={22} strokeWidth={2} />
    </Pressable>
    <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
      {title}
    </Text>
    <View style={styles.side}>{right}</View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    zIndex: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
      },
      android: { elevation: 6 },
    }),
  },
  side: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: colors.text },
});

export default memo(ScreenHeader);
