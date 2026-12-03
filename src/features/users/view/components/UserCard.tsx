import React, { ComponentType, memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import {
  ClockIcon,
  EditIcon,
  KeyIcon,
  LayersIcon,
  TrashIcon,
  UserCogIcon,
  ViewIcon,
} from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { InstituteIcon } from '../../../../shared/icons/MenuIcons';
import { ALL_BATCHES, formatSignInShort, hasAction, initialsOf, ManagedUser } from '../../model/user.types';
import { roleAvatar, statusStyle } from './userStyles';

interface Props {
  user: ManagedUser;
  busy: boolean;
  onView: (u: ManagedUser) => void;
  onEdit: (u: ManagedUser) => void;
  onResetPassword: (u: ManagedUser) => void;
  onToggleStatus: (u: ManagedUser) => void;
  onDelete: (u: ManagedUser) => void;
}

export const StatusPill = ({ status, label }: { status: string; label?: string }) => {
  const s = statusStyle(status);
  return (
    <View style={[styles.pill, { backgroundColor: s.bg }]}>
      <View style={[styles.pillDot, { backgroundColor: s.fg }]} />
      <Text style={[styles.pillText, { color: s.fg }]}>{label || status}</Text>
    </View>
  );
};

export const Avatar = ({ user, size = 46 }: { user: ManagedUser; size?: number }) => {
  const c = roleAvatar(user.role);
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size * 0.32, backgroundColor: c.bg },
      ]}
    >
      <Text style={[styles.avatarText, { color: c.fg, fontSize: size * 0.36 }]}>
        {initialsOf(user.name)}
      </Text>
    </View>
  );
};

const ActionButton = ({
  Icon,
  label,
  onPress,
  disabled,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  onPress: () => void;
  disabled: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    hitSlop={4}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [styles.action, (pressed || disabled) && styles.dim]}
  >
    <Icon color={colors.primary} size={19} strokeWidth={2} />
  </Pressable>
);

/** One user in the list: who, where, status, and the five actions */
const UserCard = ({ user, busy, onView, onEdit, onResetPassword, onToggleStatus, onDelete }: Props) => (
  <Pressable
    onPress={() => (hasAction(user, 'view') ? onView(user) : undefined)}
    accessibilityRole="button"
    accessibilityLabel={`${user.name}, ${user.roleLabel}, ${user.statusLabel}`}
    style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
  >
    {/* Who */}
    <View style={styles.top}>
      <Avatar user={user} />
      <View style={styles.who}>
        <Text style={styles.name} numberOfLines={1}>
          {user.name}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {user.code} · @{user.username}
        </Text>
      </View>
      <StatusPill status={user.status} label={user.statusLabel} />
    </View>

    {/* Where */}
    <View style={styles.tags}>
      <View style={styles.roleTag}>
        <Text style={styles.roleTagText}>{user.roleLabel}</Text>
      </View>
      <View style={styles.tag}>
        <InstituteIcon color={colors.textSecondary} size={14} />
        <Text style={styles.tagText} numberOfLines={1}>
          {user.institute || 'All institutes'}
        </Text>
      </View>
      <View style={styles.tag}>
        <LayersIcon color={colors.textSecondary} size={14} />
        <Text style={styles.tagText} numberOfLines={1}>
          {user.batch || ALL_BATCHES}
        </Text>
      </View>
    </View>

    {/* Last sign-in + actions */}
    <View style={styles.bottom}>
      <View style={styles.signIn}>
        <ClockIcon color={colors.textMuted} size={14} />
        <Text style={styles.signInText} numberOfLines={1}>
          {formatSignInShort(user.lastSignIn)}
        </Text>
      </View>
      {busy ? (
        <ActivityIndicator color={colors.primary} style={styles.busy} />
      ) : (
        <View style={styles.actions}>
          {hasAction(user, 'view') ? <ActionButton Icon={ViewIcon} label="View" onPress={() => onView(user)} disabled={busy} /> : null}
          {hasAction(user, 'edit') ? <ActionButton Icon={EditIcon} label="Edit" onPress={() => onEdit(user)} disabled={busy} /> : null}
          {hasAction(user, 'reset_password') ? (
            <ActionButton
              Icon={KeyIcon}
              label="Reset password"
              onPress={() => onResetPassword(user)}
              disabled={busy}
            />
          ) : null}
          {user.actions.includes('suspend') || user.actions.includes('activate') ? (
            <ActionButton
              Icon={UserCogIcon}
              label={user.status === 'suspended' ? 'Activate' : 'Suspend'}
              onPress={() => onToggleStatus(user)}
              disabled={busy}
            />
          ) : null}
          {hasAction(user, 'delete') ? <ActionButton Icon={TrashIcon} label="Delete" onPress={() => onDelete(user)} disabled={busy} /> : null}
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
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800' },
  who: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },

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

  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  roleTag: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  roleTagText: { color: colors.onPrimary, fontSize: 12, fontWeight: '700' },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '100%',
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagText: { flexShrink: 1, fontSize: 12, fontWeight: '600', color: colors.textSecondary },

  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  signIn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  signInText: { flexShrink: 1, fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 6 },
  action: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dim: { opacity: 0.55 },
  busy: { height: 36, marginRight: 12 },
});

export default memo(UserCard);
