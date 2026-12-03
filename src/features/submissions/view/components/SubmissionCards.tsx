import React, { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { ChevronDownIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import {
  AssignmentStatus,
  AssignmentSubmission,
  Attempt,
  AttemptStatus,
  StudentAttempts,
  formatDate,
  initialsOf,
} from '../../model/submission.types';

type Tone = { bg: string; fg: string; label: string };

const ATTEMPT_TONE: Record<AttemptStatus, Tone> = {
  passed: { bg: colors.successSoft, fg: colors.success, label: 'Passed' },
  failed: { bg: colors.errorSoft, fg: colors.error, label: 'Not passed' },
  review: { bg: colors.warningSoft, fg: colors.warning, label: 'Needs review' },
  timedout: { bg: '#EEF1F5', fg: colors.textSecondary, label: 'Timed out' },
  progress: { bg: colors.primarySoft, fg: colors.primary, label: 'In progress' },
};

const ASSIGN_TONE: Record<AssignmentStatus, Tone> = {
  waiting: { bg: colors.warningSoft, fg: colors.warning, label: 'Waiting for review' },
  under_review: { bg: colors.primarySoft, fg: colors.primary, label: 'Under review' },
  graded: { bg: colors.successSoft, fg: colors.success, label: 'Graded' },
};

const Pill = ({ tone }: { tone: Tone }) => (
  <View style={[styles.pill, { backgroundColor: tone.bg }]}>
    <View style={[styles.dot, { backgroundColor: tone.fg }]} />
    <Text style={[styles.pillText, { color: tone.fg }]}>{tone.label}</Text>
  </View>
);

const NEUTRAL: Tone = { bg: '#EEF1F5', fg: colors.textSecondary, label: '' };

/** Colour comes from the status, the text from the server's status_label when it sent one */
export const AttemptPill = ({ status, label }: { status: AttemptStatus; label?: string }) => {
  const tone = ATTEMPT_TONE[status] ?? NEUTRAL;
  return <Pill tone={{ ...tone, label: label || tone.label || status }} />;
};
export const AssignmentPill = ({ status, label }: { status: AssignmentStatus; label?: string }) => {
  const tone = ASSIGN_TONE[status] ?? NEUTRAL;
  return <Pill tone={{ ...tone, label: label || tone.label || status }} />;
};

const Avatar = ({ name }: { name: string }) => (
  <View style={styles.avatar}>
    <Text style={styles.avatarText}>{initialsOf(name)}</Text>
  </View>
);

/* ---------------- Student with attempts (quiz / assessment) ---------------- */

interface StudentProps {
  row: StudentAttempts;
  open: boolean;
  onToggle: (id: string) => void;
  onView: (rowId: string, attemptId: string) => void;
}

const AttemptLine = ({ a, onView }: { a: Attempt; onView: () => void }) => {
  const canView = a.actions.includes('view');
  return (
    <Pressable
      onPress={onView}
      disabled={!canView}
      accessibilityRole="button"
      style={({ pressed }) => [styles.attempt, pressed && styles.pressed]}
    >
      <View style={styles.attemptNo}>
        <Text style={styles.attemptNoText}>{a.no}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={styles.attemptTitle}>
          Attempt {a.no} · {a.percent}%
        </Text>
        <Text style={styles.sub}>{formatDate(a.submittedAt, true)}</Text>
      </View>
      <AttemptPill status={a.status} />
      {canView ? <ViewIcon color={colors.primary} size={18} strokeWidth={2.4} /> : null}
    </Pressable>
  );
};

export const StudentCard = memo(({ row, open, onToggle, onView }: StudentProps) => {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Avatar name={row.student} />
        <View style={styles.flex}>
          <Text style={styles.title} numberOfLines={1}>
            {row.student}
          </Text>
          <Text style={styles.sub}>{row.code}</Text>
        </View>
        <AttemptPill status={row.status} label={row.statusLabel} />
      </View>

      <View style={styles.course}>
        <Text style={styles.courseName} numberOfLines={1}>
          {row.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {row.course}
        </Text>
      </View>

      <View style={styles.numbers}>
        <View style={styles.num}>
          <Text style={styles.numValue}>{row.attemptsCount}</Text>
          <Text style={styles.numLabel}>Attempts</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.num}>
          <Text style={styles.numValue}>{row.bestPercent}%</Text>
          <Text style={styles.numLabel}>Best</Text>
        </View>
        <View style={styles.divider} />
        <View style={[styles.num, styles.numWide]}>
          <Text style={styles.numValueSmall}>{formatDate(row.lastAttemptAt)}</Text>
          <Text style={styles.numLabel}>Last attempt</Text>
        </View>
      </View>

      <Pressable
        onPress={() => onToggle(row.id)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
      >
        <Text style={styles.toggleText}>{open ? 'Hide attempts' : 'Show attempts'}</Text>
        <View style={open ? styles.flip : undefined}>
          <ChevronDownIcon color={colors.primary} size={18} />
        </View>
      </Pressable>

      {open ? (
        <View style={styles.attempts}>
          {[...row.attempts]
            .sort((a, b) => b.no - a.no)
            .map(a => (
              <AttemptLine key={a.id} a={a} onView={() => onView(row.id, a.id)} />
            ))}
        </View>
      ) : null}
    </View>
  );
});

/* ---------------- Assignment submission ---------------- */

export const AssignmentCard = memo(({ item: s }: { item: AssignmentSubmission }) => (
  <View style={styles.card}>
    <View style={styles.top}>
      <Avatar name={s.student} />
      <View style={styles.flex}>
        <Text style={styles.title} numberOfLines={1}>
          {s.student}
        </Text>
        <Text style={styles.sub}>
          {s.code} · v{s.version}
        </Text>
      </View>
      <AssignmentPill status={s.status} label={s.statusLabel} />
    </View>

    <View style={styles.course}>
      <Text style={styles.courseName} numberOfLines={2}>
        {s.assignment}
      </Text>
      <Text style={styles.sub} numberOfLines={1}>
        {s.course}
      </Text>
    </View>

    <View style={styles.numbers}>
      <View style={styles.num}>
        <Text style={styles.numValueSmall}>{formatDate(s.due)}</Text>
        <Text style={styles.numLabel}>Due</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.num}>
        <Text style={styles.numValueSmall}>{formatDate(s.submitted)}</Text>
        <Text style={styles.numLabel}>Submitted</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.num}>
        <Text style={styles.numValue}>{s.score === null ? '—' : `${s.score} / ${s.outOf}`}</Text>
        <Text style={styles.numLabel}>Score</Text>
      </View>
    </View>

    {s.review ? (
      <View style={styles.review}>
        <Text style={styles.reviewLabel}>Review</Text>
        <Text style={styles.reviewText}>{s.review}</Text>
      </View>
    ) : null}
  </View>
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 14, fontWeight: '800', color: colors.primary },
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
  numWide: { flex: 1.4 },
  numValue: { fontSize: 16, fontWeight: '800', color: colors.text },
  numValueSmall: { fontSize: 13, fontWeight: '800', color: colors.text },
  numLabel: { marginTop: 2, fontSize: 11.5, color: colors.textSecondary },
  divider: { width: 1, height: 28, backgroundColor: colors.border },

  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
  },
  toggleText: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
  flip: { transform: [{ rotate: '180deg' }] },
  attempts: { gap: 8 },
  attempt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  attemptNo: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attemptNoText: { fontSize: 13, fontWeight: '800', color: colors.onPrimary },
  attemptTitle: { fontSize: 14, fontWeight: '800', color: colors.text },

  review: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  reviewLabel: { fontSize: 12.5, fontWeight: '800', color: colors.textSecondary },
  reviewText: { flex: 1, fontSize: 13.5, color: colors.text },

  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 11.5, fontWeight: '800' },
});
