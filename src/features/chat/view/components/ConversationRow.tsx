import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { PinIcon } from '../../../../shared/icons/ActionIcons';
import { ChatRow } from '../../viewmodel/useChatListViewModel';
import ChatAvatar from './ChatAvatar';

/** One conversation in the chat list */
const ConversationRow = ({ row, onPress }: { row: ChatRow; onPress: (id: string) => void }) => (
  <Pressable
    onPress={() => onPress(row.id)}
    accessibilityRole="button"
    accessibilityLabel={`${row.title}, ${row.unread ? `${row.unread} unread, ` : ''}${row.subtitle}`}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <ChatAvatar kind={row.kind} name={row.avatarName} online={row.online} />
    <View style={styles.body}>
      <View style={styles.top}>
        <Text style={styles.title} numberOfLines={1}>
          {row.title}
        </Text>
        {row.time ? <Text style={[styles.time, row.unread > 0 && styles.timeUnread]}>{row.time}</Text> : null}
      </View>
      <View style={styles.bottom}>
        <Text style={[styles.subtitle, row.unread > 0 && styles.subtitleUnread]} numberOfLines={1}>
          {row.subtitle}
        </Text>
        {row.pinned ? <PinIcon color={colors.textMuted} size={15} strokeWidth={2} /> : null}
        {row.unread > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{row.unread > 99 ? '99+' : row.unread}</Text>
          </View>
        ) : null}
      </View>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.background },
  body: { flex: 1, gap: 3 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text },
  time: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  timeUnread: { color: colors.primary },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subtitle: { flex: 1, fontSize: 13.5, color: colors.textSecondary },
  subtitleUnread: { color: colors.text, fontWeight: '600' },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onPrimary, fontSize: 11.5, fontWeight: '800' },
});

export default memo(ConversationRow);
