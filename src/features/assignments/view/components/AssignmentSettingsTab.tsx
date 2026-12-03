import React from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, SelectSheet, StateView } from '../../../../shared/components';
import { ChevronDownIcon, ClockIcon } from '../../../../shared/icons/ActionIcons';
import { FileTextIcon } from '../../../../shared/icons/MenuIcons';
import { useAssignmentSettingsViewModel } from '../../viewmodel/useAssignmentSettingsViewModel';

type Props = { vm: ReturnType<typeof useAssignmentSettingsViewModel> };

/** Settings tab: pick an assignment, then change its time, options and answer-sheet rule */
const AssignmentSettingsTab = ({ vm }: Props) => {
  if (!vm.selected) {
    return <Text style={styles.empty}>Create an assignment first to configure it.</Text>;
  }

  return (
    <View style={styles.wrap}>
      {/* Configure */}
      <Text style={styles.label}>Configure</Text>
      <Pressable
        onPress={vm.openPicker}
        accessibilityRole="button"
        style={({ pressed }) => [styles.picker, pressed && styles.pressed]}
      >
        <FileTextIcon color={colors.primary} size={18} />
        <Text style={styles.pickerText} numberOfLines={1}>
          {vm.selected.title}
        </Text>
        <ChevronDownIcon color={colors.textSecondary} size={18} />
      </Pressable>

      {vm.loading || vm.errorMessage || !vm.settings ? (
        <View style={styles.state}>
          <StateView loading={vm.loading} error={vm.errorMessage} onRetry={vm.retry} />
        </View>
      ) : (
        <>
          {/* Time */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{vm.schema?.timePerQuestion.label}</Text>
            <View style={[styles.timeBox, !vm.timeValid && styles.timeBoxError]}>
              <ClockIcon color={colors.textSecondary} size={18} />
              <TextInput
                value={vm.timeText}
                onChangeText={t => vm.setTimeText(t.replace(/[^0-9]/g, ''))}
                editable={vm.canEdit}
                keyboardType="number-pad"
                maxLength={3}
                style={styles.timeInput}
                placeholder="1"
                placeholderTextColor={colors.textMuted}
              />
            </View>
            {!vm.timeValid ? <Text style={styles.error}>{vm.timeError}</Text> : null}
          </View>

          {/* Options */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Options</Text>
            {vm.schema?.switches.map(o => (
              <View key={o.key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>{o.label}</Text>
                <Switch
                  value={!!vm.settings!.switches[o.key]}
                  disabled={!vm.canEdit}
                  onValueChange={() => vm.toggle(o.key)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor={colors.border}
                  accessibilityLabel={o.label}
                />
              </View>
            ))}
          </View>

          {/* Answer sheet */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>In the answer sheet</Text>
            {vm.schema?.answerSheet.map(o => {
              const on = vm.settings!.answerSheet === o.value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => vm.canEdit && vm.setAnswerSheet(o.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[styles.radioRow, on && styles.radioRowOn]}
                >
                  <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
                  <Text style={[styles.radioLabel, on && styles.radioLabelOn]}>{o.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {vm.canEdit ? (
            <AppButton
              title="Save settings"
              onPress={vm.onSave}
              loading={vm.saving}
              disabled={!vm.dirty || !vm.timeValid}
            />
          ) : null}
        </>
      )}

      <SelectSheet
        visible={vm.pickerOpen}
        title="Select assignment"
        options={vm.options}
        value={vm.selectedId ?? ''}
        onChange={vm.setSelectedId}
        onClose={vm.closePicker}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  pressed: { opacity: 0.7 },
  empty: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', paddingVertical: 32 },
  state: { height: 220 },
  label: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, marginBottom: -4 },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  pickerText: { flex: 1, fontSize: 14.5, fontWeight: '700', color: colors.text },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: 12,
  },
  timeBoxError: { borderColor: colors.error },
  timeInput: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.primary, paddingVertical: 0 },
  error: { fontSize: 12.5, color: colors.error },

  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  switchLabel: { flex: 1, fontSize: 14.5, color: colors.text },

  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  radioRowOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  radioLabel: { flex: 1, fontSize: 14.5, color: colors.text },
  radioLabelOn: { fontWeight: '800', color: colors.primary },
});

export default AssignmentSettingsTab;
