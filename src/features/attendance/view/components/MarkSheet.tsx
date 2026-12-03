import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { CheckIcon, CloseIcon } from '../../../../shared/icons/ActionIcons';
import { MarkValue } from '../../model/attendance.types';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  /** Choices this user may use (from the row's actions) */
  allowed: MarkValue[];
  /** Quick reasons from the server */
  reasons: string[];
  saving: boolean;
  onSubmit: (value: MarkValue, remark: string) => void;
  onClose: () => void;
}

const Choice = ({
  value,
  selected,
  onPress,
}: {
  value: MarkValue;
  selected: boolean;
  onPress: () => void;
}) => {
  const ok = value === 'present';
  const tint = ok ? colors.success : colors.error;
  const Icon = ok ? CheckIcon : CloseIcon;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[
        styles.choice,
        selected && { borderColor: tint, backgroundColor: ok ? colors.successSoft : colors.errorSoft },
      ]}
    >
      <View style={[styles.choiceIcon, { backgroundColor: selected ? tint : colors.background }]}>
        <Icon color={selected ? colors.onPrimary : colors.textSecondary} size={20} strokeWidth={3} />
      </View>
      <Text style={[styles.choiceText, selected && { color: tint }]}>{ok ? 'Present' : 'Absent'}</Text>
    </Pressable>
  );
};

/** Manual mark sheet (single or bulk): Present / Absent, required remark, quick reasons */
const MarkSheet = ({ visible, title, subtitle, allowed, reasons, saving, onSubmit, onClose }: Props) => {
  const [value, setValue] = useState<MarkValue>('present');
  const [remark, setRemark] = useState('');

  useEffect(() => {
    if (visible) {
      setValue(allowed[0] ?? 'present');
      setRemark('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const canSubmit = remark.trim().length > 0 && !saving;

  return (
    <BottomSheet
      visible={visible}
      title={title}
      onClose={onClose}
      footer={
        <>
          <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.flex} />
          <AppButton
            title={`Mark ${value}`}
            onPress={() => onSubmit(value, remark)}
            disabled={!canSubmit}
            loading={saving}
            style={styles.flex}
          />
        </>
      }
    >
      <View style={styles.body}>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.choices}>
          {allowed.map(v => (
            <Choice key={v} value={v} selected={value === v} onPress={() => setValue(v)} />
          ))}
        </View>

        <Text style={styles.label}>
          Remark <Text style={styles.required}>required</Text>
        </Text>
        <TextInput
          value={remark}
          onChangeText={setRemark}
          placeholder="Why is this marked manually?"
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          style={styles.input}
        />

        <View style={styles.chips}>
          {reasons.map(r => (
            <Pressable
              key={r}
              onPress={() => setRemark(r)}
              style={({ pressed }) => [styles.chip, remark === r && styles.chipOn, pressed && styles.pressed]}
            >
              <Text style={styles.chipText}>{r}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { paddingHorizontal: 20, paddingBottom: 16, gap: 12 },
  subtitle: { fontSize: 13.5, color: colors.textSecondary },
  choices: { flexDirection: 'row', gap: 12 },
  choice: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  choiceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceText: { fontSize: 15, fontWeight: '800', color: colors.textSecondary },
  label: { fontSize: 13.5, fontWeight: '700', color: colors.text },
  required: { fontSize: 12, color: colors.error, fontWeight: '600' },
  input: {
    minHeight: 96,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
    padding: 12,
    fontSize: 15,
    color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { fontSize: 12.5, fontWeight: '700', color: colors.primary },
  pressed: { opacity: 0.7 },
});

export default MarkSheet;
