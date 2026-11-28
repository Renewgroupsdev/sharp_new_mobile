import React, { ComponentType, memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '../../core/theme/colors';
import { ChevronDownIcon } from '../icons/ActionIcons';
import { IconProps } from '../icons/HeaderIcons';

interface Props {
  label: string;
  required?: boolean;
  /** Shown text; empty = placeholder */
  value?: string;
  placeholder?: string;
  icon?: ComponentType<IconProps>;
  error?: string;
  disabled?: boolean;
  onPress: () => void;
}

/** Looks like a text field, opens a picker (e.g. SelectSheet) when tapped */
const PickerField = ({
  label,
  required,
  value,
  placeholder = 'Select',
  icon: Icon,
  error,
  disabled,
  onPress,
}: Props) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>
      {label}
      {required ? <Text style={styles.required}> *</Text> : null}
    </Text>
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value || placeholder}`}
      style={({ pressed }) => [
        styles.field,
        error ? styles.fieldError : null,
        (pressed || disabled) && styles.dim,
      ]}
    >
      {Icon ? <Icon color={colors.textSecondary} size={18} /> : null}
      <Text style={[styles.value, !value && styles.placeholder]} numberOfLines={1}>
        {value || placeholder}
      </Text>
      <ChevronDownIcon color={colors.textSecondary} size={18} />
    </Pressable>
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  required: { color: colors.error },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
  },
  fieldError: { borderColor: colors.error },
  dim: { opacity: 0.6 },
  value: { flex: 1, fontSize: 15, color: colors.text },
  placeholder: { color: colors.textMuted },
  error: { fontSize: 12.5, color: colors.error },
});

export default memo(PickerField);
