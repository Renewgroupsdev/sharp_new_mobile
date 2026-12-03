import React, { memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { TrashIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import { Assignment, AssignmentStatus, fileSize, initialsOf } from '../../model/assignment.types';
import { can } from '../../model/common.types';

export const STATUS_TONE: Record<AssignmentStatus, { bg: string; fg: string; label: string }> = {
  draft: { bg: colors.warningSoft, fg: colors.warning, label: 'Draft' },
  published: { bg: colors.successSoft, fg: colors.success, label: 'Published' },
  closed: { bg: '#EEF1F5', fg: colors.textSecondary, label: 'Closed' },
};

export const StatusPill = ({ status }: { status: AssignmentStatus }) => {
  const t = STATUS_TONE[status] ?? { bg: '#EEF1F5', fg: colors.textSecondary, label: String(status) };
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.pillText, { color: t.fg }]}>{t.label}</Text>
    </View>
  );
};

interface Props {
  assignment: Assignment;
  busy: boolean;
  onView: (a: Assignment) => void;
  onDelete: (a: Assignment) => void;
  onStudents: (a: Assignment) => void;
}

/** One assignment: title, course / module, due date, marks, document, View + Delete */
const AssignmentCard = ({ assignment: a, busy, onView, onDelete, onStudents }: Props) => (
  <View style={styles.card}>
    <Pressable onPress={() => onView(a)} accessibilityRole="button" style={styles.top}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{initialsOf(a.title)}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {a.title}
        </Text>
        <Pressable
          onPress={() => onStudents(a)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${a.studentsCount} students, show list`}
          style={styles.studentsLink}
        >
          <Text style={styles.studentsText}>
            {a.studentsCount} student{a.studentsCount === 1 ? '' : 's'} ›
          </Text>
        </Pressable>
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
        <Text style={styles.numValue}>{formatDate(a.dueDate)}</Text>
        <Text style={styles.numLabel}>Due date</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.num}>
        <Text style={styles.numValue}>
          {a.marks} · {a.minPercent}%
        </Text>
        <Text style={styles.numLabel}>Marks · min</Text>
      </View>
    </View>

    <Text style={styles.file} numberOfLines={1}>
      {a.attachment ? `📎 ${a.attachment.name} (${fileSize(a.attachment.sizeKb)})` : 'No document attached'}
    </Text>

    {busy ? (
      <ActivityIndicator color={colors.primary} style={styles.spinner} />
    ) : (
      <View style={styles.row}>
        {can(a.actions, 'view') ? (
          <Pressable
            onPress={() => onView(a)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.action, styles.actionView, pressed && styles.pressed]}
          >
            <ViewIcon color={colors.primary} size={17} strokeWidth={2.4} />
            <Text style={[styles.actionText, { color: colors.primary }]}>View</Text>
          </Pressable>
        ) : null}
        {can(a.actions, 'delete') ? (
          <Pressable
            onPress={() => onDelete(a)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.action, styles.actionDelete, pressed && styles.pressed]}
          >
            <TrashIcon color={colors.error} size={17} strokeWidth={2.4} />
            <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
          </Pressable>
        ) : null}
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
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
  info: { flex: 1 },
  title: { fontSize: 15.5, fontWeight: '800', color: colors.text },
  studentsLink: { alignSelf: 'flex-start', marginTop: 4, backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  studentsText: { fontSize: 12, fontWeight: '800', color: colors.primary },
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
  numValue: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  numLabel: { marginTop: 2, fontSize: 11.5, color: colors.textSecondary },
  divider: { width: 1, height: 28, backgroundColor: colors.border },
  file: { fontSize: 12.5, color: colors.textSecondary },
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
  pressed: { opacity: 0.7 },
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

export default memo(AssignmentCard);
