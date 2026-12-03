import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { CheckIcon } from '../../../../shared/icons/ActionIcons';
import { InboxIcon } from '../../../../shared/icons/MenuIcons';
import { AttemptAnswer, AttemptDetail, formatDate, formatTime, isCorrect } from '../../model/submission.types';
import { AttemptPill } from './SubmissionCards';

const Tile = ({ label, value, note }: { label: string; value: string; note?: string }) => (
  <View style={styles.tile}>
    <Text style={styles.tileLabel}>{label}</Text>
    <Text style={styles.tileValue}>
      {value}
      {note ? <Text style={styles.tileNote}>  {note}</Text> : null}
    </Text>
  </View>
);

/** One question: the answer, the right answer, and (long answers) a marking box */
const AnswerCard = ({
  n,
  a,
  saving,
  onSave,
}: {
  n: number;
  a: AttemptAnswer;
  saving: boolean;
  onSave: (answerId: string, marks: number, feedback: string) => Promise<boolean>;
}) => {
  const [marks, setMarks] = useState(a.awarded === null ? '' : String(a.awarded));
  const [feedback, setFeedback] = useState(a.feedback ?? '');
  const entered = marks === '' ? null : Number(marks);
  const valid = entered !== null && Number.isInteger(entered) && entered >= 0 && entered <= a.maxMarks;
  const tone = a.awarded === null ? colors.warning : isCorrect(a) ? colors.success : colors.error;
  const verdict = a.awarded === null ? 'NOT MARKED' : isCorrect(a) ? 'CORRECT' : 'WRONG';

  return (
    <View style={[styles.answer, { borderLeftColor: tone }]}>
      <View style={styles.answerTop}>
        <View style={styles.number}>
          <Text style={styles.numberText}>{n}</Text>
        </View>
        <Text style={styles.question}>{a.question}</Text>
        <Text style={[styles.score, { color: tone }]}>
          {a.awarded ?? '–'} / {a.maxMarks}
        </Text>
      </View>

      <Text style={styles.label}>STUDENT'S ANSWER · {verdict}</Text>
      <Text style={styles.text}>{a.studentAnswer || 'No answer'}</Text>

      <Text style={styles.label}>CORRECT ANSWER</Text>
      <Text style={styles.text}>{a.correctAnswer}</Text>

      {a.actions.includes('mark') ? (
        <View style={styles.mark}>
          <Text style={styles.markTitle}>MARK THIS ANSWER</Text>
          <View style={styles.markRow}>
            <View>
              <Text style={styles.markLabel}>Marks</Text>
              <TextInput
                value={marks}
                onChangeText={t => setMarks(t.replace(/[^0-9]/g, '').slice(0, 3))}
                keyboardType="number-pad"
                placeholder={`0-${a.maxMarks}`}
                placeholderTextColor={colors.textMuted}
                style={[styles.marksInput, marks !== '' && !valid && styles.inputError]}
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.markLabel}>Feedback to the student (optional)</Text>
              <TextInput
                value={feedback}
                onChangeText={setFeedback}
                multiline
                placeholder="Write a short note"
                placeholderTextColor={colors.textMuted}
                style={styles.feedbackInput}
              />
            </View>
          </View>
          {marks !== '' && !valid ? <Text style={styles.error}>Marks must be from 0 to {a.maxMarks}.</Text> : null}
          <AppButton
            title="Save marks"
            onPress={() => onSave(a.id, entered as number, feedback)}
            disabled={!valid}
            loading={saving}
          />
        </View>
      ) : null}
    </View>
  );
};

interface Props {
  visible: boolean;
  attempt: AttemptDetail | null;
  loading: boolean;
  error: string | null;
  kindLabel: string;
  saving: boolean;
  onClose: () => void;
  onSave: (answerId: string, marks: number, feedback: string) => Promise<boolean>;
}

