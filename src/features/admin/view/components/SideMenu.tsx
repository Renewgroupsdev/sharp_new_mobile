import React, { memo, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  LayoutAnimation,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../../core/theme/colors';
import { ChevronDownIcon } from '../../../../shared/icons/ActionIcons';
import { ChevronRightIcon, LogoutIcon } from '../../../../shared/icons/MenuIcons';
import { AdminMenuItem, AdminMenuKey } from '../../model/adminMenu';

interface Props {
  visible: boolean;
  /** Menu entries of the logged-in role */
  items: AdminMenuItem[];
  userName: string;
  roleLabel: string;
  onClose: () => void;
  onSelect: (key: AdminMenuKey) => void;
  onLogout: () => void;
}

const DRAWER_WIDTH = Math.min(320, Dimensions.get('window').width * 0.84);

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join('') || 'A';

/** Left drawer opened by the ☰ button on the dashboard header */
const SideMenu = ({ visible, items, userName, roleLabel, onClose, onSelect, onLogout }: Props) => {
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  // Which group (e.g. Institute Management) shows its sub-items
  const [openGroup, setOpenGroup] = useState<AdminMenuKey | null>(null);

  const toggleGroup = (key: AdminMenuKey) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenGroup(prev => (prev === key ? null : key));
  };

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, { toValue: 0, duration: 180, useNativeDriver: true }).start();
      // Unmount on a timer (the end callback can arrive late; an invisible Modal blocks taps)
      const timer = setTimeout(() => setMounted(false), 200);
      return () => clearTimeout(timer);
    }
  }, [visible, progress]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-DRAWER_WIDTH, 0] });

  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      {/* White status icons on the blue header while open */}
      <StatusBar barStyle={visible ? 'light-content' : 'dark-content'} />
      <Animated.View style={[styles.backdrop, { opacity: progress }]}>
        <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
        {/* Profile header on the brand colour */}
        <SafeAreaView edges={['top']} style={styles.head}>
          <View style={styles.headCircle} />
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initialsOf(userName)}</Text>
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {userName}
          </Text>
          <View style={styles.roleChip}>
            <Text style={styles.roleText}>{roleLabel}</Text>
          </View>
        </SafeAreaView>

        <ScrollView style={styles.fill} contentContainerStyle={styles.list}>
          <Text style={styles.sectionLabel}>MENU</Text>
          {items.map(item => {
            const isGroup = !!item.children?.length;
            const open = openGroup === item.key;
            return (
              <View key={item.key}>
                <Pressable
                  onPress={() => (isGroup ? toggleGroup(item.key) : onSelect(item.key))}
                  accessibilityRole="button"
                  accessibilityState={isGroup ? { expanded: open } : undefined}
                  style={({ pressed }) => [
                    styles.item,
                    open && styles.itemOpen,
                    pressed && styles.itemPressed,
                  ]}
                >
                  <View style={[styles.iconTile, open && styles.iconTileOpen]}>
                    <item.Icon color={open ? colors.onPrimary : colors.primary} size={20} />
                  </View>
                  <Text style={styles.itemLabel} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {isGroup ? (
                    <View style={open ? styles.chevronOpen : undefined}>
                      <ChevronDownIcon color={open ? colors.primary : colors.textMuted} size={18} />
                    </View>
                  ) : (
                    <ChevronRightIcon color={colors.textMuted} size={18} />
                  )}
                </Pressable>

                {isGroup && open ? (
                  <View style={styles.children}>
                    {item.children!.map(child => (
                      <Pressable
                        key={child.key}
                        onPress={() => onSelect(child.key)}
                        accessibilityRole="button"
                        style={({ pressed }) => [styles.child, pressed && styles.itemPressed]}
                      >
                        <child.Icon color={colors.primary} size={18} />
                        <Text style={styles.childLabel} numberOfLines={1}>
                          {child.title}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <Pressable
            onPress={onLogout}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logout, pressed && styles.itemPressed]}
          >
            <LogoutIcon color={colors.primary} size={20} />
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(10, 22, 40, 0.5)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    backgroundColor: colors.surface,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },

  // ---- Header ----
  head: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 22,
    overflow: 'hidden',
  },
  headCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -60,
    right: -60,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: colors.primary, fontSize: 20, fontWeight: '800' },
  name: { color: colors.onPrimary, fontSize: 18, fontWeight: '800' },
  roleChip: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  roleText: { color: colors.onPrimary, fontSize: 12, fontWeight: '700' },

  // ---- List ----
  list: { paddingHorizontal: 12, paddingTop: 16, paddingBottom: 12 },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.textMuted,
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 54,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  itemPressed: { backgroundColor: colors.primarySoft },
  itemOpen: { backgroundColor: colors.primarySoft },
  iconTileOpen: { backgroundColor: colors.primary },
  chevronOpen: { transform: [{ rotate: '180deg' }] },
  // Sub-items: indented under the group icon with a thin guide line
  children: {
    marginLeft: 29,
    paddingLeft: 14,
    marginTop: 2,
    marginBottom: 4,
    borderLeftWidth: 1.5,
    borderLeftColor: colors.border,
  },
  child: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  childLabel: { flex: 1, fontSize: 14.5, fontWeight: '600', color: colors.text },
  iconTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },

  // ---- Footer ----
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: colors.primary },
});

export default memo(SideMenu);
