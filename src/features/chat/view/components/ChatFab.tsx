import React, { memo, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { NavigationService } from '../../../../navigation/navigationRef';
import { Routes } from '../../../../navigation/routes';
import { CommunityIcon } from '../../../../shared/icons/MenuIcons';
import { useChatAccess } from '../../model/chat.types';
import { ChatStore, useChatUnread } from '../../model/chatStore';

/** Floating chat button (bottom-right of the dashboard) with an unread badge */
const ChatFab = () => {
  const { canUse } = useChatAccess();
  const unread = useChatUnread();

  useEffect(() => {
    if (canUse) {
      ChatStore.ensureLoaded();
    }
  }, [canUse]);

  if (!canUse) {
    return null;
  }

  return (
    <Pressable
      onPress={() => NavigationService.navigate(Routes.Chat)}
      accessibilityRole="button"
      accessibilityLabel={unread > 0 ? `Open chat, ${unread} unread` : 'Open chat'}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
    >
      <CommunityIcon color={colors.onPrimary} size={28} strokeWidth={1.9} />
      {unread > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text>
        </View>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 14,
      },
      android: { elevation: 8 },
    }),
  },
  pressed: { transform: [{ scale: 0.95 }] },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onPrimary, fontSize: 11.5, fontWeight: '800' },
});

export default memo(ChatFab);
