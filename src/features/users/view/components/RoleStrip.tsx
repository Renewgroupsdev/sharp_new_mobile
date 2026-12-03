import React, { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';

interface Chip {
  value: string;
  label: string;
  count?: number | null;
}

interface Props {
  chips: Chip[];
  value: string;
  onChange: (value: string) => void;
}

/** Horizontal role tabs with counts; tapping one filters the list */
const RoleStrip = ({ chips, value, onChange }: Props) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.row}
  >
    {chips.map(chip => {
      const active = chip.value === value;
      return (
        <Pressable
          key={chip.value}
          onPress={() => onChange(chip.value)}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          accessibilityLabel={chip.count == null ? chip.label : `${chip.label}, ${chip.count}`}
          style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
        >
          <Text style={[styles.label, active && styles.labelActive]}>{chip.label}</Text>
          {chip.count != null ? (
            <View style={[styles.count, active && styles.countActive]}>
              <Text style={[styles.countText, active && styles.countTextActive]}>{chip.count}</Text>
            </View>
          ) : null}
        </Pressable>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 16, paddingVertical: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 38,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pressed: { opacity: 0.75 },
  label: { fontSize: 13.5, fontWeight: '700', color: colors.text },
  labelActive: { color: colors.onPrimary },
  count: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    paddingHorizontal: 7,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  countText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  countTextActive: { color: colors.onPrimary },
});

export default memo(RoleStrip);
