import React, { ComponentType, memo } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { CheckIcon, TrashIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { Course, CourseStatus, initialOf, lessonCount } from '../../model/course.types';

export const STATUS_TONE: Record<CourseStatus, { bg: string; fg: string; label: string }> = {
  draft: { bg: colors.warningSoft, fg: colors.warning, label: 'Draft' },
  published: { bg: colors.successSoft, fg: colors.success, label: 'Published' },
  archived: { bg: '#EEF1F5', fg: colors.textSecondary, label: 'Archived' },
};

export const StatusPill = ({ status }: { status: CourseStatus }) => {
  const t = STATUS_TONE[status] ?? { bg: '#EEF1F5', fg: colors.textSecondary, label: String(status) };
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.pillText, { color: t.fg }]}>{t.label}</Text>
    </View>
  );
};

/** Cover image when the API sends one, else a coloured initial */
export const Cover = ({ course, size = 52 }: { course: Course; size?: number }) =>
  course.thumbnail ? (
    <Image source={{ uri: course.thumbnail }} style={{ width: size, height: size, borderRadius: size * 0.3 }} />
  ) : (
    <View style={[styles.cover, { width: size, height: size, borderRadius: size * 0.3 }]}>
      <Text style={[styles.coverText, { fontSize: size * 0.42 }]}>{initialOf(course.title)}</Text>
    </View>
  );

const Chip = ({ text }: { text: string }) => (
  <View style={styles.chip}>
    <Text style={styles.chipText} numberOfLines={1}>
      {text}
    </Text>
  </View>
);

const Action = ({
  Icon,
  label,
  tone,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  tone: 'blue' | 'green' | 'red';
  onPress: () => void;
}) => {
  const fg = tone === 'blue' ? colors.primary : tone === 'green' ? colors.success : colors.error;
  const bg = tone === 'blue' ? colors.primarySoft : tone === 'green' ? colors.successSoft : colors.errorSoft;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.action, { backgroundColor: bg }, pressed && styles.pressed]}
    >
      <Icon color={fg} size={17} strokeWidth={2.4} />
      <Text style={[styles.actionText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
};

interface Props {
  course: Course;
  busy: boolean;
  onView: (c: Course) => void;
  onApprove: (c: Course) => void;
  onDelete: (c: Course) => void;
  onStudents: (c: Course) => void;
}

/** One course. Buttons follow the row's `actions` from the server. */
const CourseCard = ({ course: c, busy, onView, onApprove, onDelete, onStudents }: Props) => (
  <View style={styles.card}>
    <Pressable onPress={() => onView(c)} accessibilityRole="button" style={styles.top}>
      <Cover course={c} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {c.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {c.code} · {c.category}
        </Text>
      </View>
      <StatusPill status={c.status} />
    </Pressable>

    <Text style={styles.mentor} numberOfLines={1}>
      Mentor: {c.mentors.join(', ') || '—'}
    </Text>

    <View style={styles.chips}>
      <Chip text={`${c.delivery} · ${c.level}`} />
      <Chip text={`${c.durationHours} h`} />
      {c.chapters.length > 0 ? <Chip text={`${c.chapters.length} ch · ${lessonCount(c)} lessons`} /> : null}
      <Pressable
        onPress={() => onStudents(c)}
        accessibilityRole="button"
        accessibilityLabel={`${c.students} students, show list`}
        style={({ pressed }) => [styles.chip, styles.chipLink, pressed && styles.pressed]}
      >
        <Text style={[styles.chipText, styles.chipLinkText]}>
          {c.students} student{c.students === 1 ? '' : 's'} ›
        </Text>
      </Pressable>
    </View>

    {busy ? (
      <ActivityIndicator color={colors.primary} style={styles.spinner} />
    ) : (
      <View style={styles.row}>
        {c.actions.includes('view') ? (
          <Action Icon={ViewIcon} label="View" tone="blue" onPress={() => onView(c)} />
        ) : null}
        {c.actions.includes('approve') ? (
          <Action Icon={CheckIcon} label="Approve" tone="green" onPress={() => onApprove(c)} />
        ) : null}
        {c.actions.includes('delete') ? (
          <Action Icon={TrashIcon} label="Delete" tone="red" onPress={() => onDelete(c)} />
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
  info: { flex: 1 },
  title: { fontSize: 15.5, fontWeight: '800', color: colors.text },
  sub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
  mentor: { fontSize: 13, color: colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { backgroundColor: colors.background, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  chipLink: { backgroundColor: colors.primarySoft },
  chipLinkText: { color: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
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
  actionText: { fontSize: 13.5, fontWeight: '800' },
  pressed: { opacity: 0.7 },
  cover: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  coverText: { fontWeight: '800', color: colors.primary },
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

export default memo(CourseCard);
