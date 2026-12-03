import React, { ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { CheckIcon } from '../../../../shared/icons/ActionIcons';
import { CertificateIcon, CircleCheckIcon } from '../../../../shared/icons/MenuIcons';
import {
  Assessment,
  GroupSummary,
  Question,
  typeLabel,
} from '../../model/assessment.types';
import { StatusPill, Tag } from './AssessmentCards';

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {children}
  </View>
);

const Footer = ({ onClose, onDelete }: { onClose: () => void; onDelete: () => void }) => (
  <>
    <AppButton title="Close" variant="outline" onPress={onClose} style={styles.flex} />
    <AppButton title="Delete" variant="danger" onPress={onDelete} style={styles.flex} />
  </>
);

const QuestionLine = ({ q }: { q: Question }) => (
  <View style={styles.qLine}>
    <Text style={[styles.qText, styles.flex]} numberOfLines={3}>
      {q.text}
    </Text>
    <Tag text={`${q.marks}m`} />
  </View>
);

/* ---------------- Assessment ---------------- */

interface AssessmentSheetProps {
  assessment: Assessment | null;
  marks: number;
  groups: GroupSummary[];
  questions: Question[];
  onClose: () => void;
  onDelete: (a: Assessment) => void;
}

export const AssessmentSheet = ({ assessment: a, marks, groups, questions, onClose, onDelete }: AssessmentSheetProps) => (
  <BottomSheet
    visible={!!a}
    title="Assessment details"
    onClose={onClose}
    footer={a ? <Footer onClose={onClose} onDelete={() => onDelete(a)} /> : undefined}
  >
    {a ? (
      <ScrollView contentContainerStyle={styles.body} bounces={false}>
        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <CircleCheckIcon color={colors.onPrimary} size={24} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.bannerTitle}>{a.title}</Text>
            <View style={styles.tags}>
              <View style={styles.typeTag}>
                <Text style={styles.typeTagText}>Assessment</Text>
              </View>
              <StatusPill status={a.status} />
            </View>
          </View>
        </View>

        <View style={styles.tiles}>
          <View style={styles.tile}>
            <CertificateIcon color={colors.primary} size={20} />
            <Text style={styles.tileLabel}>Marks</Text>
            <Text style={styles.tileValue}>{marks} in total</Text>
          </View>
          <View style={styles.tile}>
            <CheckIcon color={colors.primary} size={20} />
            <Text style={styles.tileLabel}>Pass</Text>
            <Text style={styles.tileValue}>{a.passPercent}%</Text>
          </View>
        </View>

        <Card title="Course · module · topic">
          <Text style={styles.text}>{[a.course, a.module, a.topic].filter(Boolean).join(' · ')}</Text>
        </Card>

        <Card title="Question groups used">
          {groups.length === 0 ? <Text style={styles.muted}>No question groups chosen yet.</Text> : null}
          {groups.map(g => (
            <View key={g.id} style={styles.groupLine}>
              <Text style={[styles.groupName, styles.flex]} numberOfLines={1}>
                {g.name}
              </Text>
              <Text style={styles.muted}>
                {g.questions} question{g.questions === 1 ? '' : 's'} · {g.marks} marks
              </Text>
            </View>
          ))}
        </Card>

        {questions.length > 0 ? (
          <Card title={`Questions · ${questions.length}`}>
            {questions.map(q => (
              <QuestionLine key={q.id} q={q} />
            ))}
          </Card>
        ) : null}
      </ScrollView>
    ) : null}
  </BottomSheet>
);

/* ---------------- Question group ---------------- */

