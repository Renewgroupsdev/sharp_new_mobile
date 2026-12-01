import React, { ComponentType } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { AtIcon, BadgeIcon, ClockIcon, LayersIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import {
  CommunityIcon,
  CourseIcon,
  InstituteIcon,
  MailIcon,
  PhoneIcon,
} from '../../../../shared/icons/MenuIcons';
import { formatSignIn, ManagedUser, roleLabel } from '../../model/user.types';
import { instituteName, specialistLabel } from '../../service/userService';
import { Avatar, StatusPill } from './UserCard';

interface Props {
  user: ManagedUser | null;
  onClose: () => void;
  onEdit: (u: ManagedUser) => void;
}

const Row = ({ Icon, label, value }: { Icon: ComponentType<IconProps>; label: string; value: string }) => (
  <View style={styles.row}>
    <View style={styles.iconTile}>
      <Icon color={colors.primary} size={18} />
    </View>
    <View style={styles.rowText}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  </View>
);

/** Read-only details of one user, opened by the eye button or by tapping a card */
const UserDetailsSheet = ({ user, onClose, onEdit }: Props) => (
  <BottomSheet
    visible={!!user}
    onClose={onClose}
    footer={
      user ? (
        <>
          <AppButton title="Close" variant="outline" onPress={onClose} style={styles.flex} />
          <AppButton title="Edit user" onPress={() => onEdit(user)} style={styles.flex} />
        </>
      ) : undefined
    }
  >
    {user ? (
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.head}>
          <Avatar user={user} size={72} />
          <Text style={styles.name}>{user.name}</Text>
          <View style={styles.headTags}>
            <View style={styles.roleTag}>
              <Text style={styles.roleTagText}>{roleLabel(user.role)}</Text>
            </View>
            <StatusPill status={user.status} />
          </View>
        </View>

        <View style={styles.card}>
          <Row Icon={BadgeIcon} label="User ID" value={user.code} />
          <Row Icon={AtIcon} label="Username" value={`@${user.username}`} />
          <Row Icon={MailIcon} label="Email" value={user.email} />
          <Row Icon={PhoneIcon} label="Mobile" value={user.mobile} />
          <Row Icon={InstituteIcon} label="Institute" value={instituteName(user.instituteId)} />
          <Row Icon={LayersIcon} label="Batch" value={user.batch} />
          <Row Icon={ClockIcon} label="Last sign-in" value={formatSignIn(user.lastSignIn)} />
          {user.specialists.length > 0 ? (
            <Row
              Icon={CourseIcon}
              label="Specialist"
              value={user.specialists.map(specialistLabel).join(', ')}
            />
          ) : null}
          {user.shortDescription ? (
            <Row Icon={CommunityIcon} label="Short description" value={user.shortDescription} />
          ) : null}
        </View>

        {user.biography ? (
          <View style={styles.bio}>
            <Text style={styles.bioLabel}>BIOGRAPHY</Text>
            <Text style={styles.bioText}>{user.biography}</Text>
          </View>
        ) : null}
      </ScrollView>
    ) : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 12 },
  head: { alignItems: 'center', paddingVertical: 8 },
  name: { marginTop: 12, fontSize: 21, fontWeight: '800', color: colors.text },
  headTags: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  roleTag: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roleTagText: { color: colors.onPrimary, fontSize: 12, fontWeight: '700' },
  card: {
    marginTop: 16,
    backgroundColor: colors.background,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  bio: { marginTop: 12, backgroundColor: colors.background, borderRadius: 18, padding: 14 },
  bioLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, color: colors.textMuted },
  bioText: { marginTop: 6, fontSize: 14.5, lineHeight: 21, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  iconTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  rowValue: { marginTop: 1, fontSize: 15, fontWeight: '600', color: colors.text },
});

export default UserDetailsSheet;
