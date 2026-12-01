import React, { ComponentType, memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { EditIcon, UserCogIcon, UserPlusIcon, ViewIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { ConversationKind, GroupScope, SCOPE_LABEL } from '../../model/chat.types';
import { GroupRow } from '../../viewmodel/useCommunityGroupsViewModel';
import ChatAvatar from './ChatAvatar';

const SCOPE_STYLE: Record<GroupScope, { bg: string; fg: string }> = {
  org: { bg: '#E3EDFB', fg: '#1E4E9C' },
  course: { bg: '#DDF4EE', fg: '#0F766E' },
  custom: { bg: '#E8EAFD', fg: '#3F49C7' },
};

const Stat = ({ label, value, wide }: { label: string; value: string | number; wide?: boolean }) => (
  <View style={[styles.stat, wide && styles.statWide]}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue} numberOfLines={2}>
      {value}
    </Text>
  </View>
);

const ActionButton = ({
  Icon,
  label,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={4}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [styles.action, pressed && styles.pressed]}
  >
    <Icon color={colors.primary} size={19} strokeWidth={2} />
  </Pressable>
);

interface Props {
  row: GroupRow;
  kind: ConversationKind;
  onView: (id: string) => void;
  onAdd: (id: string) => void;
  onManage: (id: string) => void;
  onEdit: (row: GroupRow) => void;
}

/** One group: name + number, type, numbers and the view / add members / edit actions */
const GroupCard = ({ row, kind, onView, onAdd, onManage, onEdit }: Props) => {
  const s = SCOPE_STYLE[row.scope];
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <ChatAvatar kind={kind} name={row.name} size={46} />
        <View style={styles.who}>
          <Text style={styles.name} numberOfLines={2}>
            {row.name}
          </Text>
          <Text style={styles.number}>#{row.number}</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: s.bg }]}>
          <View style={[styles.dot, { backgroundColor: s.fg }]} />
          <Text style={[styles.pillText, { color: s.fg }]}>{SCOPE_LABEL[row.scope]}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="MEMBERS" value={row.members} />
        <Stat label="MESSAGES" value={row.messages} />
        <Stat label="CREATED BY" value={row.createdBy} wide />
      </View>
      <View style={styles.activity}>
        <Text style={styles.statLabel}>LAST ACTIVITY</Text>
        <Text style={styles.activityText} numberOfLines={1}>
          {row.lastActivity}
        </Text>
      </View>

      <View style={styles.actions}>
        <ActionButton Icon={ViewIcon} label="Open group" onPress={() => onView(row.id)} />
        {row.canAdd ? <ActionButton Icon={UserPlusIcon} label="Add members" onPress={() => onAdd(row.id)} /> : null}
        {row.canManageMembers ? (
          <ActionButton Icon={UserCogIcon} label="Edit members" onPress={() => onManage(row.id)} />
        ) : null}
        {row.canEdit ? <ActionButton Icon={EditIcon} label="Rename group" onPress={() => onEdit(row)} /> : null}
      </View>
    </View>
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
  pressed: { opacity: 0.7 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  who: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  number: { marginTop: 2, fontSize: 12.5, fontWeight: '600', color: colors.textMuted },

  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 11.5, fontWeight: '800' },

  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.background, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8 },
  statWide: { flex: 1.4 },
  statLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5, color: colors.textMuted },
  statValue: { marginTop: 2, fontSize: 14.5, fontWeight: '800', color: colors.text },
  activity: { backgroundColor: colors.background, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8 },
  activityText: { marginTop: 2, fontSize: 13.5, fontWeight: '600', color: colors.text },

  actions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' },
  action: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default memo(GroupCard);
