import React, { ComponentType, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDateRange } from '../../../../core/utils/dateUtils';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { TrashIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { CourseIcon, InstituteIcon } from '../../../../shared/icons/MenuIcons';
import { Batch, hasAction } from '../../model/batch.types';
import { BatchBadge, BatchStatusPill } from './BatchCard';

interface Props {
  batch: Batch | null;
  onClose: () => void;
  onEdit: (b: Batch) => void;
  onDelete: (b: Batch) => void;
}

const Cell = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.cell}>
    <Text style={styles.cellLabel}>{label}</Text>
    <Text style={styles.cellValue}>{value}</Text>
  </View>
);

const Section = ({
  Icon,
  title,
  hint,
  children,
}: {
  Icon: ComponentType<IconProps>;
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <View style={styles.section}>
    <View style={styles.sectionHead}>
      <View style={styles.sectionIcon}>
        <Icon color={colors.primary} size={16} strokeWidth={2} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionLine} />
    </View>
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    {children}
  </View>
);

const Row = ({ title, trailing }: { title: string; trailing?: string }) => (
  <View style={styles.row}>
    <Text style={styles.rowTitle} numberOfLines={2}>
      {title}
    </Text>
    {trailing ? <Text style={styles.rowTrailing}>{trailing}</Text> : null}
  </View>
);

/** Everything about one batch: schedule, numbers, courses and institutes */
const BatchDetailsSheet = ({
  batch: b,
  onClose,
  onEdit,
  onDelete,
}: Props) => {
  const batchCourses = b?.courses ?? [];
  const batchInstitutes = b?.institutes ?? [];
  const allInstitutes = !!b && b.instituteIds.length === 0;

  return (
    <BottomSheet
      visible={!!b}
      onClose={onClose}
      footer={
        b ? (
          <>
            {hasAction(b, 'delete') ? (
              <Pressable
                onPress={() => onDelete(b)}
                accessibilityRole="button"
                accessibilityLabel="Delete batch"
                style={({ pressed }) => [
                  styles.delete,
                  pressed && styles.pressed,
                ]}
              >
                <TrashIcon color={colors.error} size={20} strokeWidth={2} />
              </Pressable>
            ) : null}
            <AppButton
              title="Close"
              variant="outline"
              onPress={onClose}
              style={styles.flex}
            />
            {hasAction(b, 'edit') ? (
              <AppButton
                title="Edit batch"
                onPress={() => onEdit(b)}
                style={styles.flex}
              />
            ) : null}
          </>
        ) : undefined
      }
    >
      {b ? (
        <ScrollView contentContainerStyle={styles.content} bounces={false}>
          <View style={styles.head}>
            <BatchBadge size={56} />
            <View style={styles.headText}>
              <Text style={styles.name} numberOfLines={2}>
                {b.name}
              </Text>
              <View style={styles.statusWrap}>
                <BatchStatusPill status={b.status} label={b.statusLabel} />
              </View>
            </View>
          </View>

          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <Cell
                label="DURATION"
                value={formatDateRange(b.startDate, b.endDate)}
              />
            </View>
            <View style={styles.gridRow}>
              <Cell label="SEATS" value={String(b.seats)} />
              <Cell label="STUDENTS" value={String(b.students)} />
              <Cell label="MENTORS" value={String(b.mentors)} />
            </View>
          </View>

          <Section Icon={CourseIcon} title="Courses">
            {batchCourses.length === 0 ? (
              <Text style={styles.empty}>No courses added to this batch.</Text>
            ) : (
              batchCourses.map(c => (
                <Row
                  key={c.id}
                  title={c.name}
                  trailing={`All ${b.students} student${
                    b.students === 1 ? '' : 's'
                  } enrolled`}
                />
              ))
            )}
          </Section>

          <Section
            Icon={InstituteIcon}
            title="Institutes"
            hint={
              allInstitutes
                ? 'All institutes take part in this batch.'
                : undefined
            }
          >
            {batchInstitutes.map(i => (
              <Row key={i.id} title={i.name} />
            ))}
          </Section>
        </ScrollView>
      ) : null}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  content: { paddingHorizontal: 20, paddingBottom: 12, gap: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 4 },
  headText: { flex: 1 },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
  statusWrap: { marginTop: 6, alignItems: 'flex-start' },

  grid: { gap: 8 },
  gridRow: { flexDirection: 'row', gap: 8 },
  cell: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cellLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: colors.textMuted,
  },
  cellValue: {
    marginTop: 3,
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },

  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', color: colors.text },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border },
  hint: { fontSize: 13, color: colors.textSecondary },
  empty: { fontSize: 13.5, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  rowTitle: { flex: 1, fontSize: 14.5, fontWeight: '700', color: colors.text },
  rowTrailing: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },

  delete: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default BatchDetailsSheet;
