import React, { memo, ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { TrashIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import {
  Assessment,
  AssessmentStatus,
  GroupSummary,
  initialsOf,
  Question,
  typeLabel,
} from '../../model/assessment.types';

export const STATUS_TONE: Record<AssessmentStatus, { bg: string; fg: string; label: string }> = {
  draft: { bg: colors.warningSoft, fg: colors.warning, label: 'Draft' },
  published: { bg: colors.successSoft, fg: colors.success, label: 'Published' },
  closed: { bg: '#EEF1F5', fg: colors.textSecondary, label: 'Closed' },
};

export const StatusPill = ({ status }: { status: AssessmentStatus }) => {
  const t = STATUS_TONE[status];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.pillText, { color: t.fg }]}>{t.label}</Text>
    </View>
  );
};

/** Soft grey-blue tag (question type, counts) */
export const Tag = ({ text }: { text: string }) => (
  <View style={styles.tag}>
    <Text style={styles.tagText} numberOfLines={1}>
      {text}
    </Text>
  </View>
);

/** View + Delete buttons (or a spinner while busy) */
const Actions = ({ busy, onView, onDelete }: { busy: boolean; onView: () => void; onDelete: () => void }) =>
  busy ? (
    <ActivityIndicator color={colors.primary} style={styles.spinner} />
  ) : (
    <View style={styles.row}>
      <Pressable
        onPress={onView}
        accessibilityRole="button"
        style={({ pressed }) => [styles.action, styles.actionView, pressed && styles.pressed]}
      >
        <ViewIcon color={colors.primary} size={17} strokeWidth={2.4} />
        <Text style={[styles.actionText, { color: colors.primary }]}>View</Text>
      </Pressable>
      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        style={({ pressed }) => [styles.action, styles.actionDelete, pressed && styles.pressed]}
      >
        <TrashIcon color={colors.error} size={17} strokeWidth={2.4} />
        <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
      </Pressable>
    </View>
  );

const Card = ({ children }: { children: ReactNode }) => <View style={styles.card}>{children}</View>;

/* ---------------- Assessment ---------------- */

interface AssessmentProps {
  assessment: Assessment;
  marks: number;
  questions: number;
  busy: boolean;
  onView: (a: Assessment) => void;
  onDelete: (a: Assessment) => void;
}

export const AssessmentCard = memo(({ assessment: a, marks, questions, busy, onView, onDelete }: AssessmentProps) => (
  <Card>
    <Pressable onPress={() => onView(a)} accessibilityRole="button" style={styles.top}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{initialsOf(a.title)}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={styles.title} numberOfLines={2}>
          {a.title}
        </Text>
        <Text style={styles.sub}>ID {a.id}</Text>
      </View>
      <StatusPill status={a.status} />
    </Pressable>

    <View style={styles.course}>
      <Text style={styles.courseName} numberOfLines={1}>
        {a.course}
      </Text>
      <Text style={styles.sub} numberOfLines={1}>
        {a.module}
        {a.topic ? ` · ${a.topic}` : ''}
      </Text>
    </View>

    <View style={styles.numbers}>
      <View style={styles.num}>
        <Text style={styles.numValue}>{marks}</Text>
        <Text style={styles.numLabel}>Marks</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.num}>
        <Text style={styles.numValue}>{a.passPercent}%</Text>
        <Text style={styles.numLabel}>Pass</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.num}>
        <Text style={styles.numValue}>{questions}</Text>
        <Text style={styles.numLabel}>Questions</Text>
      </View>
    </View>

    <Actions busy={busy} onView={() => onView(a)} onDelete={() => onDelete(a)} />
  </Card>
));

/* ---------------- Question group ---------------- */

interface GroupProps {
  group: GroupSummary;
  busy: boolean;
  onView: (g: GroupSummary) => void;
  onDelete: (g: GroupSummary) => void;
}

export const GroupCard = memo(({ group: g, busy, onView, onDelete }: GroupProps) => (
  <Card>
    <Pressable onPress={() => onView(g)} accessibilityRole="button" style={styles.top}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{initialsOf(g.name)}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={styles.title} numberOfLines={2}>
          {g.name}
        </Text>
        <Text style={styles.sub}>ID {g.id}</Text>
      </View>
    </Pressable>
    <View style={styles.tags}>
      <Tag text={`${g.questions} question${g.questions === 1 ? '' : 's'}`} />
      <Tag text={`${g.marks} marks`} />
      <Tag text={g.usedBy ? `Used by ${g.usedBy}` : 'Not used'} />
    </View>
    <Actions busy={busy} onView={() => onView(g)} onDelete={() => onDelete(g)} />
  </Card>
));

/* ---------------- Question ---------------- */

interface QuestionProps {
  question: Question;
  groupName: string;
  busy: boolean;
  onView: (q: Question) => void;
  onDelete: (q: Question) => void;
}

export const QuestionCard = memo(({ question: q, groupName, busy, onView, onDelete }: QuestionProps) => (
  <Card>
    <Pressable onPress={() => onView(q)} accessibilityRole="button" style={styles.qTop}>
      <Text style={styles.group} numberOfLines={1}>
        {groupName}
      </Text>
      <Text style={styles.question} numberOfLines={3}>
        {q.text}
      </Text>
    </Pressable>
    <View style={styles.tags}>
      <Tag text={typeLabel(q.type)} />
      <Tag text={`${q.marks} mark${q.marks === 1 ? '' : 's'}`} />
      <Tag text={q.image ? 'Has image' : 'No image'} />
    </View>
    <Actions busy={busy} onView={() => onView(q)} onDelete={() => onDelete(q)} />
  </Card>
));

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
    }),
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 14, fontWeight: '800', color: colors.primary },
  title: { fontSize: 15.5, fontWeight: '800', color: colors.text },
  sub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
  course: { backgroundColor: colors.background, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  courseName: { fontSize: 14, fontWeight: '800', color: colors.primary },
  numbers: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingVertical: 10,
  },
  num: { flex: 1, alignItems: 'center' },
  numValue: { fontSize: 16, fontWeight: '800', color: colors.text },
  numLabel: { marginTop: 2, fontSize: 11.5, color: colors.textSecondary },
  divider: { width: 1, height: 28, backgroundColor: colors.border },

  qTop: { gap: 4 },
  group: { fontSize: 12.5, fontWeight: '800', color: colors.primary },
  question: { fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 21 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: colors.background, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },

  row: { flexDirection: 'row', gap: 8 },
  spinner: { height: 42 },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 13,
  },
  actionView: { backgroundColor: colors.primarySoft },
  actionDelete: { backgroundColor: colors.errorSoft },
  actionText: { fontSize: 13.5, fontWeight: '800' },

  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 12, fontWeight: '800' },
});
