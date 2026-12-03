import React, { ComponentType, memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../../core/theme/colors';
import { ChevronDownIcon } from '../icons/ActionIcons';
import { IconProps } from '../icons/HeaderIcons';

interface Props {
  label: string;
  /** Highlighted when a value other than "all" is chosen */
  active: boolean;
  Icon?: ComponentType<IconProps>;
  onPress: () => void;
}

/** Dropdown-style button that opens a SelectSheet */
const FilterButton = ({ label, active, Icon, onPress }: Props) => {
  const tint = active ? colors.primary : colors.textSecondary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.filter, active && styles.active, pressed && styles.pressed]}
    >
      {Icon ? <Icon color={tint} size={16} strokeWidth={2} /> : null}
      <Text style={[styles.text, active && styles.textActive]} numberOfLines={1}>
        {label}
      </Text>
      <ChevronDownIcon color={tint} size={16} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  filter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  active: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  text: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.text },
  textActive: { color: colors.primary },
});

export default memo(FilterButton);
