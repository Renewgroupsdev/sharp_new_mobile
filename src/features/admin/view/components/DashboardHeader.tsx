import React, { ComponentType, memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import { BellIcon, IconProps, MenuIcon } from '../../../../shared/icons/HeaderIcons';

interface IconButtonProps {
  Icon: ComponentType<IconProps>;
  label: string;
  badge?: number;
  onPress: () => void;
}

/** Soft square button on the white header, with optional count badge */
const HeaderIconButton = ({ Icon, label, badge = 0, onPress }: IconButtonProps) => (
  <Pressable
    onPress={onPress}
    hitSlop={6}
    accessibilityRole="button"
    accessibilityLabel={badge > 0 ? `${label}, ${badge} unread` : label}
    style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
  >
    <Icon color={colors.primary} size={22} strokeWidth={2} />
    {badge > 0 ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
      </View>
    ) : null}
  </Pressable>
);

interface Props {
  onMenu: () => void;
  onNotifications: () => void;
  unreadCount?: number;
}

/** White header with rounded bottom corners: menu, brand in the middle, bell. */
const DashboardHeader = ({ onMenu, onNotifications, unreadCount = 0 }: Props) => (
  <SafeAreaView edges={['top']} style={styles.header}>
    <View style={styles.row}>
      <HeaderIconButton Icon={MenuIcon} label="Open menu" onPress={onMenu} />

      <View style={styles.brand}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoLetter}>S</Text>
        </View>
        <Text style={styles.brandName}>Sharp</Text>
      </View>

      <HeaderIconButton
        Icon={BellIcon}
        label="Notifications"
        badge={unreadCount}
        onPress={onNotifications}
      />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    zIndex: 1, // keep the shadow above the content
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
      },
      android: { elevation: 6 },
    }),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onPrimary, fontSize: 11, fontWeight: '800' },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 12,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: { color: colors.onPrimary, fontSize: 18, fontWeight: '900' },
  brandName: { fontSize: 20, fontWeight: '800', color: colors.text, letterSpacing: 0.2 },
});

export default memo(DashboardHeader);
