import React, { ComponentType, memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { EditIcon, TrashIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { PhoneIcon, UserIcon, UsersIcon } from '../../../../shared/icons/MenuIcons';
import { Institute, InstituteStatus } from '../../model/institute.types';

const STATUS_STYLE: Record<InstituteStatus, { bg: string; fg: string }> = {
  active: { bg: colors.successSoft, fg: '#178A52' },
  inactive: { bg: '#EEF1F5', fg: colors.textSecondary },
};

export const StatusPill = ({ status, label }: { status: InstituteStatus; label?: string }) => {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.inactive;
  return (
    <View style={[styles.pill, { backgroundColor: s.bg }]}>
      <View style={[styles.pillDot, { backgroundColor: s.fg }]} />
      <Text style={[styles.pillText, { color: s.fg }]}>{label || status}</Text>
    </View>
  );
};

/** Rounded square with the name's initials, e.g. "American College" -> "AC" */
export const CodeBadge = ({ name, size = 48 }: { name: string; size?: number }) => {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(w => w[0]?.toUpperCase() ?? '')
      .join('') || '?';
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size * 0.3 }]}>
      <Text style={[styles.badgeText, { fontSize: size * 0.34 }]}>{initials}</Text>
    </View>
  );
};

const InfoRow = ({ Icon, text }: { Icon: ComponentType<IconProps>; text: string }) => (
  <View style={styles.info}>
    <Icon color={colors.textMuted} size={15} />
    <Text style={styles.infoText} numberOfLines={1}>
      {text}
    </Text>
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
    style={({ pressed }) => [styles.action, danger && styles.actionDanger, pressed && styles.dim]}
  >
    <Icon color={danger ? colors.error : colors.primary} size={19} strokeWidth={2} />
  </Pressable>
);

interface Props {
  institute: Institute;
  busy: boolean;
  onView: (i: Institute) => void;
  onEdit: (i: Institute) => void;
  onDelete: (i: Institute) => void;
}

/** One institute: who, contact, students, status and the three actions */
const InstituteCard = ({ institute: i, busy, onView, onEdit, onDelete }: Props) => (
  <Pressable
    onPress={() => onView(i)}
    accessibilityRole="button"
    accessibilityLabel={`${i.name}, ${i.city}, ${i.statusLabel || i.status}`}
    style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
  >
    <View style={styles.top}>
      <CodeBadge name={i.name} />
      <View style={styles.who}>
        <Text style={styles.name} numberOfLines={2}>
          {i.name}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {i.code} · {i.city}
        </Text>
      </View>
      <StatusPill status={i.status} label={i.statusLabel} />
    </View>

    <View style={styles.details}>
      <InfoRow Icon={UserIcon} text={i.principal} />
      <InfoRow Icon={PhoneIcon} text={i.phone} />
    </View>

    <View style={styles.bottom}>
      <View style={styles.students}>
        <UsersIcon color={colors.primary} size={16} />
        <Text style={styles.studentsText}>
          {i.students} {i.students === 1 ? 'student' : 'students'}
        </Text>
      </View>
      {busy ? (
        <ActivityIndicator color={colors.primary} style={styles.busy} />
      ) : (
        <View style={styles.actions}>
          <ActionButton Icon={ViewIcon} label="View" onPress={() => onView(i)} />
          <ActionButton Icon={EditIcon} label="Edit" onPress={() => onEdit(i)} />
          <ActionButton Icon={TrashIcon} label="Delete" onPress={() => onDelete(i)} danger />
        </View>
      )}
    </View>
  </Pressable>
);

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
  sub: { marginTop: 2, fontSize: 12.5, fontWeight: '600', color: colors.textSecondary },

  badge: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.onPrimary, fontWeight: '800', letterSpacing: 0.5 },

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

  details: { gap: 6, backgroundColor: colors.background, borderRadius: 12, padding: 10 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { flex: 1, fontSize: 13.5, fontWeight: '600', color: colors.text },

  bottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  students: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  studentsText: { fontSize: 13.5, fontWeight: '700', color: colors.primary },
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

export default memo(InstituteCard);
