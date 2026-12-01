import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { CheckIcon } from '../icons/ActionIcons';

export interface ChipOption {
  value: string;
  label: string;
}

interface Props {
  options: ChipOption[];
  value: string[];
  onChange: (value: string[]) => void;
  /** First chip that ticks / unticks everything */
  selectAllLabel?: string;
}

const Chip = ({
  label,
  checked,
  strong,
  onPress,
}: {
  label: string;
  checked: boolean;
  strong?: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="checkbox"
    accessibilityState={{ checked }}
    style={({ pressed }) => [styles.chip, checked && styles.chipOn, pressed && styles.pressed]}
  >
    <View style={[styles.box, checked && styles.boxOn]}>
      {checked ? <CheckIcon color={colors.onPrimary} size={12} strokeWidth={3.2} /> : null}
    </View>
    <Text style={[styles.label, strong && styles.strong, checked && styles.labelOn]} numberOfLines={1}>
      {label}
    </Text>
  </Pressable>
);

/** Wrapping tick-chips for multi choice lists (institutes, courses...) */
const ChipSelect = ({ options, value, onChange, selectAllLabel = 'Select all' }: Props) => {
  const allSelected = options.length > 0 && value.length === options.length;

  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v]);

  return (
    <View style={styles.wrap}>
      {options.length > 1 ? (
        <Chip
          label={selectAllLabel}
          strong
          checked={allSelected}
          onPress={() => onChange(allSelected ? [] : options.map(o => o.value))}
        />
      ) : null}
      {options.map(o => (
        <Chip key={o.value} label={o.label} checked={value.includes(o.value)} onPress={() => toggle(o.value)} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: '100%',
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  pressed: { opacity: 0.7 },
  box: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { flexShrink: 1, fontSize: 13.5, fontWeight: '600', color: colors.text },
  strong: { fontWeight: '800' },
  labelOn: { color: colors.primary },
});

export default memo(ChipSelect);
