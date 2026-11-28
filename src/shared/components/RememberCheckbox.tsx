import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';

interface Props {
  checked: boolean;
  onToggle: () => void;
  label?: string;
  disabled?: boolean;
}

const RememberCheckbox = ({ checked, onToggle, label = 'Remember me', disabled = false }: Props) => (
  <Pressable
    onPress={onToggle}
    disabled={disabled}
    hitSlop={6}
    style={styles.row}
    accessibilityRole="checkbox"
    accessibilityState={{ checked, disabled }}
    accessibilityLabel={label}
  >
    <View style={[styles.box, checked ? styles.boxChecked : styles.boxUnchecked]}>
      {checked ? <Text style={styles.tick}>✓</Text> : null}
    </View>
    <Text style={styles.label}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  boxUnchecked: { backgroundColor: colors.surface, borderColor: colors.border },
  tick: { color: colors.onPrimary, fontSize: 13, fontWeight: '900', lineHeight: 16 },
  label: { fontSize: 14, color: colors.text },
});

export default memo(RememberCheckbox);