/** Details of one attempt: result numbers (worked out by the server), every question, marking for long answers */
const AttemptSheet = ({ visible, attempt: a, loading, error, kindLabel, saving, onClose, onSave }: Props) => {
  return (
    <BottomSheet
      visible={visible}
      title={`${kindLabel} attempt`}
      onClose={onClose}
      footer={<AppButton title="Close" variant="outline" onPress={onClose} style={styles.flex} />}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.state} />
      ) : error ? (
        <Text style={[styles.error, styles.state]}>{error}</Text>
      ) : a ? (
        <ScrollView contentContainerStyle={styles.body} bounces={false} keyboardShouldPersistTaps="handled">
          <View style={styles.banner}>
            <View style={styles.bannerIcon}>
              <InboxIcon color={colors.onPrimary} size={24} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.bannerTitle}>{a.student}</Text>
              <Text style={styles.bannerSub}>
                {a.code} · {a.title}
              </Text>
              <View style={styles.bannerPill}>
                <AttemptPill status={a.status} />
              </View>
            </View>
          </View>

          <View style={styles.tiles}>
            <Tile label="Marks" value={`${a.marks} / ${a.totalMarks}`} />
            <Tile label="Result" value={`${a.percent}%`} note={`pass ${a.passPercent}%`} />
            <Tile label="Time taken" value={formatTime(a.timeTaken)} />
            <Tile label="Questions" value={String(a.answers.length)} />
          </View>
          <View style={styles.tiles}>
            <Tile label="Started" value={formatDate(a.startedAt, true)} />
            <Tile label="Submitted" value={formatDate(a.submittedAt, true)} />
          </View>

          <View style={styles.chips}>
            <View style={[styles.chip, { backgroundColor: colors.successSoft }]}>
              <CheckIcon color={colors.success} size={13} strokeWidth={3} />
              <Text style={[styles.chipText, { color: colors.success }]}>{a.correct} correct</Text>
            </View>
            <View style={[styles.chip, { backgroundColor: colors.errorSoft }]}>
              <Text style={[styles.chipText, { color: colors.error }]}>{a.wrong} wrong</Text>
            </View>
          </View>

          <Text style={styles.heading}>Questions served to this student</Text>
          {a.answers.map((x, i) => (
            <AnswerCard key={`${a.id}-${x.id}`} n={i + 1} a={x} saving={saving} onSave={onSave} />
          ))}
        </ScrollView>
      ) : null}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  state: { padding: 32, textAlign: 'center' },
  body: { paddingHorizontal: 16, paddingBottom: 12, gap: 12 },

  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 14,
  },
  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: { fontSize: 17, fontWeight: '800', color: colors.onPrimary },
  bannerSub: { fontSize: 12.5, color: colors.onPrimary, opacity: 0.85, marginTop: 2 },
  bannerPill: { marginTop: 8, alignSelf: 'flex-start' },

  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    flexGrow: 1,
    flexBasis: '40%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 4,
  },
  tileLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase' },
  tileValue: { fontSize: 15, fontWeight: '800', color: colors.text },
  tileNote: { fontSize: 11.5, fontWeight: '600', color: colors.textSecondary },

  chips: { flexDirection: 'row', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  chipText: { fontSize: 12.5, fontWeight: '800' },
  heading: { fontSize: 14.5, fontWeight: '800', color: colors.text, marginTop: 4 },

  answer: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    padding: 12,
    gap: 6,
  },
  answerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  question: { flex: 1, fontSize: 14.5, fontWeight: '700', lineHeight: 20, color: colors.text },
  score: { fontSize: 13, fontWeight: '800' },
  label: { marginTop: 4, fontSize: 11, fontWeight: '700', color: colors.textMuted },
  text: { fontSize: 14, lineHeight: 20, color: colors.text },

  mark: {
    marginTop: 8,
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    padding: 12,
  },
  markTitle: { fontSize: 11.5, fontWeight: '800', color: colors.primary },
  markRow: { flexDirection: 'row', gap: 10 },
  markLabel: { fontSize: 12, fontWeight: '700', color: colors.text, marginBottom: 4 },
  marksInput: {
    width: 78,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    paddingVertical: 0,
  },
  feedbackInput: {
    minHeight: 44,
    maxHeight: 100,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.text,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: colors.error },
  error: { fontSize: 12.5, color: colors.error },
});

export default AttemptSheet;
