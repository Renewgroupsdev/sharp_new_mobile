import React from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, SelectSheet, StateView } from '../../../../shared/components';
import { CheckIcon, ChevronDownIcon, ClockIcon, LayersIcon } from '../../../../shared/icons/ActionIcons';
import { HelpCircleIcon } from '../../../../shared/icons/MenuIcons';
import { ANSWER_SHEET_OPTIONS, SETTING_OPTIONS } from '../../../assignments/model/assignment.types';
import { GroupSummary } from '../../model/quiz.types';
import { useQuizSettingsViewModel } from '../../viewmodel/useQuizSettingsViewModel';

type Props = { vm: ReturnType<typeof useQuizSettingsViewModel>; groups: GroupSummary[] };

const NumberBox = ({
  label,
  value,
  onChange,
  valid,
  error,
  hint,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (t: string) => void;
  valid: boolean;
  error: string;
  hint?: string;
  prefix: React.ReactNode;
}) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{label}</Text>
    <View style={[styles.box, !valid && styles.boxError]}>
      {prefix}
      <TextInput
        value={value}
        onChangeText={t => onChange(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={3}
        style={styles.input}
        placeholderTextColor={colors.textMuted}
      />
    </View>
    {!valid ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
);

/** Settings tab: pick a quiz, change its time, pass %, options, answer sheet and groups */
const QuizSettingsTab = ({ vm, groups }: Props) => {
  if (!vm.selected) {
    return <Text style={styles.empty}>No quizzes to configure yet.</Text>;
  }
  const s = vm.settings;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Configure</Text>
      <Pressable
        onPress={vm.openPicker}
        accessibilityRole="button"
        style={({ pressed }) => [styles.picker, pressed && styles.pressed]}
      >
        <HelpCircleIcon color={colors.primary} size={18} />
        <Text style={styles.pickerText} numberOfLines={1}>
          {vm.selected.title}
        </Text>
        <ChevronDownIcon color={colors.textSecondary} size={18} />
      </Pressable>

      {vm.loading || vm.errorMessage || !s ? (
        <View style={styles.state}>
          <StateView loading={vm.loading} error={vm.errorMessage} onRetry={vm.retry} />
        </View>
      ) : (
        <>
          <NumberBox
            label="Time per question (minutes)"
            value={vm.timeText}
            onChange={vm.setTimeText}
            valid={vm.timeValid}
            error="Enter a whole number from 1 to 999."
            prefix={<ClockIcon color={colors.textSecondary} size={18} />}
          />
          <NumberBox
            label="Pass percentage"
            value={vm.passText}
            onChange={vm.setPassText}
            valid={vm.passValid}
            error="Enter a whole number from 1 to 100."
            hint={`${vm.totalMarks} marks in total`}
            prefix={<Text style={styles.percent}>%</Text>}
          />

          <NumberBox
            label="Questions per student"
            value={vm.perStudentText}
            onChange={vm.setPerStudentText}
            valid={vm.perStudentValid}
            error="Enter a whole number from 0 to 999."
            hint="0 gives everyone all questions. Otherwise each student gets a different random list of this many, spread across the question groups."
            prefix={<LayersIcon color={colors.textSecondary} size={18} />}
          />

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Options</Text>
            {SETTING_OPTIONS.map(o => (
              <View key={o.key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>{o.label}</Text>
                <Switch
                  value={s[o.key]}
                  onValueChange={() => vm.toggle(o.key)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor={colors.border}
                  accessibilityLabel={o.label}
                />
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>In the answer sheet</Text>
            {ANSWER_SHEET_OPTIONS.map(o => {
              const on = s.answerSheet === o.value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => vm.setAnswerSheet(o.value)}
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

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Question groups used by this quiz</Text>
            {groups.length === 0 ? <Text style={styles.hint}>No question groups yet.</Text> : null}
            {groups.map(g => {
              const on = s.groupIds.includes(g.id);
              return (
                <Pressable
                  key={g.id}
                  onPress={() => vm.toggleGroup(g.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  style={[styles.radioRow, on && styles.radioRowOn]}
                >
                  <View style={[styles.check, on && styles.checkOn]}>
                    {on ? <CheckIcon color={colors.onPrimary} size={14} strokeWidth={3} /> : null}
                  </View>
                  <Text style={[styles.radioLabel, on && styles.radioLabelOn]} numberOfLines={1}>
                    {g.name}
                  </Text>
                  <Text style={styles.hint}>
                    {g.questions} question{g.questions === 1 ? '' : 's'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <AppButton
            title="Save settings"
            onPress={vm.onSave}
            loading={vm.saving}
            disabled={!vm.dirty || !vm.valid}
          />
        </>
      )}

      <SelectSheet
        visible={vm.pickerOpen}
        title="Select quiz"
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
  box: {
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
  boxError: { borderColor: colors.error },
  input: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.primary, paddingVertical: 0 },
  percent: { fontSize: 16, fontWeight: '800', color: colors.textSecondary },
  error: { fontSize: 12.5, color: colors.error },
  hint: { fontSize: 12.5, color: colors.textSecondary },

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
  check: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});

export default QuizSettingsTab;
