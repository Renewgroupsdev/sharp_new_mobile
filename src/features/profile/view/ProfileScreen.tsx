import React, { ComponentType, memo, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { AppButton } from '../../../shared/components';
import { BellIcon, IconProps } from '../../../shared/icons/HeaderIcons';
import {
  BriefcaseIcon,
  CalendarIcon,
  ChevronRightIcon,
  IdCardIcon,
  InfoIcon,
  InstituteIcon,
  LockIcon,
  LogoutIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from '../../../shared/icons/MenuIcons';
import { ProfileRow, ProfileRowIcon } from '../model/profileModel';
import { useProfileViewModel } from '../viewmodel/useProfileViewModel';

const ROW_ICON: Record<ProfileRowIcon, ComponentType<IconProps>> = {
  mail: MailIcon,
  phone: PhoneIcon,
  id: IdCardIcon,
  briefcase: BriefcaseIcon,
  department: InstituteIcon,
  branch: MapPinIcon,
  calendar: CalendarIcon,
};

/* ---------- Pieces ---------- */
const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {children}
  </View>
);

const InfoRow = memo(({ row, last }: { row: ProfileRow; last: boolean }) => {
  const Icon = ROW_ICON[row.icon];
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <View style={styles.iconTile}>
        <Icon color={colors.primary} size={19} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{row.label}</Text>
        <Text style={styles.rowValue} numberOfLines={1}>
          {row.value}
        </Text>
      </View>
    </View>
  );
});

const ActionRow = ({
  Icon,
  label,
  onPress,
  badge,
  last,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  onPress: () => void;
  badge?: number;
  last?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.pressed]}
  >
    <View style={styles.iconTile}>
      <Icon color={colors.primary} size={19} />
    </View>
    <Text style={styles.actionLabel}>{label}</Text>
    {badge ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
      </View>
    ) : null}
    <ChevronRightIcon color={colors.textMuted} size={18} />
  </Pressable>
);

/* ---------- Screen ---------- */
const ProfileScreen = () => {
  const vm = useProfileViewModel();
  const insets = useSafeAreaInsets();

  // White status icons on the blue header, only while this tab is showing
  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle('light-content');
      return () => StatusBar.setBarStyle('dark-content');
    }, []),
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={vm.refreshing}
            onRefresh={vm.onRefresh}
            colors={[colors.primary]}
            tintColor={colors.onPrimary}
          />
        }
      >
        {/* Blue header with avatar */}
        <View style={styles.hero}>
          <View style={[styles.blob, styles.blobRight]} />
          <View style={[styles.blob, styles.blobLeft]} />
          <SafeAreaView edges={['top']} style={styles.heroInner}>
            <Text style={styles.heroTitle}>My Profile</Text>
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{vm.initials}</Text>
              </View>
            </View>
            <Text style={styles.name} numberOfLines={1}>
              {vm.name}
            </Text>
            <View style={styles.chips}>
              {vm.roleLabel ? (
                <View style={styles.chip}>
                  <Text style={styles.chipText}>{vm.roleLabel}</Text>
                </View>
              ) : null}
              {vm.empCode ? (
                <View style={styles.chip}>
                  <Text style={styles.chipText}>ID: {vm.empCode}</Text>
                </View>
              ) : null}
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          {vm.isLoading ? (
            <View style={[styles.card, styles.stateCard]}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : vm.errorMessage ? (
            <View style={[styles.card, styles.stateCard]}>
              <Text style={styles.errorTitle}>Could not load profile</Text>
              <Text style={styles.errorText}>{vm.errorMessage}</Text>
              <AppButton title="Retry" variant="outline" onPress={vm.onRetry} />
            </View>
          ) : (
            vm.sections.map(section => (
              <Card key={section.title} title={section.title}>
                {section.rows.map((row, i) => (
                  <InfoRow key={row.label} row={row} last={i === section.rows.length - 1} />
                ))}
              </Card>
            ))
          )}

          <Card title="Settings">
            <ActionRow
              Icon={BellIcon}
              label="Notifications"
              badge={vm.unreadCount}
              onPress={vm.onNotifications}
            />
            <ActionRow Icon={LockIcon} label="Change password" onPress={vm.onChangePassword} />
            <ActionRow Icon={InfoIcon} label="About Sharp" onPress={vm.onAbout} last />
          </Card>

          <Pressable
            onPress={vm.onLogout}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
          >
            <LogoutIcon color={colors.onPrimary} size={20} strokeWidth={2} />
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>

          <Text style={styles.version}>Version {vm.appVersion}</Text>
        </View>
      </ScrollView>

      {/* Blue strip behind the status bar so scrolled content never sits under the icons */}
      <View style={[styles.statusStrip, { height: insets.top }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 32 },
  statusStrip: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.primary },
  pressed: { opacity: 0.7 },

  // ---- Hero ----
  hero: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    paddingBottom: 56,
  },
  blob: { position: 'absolute', borderRadius: 999 },
  blobRight: {
    width: 220,
    height: 220,
    top: -80,
    right: -70,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  blobLeft: {
    width: 160,
    height: 160,
    bottom: -60,
    left: -50,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  heroInner: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 12 },
  heroTitle: { color: colors.onPrimary, fontSize: 17, fontWeight: '700', marginBottom: 18 },
  avatarRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  avatar: {
    flex: 1,
    borderRadius: 46,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 32, fontWeight: '900', color: colors.primary },
  name: { marginTop: 14, fontSize: 22, fontWeight: '800', color: colors.onPrimary },
  chips: { flexDirection: 'row', gap: 8, marginTop: 8 },
  chip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  chipText: { color: colors.onPrimary, fontSize: 12.5, fontWeight: '700' },

  // ---- Cards (first one overlaps the hero) ----
  body: { paddingHorizontal: 16, marginTop: -36, gap: 18 },
  cardTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
    paddingTop: 16,
    paddingBottom: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
      },
      android: { elevation: 3 },
    }),
  },
  stateCard: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  errorTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  errorText: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 12.5, color: colors.textMuted, fontWeight: '600' },
  rowValue: { marginTop: 2, fontSize: 15, fontWeight: '600', color: colors.text },
  actionLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.onPrimary, fontSize: 12, fontWeight: '800' },

  // ---- Footer ----
  logout: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
  },
  logoutText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  version: { textAlign: 'center', fontSize: 12, color: colors.textMuted },
});

export default ProfileScreen;
