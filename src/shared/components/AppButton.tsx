import React, { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, radius } from '../../core/theme/colors';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** outline = white button with a colored border */
  variant?: 'primary' | 'outline' | 'danger';
  style?: ViewStyle;
}

const AppButton = ({ title, onPress, loading, disabled, variant = 'primary', style }: Props) => {
  const isDisabled = disabled || loading;
  const tint = variant === 'danger' ? colors.error : colors.primary;
  const filled = variant !== 'outline';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        filled ? { backgroundColor: tint } : { borderColor: tint, borderWidth: 1.5 },
        (pressed || isDisabled) && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={filled ? colors.onPrimary : tint} />
      ) : (
        <Text style={[styles.text, { color: filled ? colors.onPrimary : tint }]}>{title}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dimmed: { opacity: 0.7 },
  text: { fontSize: 16, fontWeight: '700' },
});

export default memo(AppButton);