export const GroupSheet = ({
  group: g,
  questions,
  onClose,
  onDelete,
}: {
  group: GroupSummary | null;
  questions: Question[];
  onClose: () => void;
  onDelete: (g: GroupSummary) => void;
}) => (
  <BottomSheet
    visible={!!g}
    title="Question group"
    onClose={onClose}
    footer={g ? <Footer onClose={onClose} onDelete={() => onDelete(g)} /> : undefined}
  >
    {g ? (
      <ScrollView contentContainerStyle={styles.body} bounces={false}>
        <View style={styles.banner}>
          <View style={styles.flex}>
            <Text style={styles.bannerTitle}>{g.name}</Text>
            <View style={styles.tags}>
              <View style={styles.typeTag}>
                <Text style={styles.typeTagText}>{g.questions} questions</Text>
              </View>
              <View style={styles.typeTag}>
                <Text style={styles.typeTagText}>{g.marks} marks</Text>
              </View>
              <View style={styles.typeTag}>
                <Text style={styles.typeTagText}>{g.usedBy ? `Used by ${g.usedBy}` : 'Not used'}</Text>
              </View>
            </View>
          </View>
        </View>
        <Card title="Questions">
          {questions.length === 0 ? <Text style={styles.muted}>No questions in this group.</Text> : null}
          {questions.map(q => (
            <QuestionLine key={q.id} q={q} />
          ))}
        </Card>
      </ScrollView>
    ) : null}
  </BottomSheet>
);

/* ---------------- Question ---------------- */

export const QuestionSheet = ({
  question: q,
  groupName,
  onClose,
  onDelete,
}: {
  question: Question | null;
  groupName: string;
  onClose: () => void;
  onDelete: (q: Question) => void;
}) => (
  <BottomSheet
    visible={!!q}
    title="Question"
    onClose={onClose}
    footer={q ? <Footer onClose={onClose} onDelete={() => onDelete(q)} /> : undefined}
  >
    {q ? (
      <ScrollView contentContainerStyle={styles.body} bounces={false}>
        <View style={styles.tags}>
          <Tag text={groupName} />
          <Tag text={typeLabel(q.type)} />
          <Tag text={`${q.marks} mark${q.marks === 1 ? '' : 's'}`} />
        </View>

        <Card title="Question">
          <Text style={styles.question}>{q.text}</Text>
          {q.image ? <Image source={{ uri: q.image }} style={styles.image} resizeMode="contain" /> : null}
        </Card>

        {q.options.length > 0 ? (
          <Card title="Answer choices">
            {q.options.map(o => (
              <View key={o.text} style={[styles.option, o.correct && styles.optionCorrect]}>
                <View style={[styles.optionMark, o.correct && styles.optionMarkOn]}>
                  {o.correct ? <CheckIcon color={colors.onPrimary} size={13} strokeWidth={3.2} /> : null}
                </View>
                <Text style={[styles.optionText, styles.flex, o.correct && styles.optionTextOn]}>{o.text}</Text>
              </View>
            ))}
          </Card>
        ) : (
          <Card title="Answer">
            <Text style={styles.muted}>Long answer: marked by a mentor.</Text>
          </Card>
        )}
      </ScrollView>
    ) : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  muted: { fontSize: 12.5, color: colors.textSecondary },
  text: { fontSize: 14.5, lineHeight: 21, color: colors.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },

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
  bannerTitle: { fontSize: 16.5, fontWeight: '800', color: colors.onPrimary, marginBottom: 8 },
  typeTag: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  typeTagText: { fontSize: 12, fontWeight: '800', color: colors.onPrimary },

  tiles: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  tileLabel: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase' },
  tileValue: { fontSize: 15, fontWeight: '800', color: colors.text },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: colors.primary },
  groupLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  groupName: { fontSize: 14, fontWeight: '700', color: colors.text },
  qLine: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  qText: { fontSize: 14, color: colors.text },

  question: { fontSize: 16, fontWeight: '700', lineHeight: 23, color: colors.text },
  image: { width: '100%', height: 180, borderRadius: 12, backgroundColor: colors.background },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionCorrect: { backgroundColor: colors.successSoft, borderColor: colors.success },
  optionMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionMarkOn: { backgroundColor: colors.success, borderColor: colors.success },
  optionText: { fontSize: 14.5, color: colors.text },
  optionTextOn: { fontWeight: '800', color: colors.success },
});
