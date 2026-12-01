import React, { ComponentType, memo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { IconProps } from '../icons/HeaderIcons';

export interface StatItem {
  key: string;
  Icon: ComponentType<IconProps>;
  label: string;
  value: number | string;
  /** Solid blue tile (use for the first / main number) */
  filled?: boolean;
}

/** Overview numbers as tiles; scrolls sideways when the screen is narrow */
const StatTiles = ({ items }: { items: StatItem[] }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
    {items.map(({ key, Icon, label, value, filled }) => (
      <View
        key={key}
        style={[styles.tile, filled && styles.tileFilled]}
        accessible
        accessibilityLabel={`${label}: ${value}`}
      >
        <View style={[styles.iconCircle, filled && styles.iconCircleFilled]}>
          <Icon color={filled ? colors.onPrimary : colors.primary} size={18} strokeWidth={2} />
        </View>
        <Text style={[styles.value, filled && styles.valueFilled]}>{value}</Text>
        <Text style={[styles.label, filled && styles.labelFilled]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    ))}
  </ScrollView>
);

const styles = StyleSheet.create({
  row: { gap: 10, paddingHorizontal: 16, paddingVertical: 2 },
  tile: {
    minWidth: 128,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 2,
  },
  tileFilled: { backgroundColor: colors.primary, borderColor: colors.primary },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  iconCircleFilled: { backgroundColor: 'rgba(255,255,255,0.2)' },
  value: { fontSize: 24, fontWeight: '800', color: colors.text },
  valueFilled: { color: colors.onPrimary },
  label: { fontSize: 12.5, fontWeight: '600', color: colors.textSecondary },
  labelFilled: { color: 'rgba(255,255,255,0.85)' },
});

export default memo(StatTiles);
