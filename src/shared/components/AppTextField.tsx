import React, { ComponentType, Ref, useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputInstance,
  TextInputProps,
  View,
} from 'react-native';

import { colors, radius } from '../../core/theme/colors';
import { EyeClosedIcon, EyeOpenIcon } from '../icons/EyeIcon';
import { IconProps } from '../icons/HeaderIcons';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  /** Small icon on the left of the input */
  icon?: ComponentType<IconProps>;
  /** Red * after the label */
  required?: boolean;
  /** Shows an eye button on the right (password fields) */
  onToggleSecure?: () => void;
  ref?: Ref<TextInputInstance>;
}

/** Eye button: soft blue circle, swaps open/closed eye with a small bounce. */
const EyeToggle = ({ hidden, onPress }: { hidden: boolean; onPress: () => void }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    scale.setValue(0.6);
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 160,
      useNativeDriver: true,
    }).start();
  }, [hidden, scale]);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
      style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {hidden ? <EyeOpenIcon size={22} /> : <EyeClosedIcon size={22} />}
      </Animated.View>
    </Pressable>
  );
};

const AppTextField = ({
  label,
  error,
  icon: Icon,
  required,
  onToggleSecure,
  secureTextEntry,
  ref,
  ...rest
}: Props) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>
      {label}
      {required ? <Text style={styles.required}> *</Text> : null}
    </Text>
    <View
      style={[
        styles.inputRow,
        rest.multiline ? styles.inputRowMulti : null,
        error ? styles.inputRowError : null,
      ]}
    >
      {Icon ? <Icon color={colors.textSecondary} size={18} /> : null}
      <TextInput
        ref={ref}
        style={[styles.input, rest.multiline ? styles.inputMulti : null]}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        autoCorrect={false}
        {...rest}
      />
      {onToggleSecure ? (
        <EyeToggle hidden={!!secureTextEntry} onPress={onToggleSecure} />
      ) : null}
    </View>
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  required: { color: colors.error },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingLeft: 14,
    paddingRight: 8,
  },
  // Multi-line text area: grows taller, text starts at the top
  inputRowMulti: { height: undefined, minHeight: 130, alignItems: 'flex-start', paddingVertical: 14 },
  inputMulti: { minHeight: 100, textAlignVertical: 'top' },
  inputRowError: { borderColor: colors.error },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 0 },
  toggle: {
    marginLeft: 8,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePressed: { opacity: 0.5 },
  error: { fontSize: 12.5, color: colors.error },
});

export default AppTextField;
