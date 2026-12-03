import React, { ComponentType, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, BottomSheet } from '../../../../shared/components';
import {
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  EditIcon,
  LayersIcon,
  PlayIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { FileTextIcon, UsersIcon } from '../../../../shared/icons/MenuIcons';
import { Course, lessonCount, LessonType } from '../../model/course.types';
import { Cover, StatusPill } from './CourseCard';

const LESSON_ICON: Record<LessonType, ComponentType<IconProps>> = {
  video: PlayIcon,
  document: FileTextIcon,
  task: EditIcon,
};

interface Props {
  course: Course | null;
  onClose: () => void;
  onApprove: (c: Course) => void;
  onStudents: (c: Course) => void;
}

const Stat = ({
  Icon,
  value,
  label,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  value: string;
  label: string;
  onPress?: () => void;
}) => (
  <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined} style={styles.stat}>
    <Icon color={colors.primary} size={18} />
    <Text style={styles.statValue}>{value}</Text>
    <Text style={[styles.statLabel, onPress && styles.statLink]}>{label}{onPress ? ' ›' : ''}</Text>
  </Pressable>
);

const Field = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={styles.fieldValue}>{value || '—'}</Text>
  </View>
);

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {children}
  </View>
);

const ChapterBlock = ({ chapter, index }: { chapter: Course['chapters'][number]; index: number }) => {
  const [open, setOpen] = useState(true);
  return (
    <View style={styles.chapter}>
      <Pressable onPress={() => setOpen(o => !o)} accessibilityRole="button" style={styles.chapterHead}>
        <View style={styles.chapterNo}>
          <Text style={styles.chapterNoText}>{index + 1}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.chapterTitle}>{chapter.title}</Text>
          <Text style={styles.muted}>
            {chapter.lessons.length} lesson{chapter.lessons.length === 1 ? '' : 's'}
          </Text>
        </View>
        <View style={open ? styles.flip : undefined}>
          <ChevronDownIcon color={colors.textSecondary} size={18} />
        </View>
      </Pressable>
      {open
        ? chapter.lessons.map(l => {
            const Icon = LESSON_ICON[l.type];
            return (
              <View key={l.id} style={styles.lesson}>
                <Icon color={colors.primary} size={16} />
                <Text style={[styles.lessonTitle, styles.flex]} numberOfLines={2}>
                  {l.title}
                </Text>
                <Text style={styles.muted}>{l.minutes} min</Text>
              </View>
            );
          })
        : null}
    </View>
  );
};

/** Read-only details of one course. Draft courses also get an Approve button. */
const CourseDetailsSheet = ({ course: c, onClose, onApprove, onStudents }: Props) => (
  <BottomSheet
    visible={!!c}
    title="Course details"
    onClose={onClose}
    footer={
      c ? (
        <>
          <AppButton title="Close" variant="outline" onPress={onClose} style={styles.flex} />
          {c.actions.includes('approve') ? (
            <AppButton title="Approve" onPress={() => onApprove(c)} style={styles.flex} />
          ) : null}
        </>
      ) : undefined
    }
  >
    {c ? (
      <ScrollView contentContainerStyle={styles.body} bounces={false}>
        {/* Banner */}
        <View style={styles.banner}>
          <Cover course={c} size={56} />
          <View style={styles.flex}>
            <View style={styles.tags}>
              <View style={styles.categoryTag}>
                <Text style={styles.categoryTagText}>{c.category}</Text>
              </View>
              <StatusPill status={c.status} />
            </View>
            <Text style={styles.title}>{c.title}</Text>
            <Text style={styles.muted}>
              {c.level} · {c.delivery} · {c.durationHours} hours
            </Text>
            <Text style={styles.muted}>Mentor: {c.mentors.join(', ') || '—'}</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat Icon={UsersIcon} value={String(c.students)} label="Students" onPress={() => onStudents(c)} />
          <Stat Icon={LayersIcon} value={String(c.chapters.length)} label="Modules" />
          <Stat Icon={PlayIcon} value={String(lessonCount(c))} label="Topics" />
          <Stat Icon={ClockIcon} value={`${c.durationHours}h`} label="Duration" />
        </View>

        <Card title="Course info">
          <View style={styles.fields}>
            <Field label="Code" value={c.code} />
            <Field label="Scope" value={c.scope} />
            <Field label="Delivery" value={`${c.delivery} · ${c.level}`} />
            <Field label="Mentors" value={c.mentors.join(', ')} />
          </View>
          <Field label="Batches" value={c.batches.join(', ')} />
        </Card>

        <Card title="About this course">
          <Text style={styles.text}>{c.about || '—'}</Text>
        </Card>

        <Card title="What you will learn">
          {c.learn.length === 0 ? <Text style={styles.muted}>—</Text> : null}
          {c.learn.map(item => (
            <View key={item} style={styles.bullet}>
              <CheckIcon color={colors.success} size={16} strokeWidth={3} />
              <Text style={[styles.text, styles.flex]}>{item}</Text>
            </View>
          ))}
        </Card>

        <Card title="Requirements">
          {c.requirements.length === 0 ? <Text style={styles.muted}>—</Text> : null}
          {c.requirements.map(item => (
            <View key={item} style={styles.bullet}>
              <Text style={styles.dotText}>•</Text>
              <Text style={[styles.text, styles.flex]}>{item}</Text>
            </View>
          ))}
        </Card>

        <Card title={`Curriculum · ${c.chapters.length} chapters · ${lessonCount(c)} lessons`}>
          {c.chapters.map((ch, i) => (
            <ChapterBlock key={ch.id} chapter={ch} index={i} />
          ))}
        </Card>
      </ScrollView>
    ) : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flip: { transform: [{ rotate: '180deg' }] },
  body: { paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  muted: { fontSize: 12.5, color: colors.textSecondary },
  text: { fontSize: 14, lineHeight: 20, color: colors.text },

  banner: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.primarySoft,
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
  },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  categoryTag: { backgroundColor: colors.surface, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  categoryTagText: { fontSize: 12, fontWeight: '800', color: colors.textSecondary },
  title: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: 2 },

  stats: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 11.5, color: colors.textSecondary },
  statLink: { color: colors.primary, fontWeight: '700' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: colors.primary },
  fields: { flexDirection: 'row', flexWrap: 'wrap' },
  field: { width: '50%', paddingVertical: 6, paddingRight: 8 },
  fieldLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  fieldValue: { marginTop: 2, fontSize: 14.5, fontWeight: '700', color: colors.text },
  bullet: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  dotText: { fontSize: 16, lineHeight: 20, color: colors.primary },

  chapter: { backgroundColor: colors.background, borderRadius: 14, overflow: 'hidden' },
  chapterHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, backgroundColor: colors.primarySoft },
  chapterNo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNoText: { fontSize: 13, fontWeight: '800', color: colors.onPrimary },
  chapterTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  lesson: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10 },
  lessonTitle: { fontSize: 13.5, color: colors.text },
});

export default CourseDetailsSheet;
