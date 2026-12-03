import React, { ComponentType, memo } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDateRange } from '../../../../core/utils/dateUtils';
import {
  EditIcon,
  LayersIcon,
  TrashIcon,
  ViewIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { InstituteIcon } from '../../../../shared/icons/MenuIcons';
import { Batch, BatchStatus, hasAction } from '../../model/batch.types';

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  upcoming: { bg: colors.primarySoft, fg: colors.primary },
  in_progress: { bg: colors.successSoft, fg: '#178A52' },
  closed: { bg: '#EEF1F5', fg: colors.textSecondary },
};

export const BatchStatusPill = ({
  status,
  label,
}: {
  status: BatchStatus;
  label?: string;
}) => {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.closed;
  return (
    <View style={[styles.pill, { backgroundColor: s.bg }]}>
      <View style={[styles.pillDot, { backgroundColor: s.fg }]} />
      <Text style={[styles.pillText, { color: s.fg }]}>{label ?? status}</Text>
    </View>
  );
};

export const BatchBadge = ({ size = 48 }: { size?: number }) => (
  <View
    style={[
      styles.badge,
      { width: size, height: size, borderRadius: size * 0.3 },
    ]}
  >
    <LayersIcon color={colors.onPrimary} size={size * 0.48} strokeWidth={2} />
  </View>
);

const Mini = ({ value, label }: { value: string | number; label: string }) => (
  <View style={styles.mini}>
    <Text style={styles.miniValue}>{value}</Text>
    <Text style={styles.miniLabel}>{label}</Text>
  </View>
);

const ActionButton = ({
  Icon,
  label,
  onPress,
  danger,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={4}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [
      styles.action,
      danger && styles.actionDanger,
      pressed && styles.dim,
    ]}
  >
    <Icon
      color={danger ? colors.error : colors.primary}
      size={19}
      strokeWidth={2}
    />
  </Pressable>
);

interface Props {
  batch: Batch;
  /** "All institutes" or "3 institutes" */
  instituteText: string;
  busy: boolean;
  onView: (b: Batch) => void;
  onEdit: (b: Batch) => void;
  onDelete: (b: Batch) => void;
}

/** One batch: name + dates, status, numbers, seat usage and the three actions */
const BatchCard = ({
  batch: b,
  instituteText,
  busy,
  onView,
  onEdit,
  onDelete,
}: Props) => {
  const used = b.seats > 0 ? Math.min(1, b.students / b.seats) : 0;
  return (
    <Pressable
      onPress={() => onView(b)}
      accessibilityRole="button"
      accessibilityLabel={`${b.name}, ${b.statusLabel}, ${b.students} of ${b.seats} seats filled`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.top}>
        <BatchBadge />
        <View style={styles.who}>
          <Text style={styles.name} numberOfLines={1}>
            {b.name}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {formatDateRange(b.startDate, b.endDate)}
          </Text>
        </View>
        <BatchStatusPill status={b.status} label={b.statusLabel} />
      </View>

      <View style={styles.stats}>
        <Mini value={b.seats} label="Seats" />
        <View style={styles.divider} />
        <Mini value={b.students} label="Students" />
        <View style={styles.divider} />
        <Mini value={b.mentors} label="Mentors" />
        <View style={styles.divider} />
        <Mini value={b.courses.length || b.courseIds.length} label="Courses" />
      </View>

      <View style={styles.usage}>
        <View style={styles.track}>
          <View
            style={[styles.fill, { width: `${Math.round(used * 100)}%` }]}
          />
        </View>
        <Text style={styles.usageText}>{Math.round(used * 100)}% filled</Text>
      </View>

      <View style={styles.bottom}>
        <View style={styles.institutes}>
          <InstituteIcon color={colors.primary} size={16} />
          <Text style={styles.institutesText} numberOfLines={1}>
            {instituteText}
          </Text>
        </View>
        {busy ? (
          <ActivityIndicator color={colors.primary} style={styles.busy} />
        ) : (
          <View style={styles.actions}>
            <ActionButton
              Icon={ViewIcon}
              label="View"
              onPress={() => onView(b)}
            />
            {hasAction(b, 'edit') ? (
              <ActionButton
                Icon={EditIcon}
                label="Edit"
                onPress={() => onEdit(b)}
              />
            ) : null}
            {hasAction(b, 'delete') ? (
              <ActionButton
                Icon={TrashIcon}
                label="Delete"
                onPress={() => onDelete(b)}
                danger
              />
            ) : null}
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 14,
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
    }),
  },
  cardPressed: { opacity: 0.9 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  who: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: {
    marginTop: 2,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  badge: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 11.5, fontWeight: '800' },

  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingVertical: 10,
  },
  mini: { flex: 1, alignItems: 'center' },
  miniValue: { fontSize: 17, fontWeight: '800', color: colors.text },
  miniLabel: {
    marginTop: 1,
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
  divider: { width: 1, height: 26, backgroundColor: colors.border },

  usage: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.primary },
  usageText: { fontSize: 12, fontWeight: '700', color: colors.primary },

  bottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  institutes: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  institutesText: {
    flexShrink: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.primary,
  },
  actions: { flexDirection: 'row', gap: 8 },
  action: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionDanger: { backgroundColor: colors.errorSoft },
  dim: { opacity: 0.55 },
  busy: { height: 38, marginRight: 12 },
});

export default memo(BatchCard);
