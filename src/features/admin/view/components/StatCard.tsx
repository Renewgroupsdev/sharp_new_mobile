import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../../../../core/theme/colors';

interface Props {
  label: string;
  value: string;
  hint?: string;
  /** full = takes the whole row width */
  full?: boolean;
}

const StatCard = ({ label, value, hint, full }: Props) => (
  <View style={[styles.card, full && styles.full]}>
    <Text style={styles.label} numberOfLines={1}>
      {label}
    </Text>
    <Text style={styles.value}>{value}</Text>
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 4,
  },
  full: { flexBasis: '100%' },
  label: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  value: { fontSize: 24, color: colors.text, fontWeight: '800' },
  hint: { fontSize: 12, color: colors.success, fontWeight: '600' },
});

export default memo(StatCard);
