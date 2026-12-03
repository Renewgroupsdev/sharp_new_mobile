import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { ScreenProps } from '../../../navigation/types';
import { Routes } from '../../../navigation/routes';
import { ScreenHeader, StateView } from '../../../shared/components';
import { ALL_BATCHES, formatSignIn, ManagedUser } from '../model/user.types';
import { useUserProfileViewModel } from '../viewmodel/useUserProfileViewModel';
import { AttendanceTab, CertificatesTab, LearningTab } from './components/StudentTabs';
import QrCode from './components/QrCode';
import { Avatar, StatusPill } from './components/UserCard';

const ACCESS: Partial<Record<ManagedUser['role'], string>> = {
  student:
    'Can view their assigned courses, batch details, attendance, learning details, assessments, mentor, institute and certificates; can communicate with their mentor.',
  ob: 'Can view their assigned courses, batch details, attendance, learning details and assignments.',
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={styles.fieldValue}>{value || '—'}</Text>
  </View>
);

const DetailsTab = ({ user }: { user: ManagedUser }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>Professional information</Text>
    <Field label="User ID" value={user.code} />
    <Field label="Username" value={user.username} />
    <Field label="Role" value={user.roleLabel} />
    <Field label="Institute / organization" value={user.institute || 'All institutes'} />
    <Field label="Batch" value={user.batch || ALL_BATCHES} />
    <Field label="Status" value={user.statusLabel} />
    <Field label="Last sign-in" value={formatSignIn(user.lastSignIn)} />
    {user.specialists.length > 0 ? (
      <Field label="Specialist" value={user.specialists.join(', ')} />
    ) : null}
    {ACCESS[user.role] ? <Field label="Access" value={ACCESS[user.role] ?? ''} /> : null}
  </View>
);

const BiographyTab = ({ user }: { user: ManagedUser }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>Biography</Text>
    {user.shortDescription ? <Field label="Short description" value={user.shortDescription} /> : null}
    <Text style={styles.bio}>{user.biography || 'No biography added.'}</Text>
  </View>
);

const UserProfileScreen = ({ route, navigation }: ScreenProps<typeof Routes.UserProfile>) => {
  const vm = useUserProfileViewModel(route.params.userId);
  const insets = useSafeAreaInsets();
  const user = vm.user;

  const body = () => {
    if (!user) {
      return null;
    }
    if (vm.tab === 'details') {
      return <DetailsTab user={user} />;
    }
    if (vm.tab === 'biography') {
      return <BiographyTab user={user} />;
    }
    if (vm.tabLoading || vm.tabError) {
      return (
        <View style={styles.stateBox}>
          <StateView loading={vm.tabLoading} error={vm.tabError} onRetry={vm.retryTab} />
        </View>
      );
    }
    if (vm.tab === 'learning' && vm.learning) {
      return <LearningTab data={vm.learning} />;
    }
    if (vm.tab === 'attendance' && vm.attendance) {
      return <AttendanceTab data={vm.attendance} />;
    }
    if (vm.tab === 'certificates' && vm.certificates) {
      return <CertificatesTab certificates={vm.certificates} onOpenLink={vm.openLink} />;
    }
    return null;
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Profile" onBack={navigation.goBack} />

      {vm.userLoading || vm.userError || !user ? (
        <StateView loading={vm.userLoading} error={vm.userError} onRetry={vm.retryUser} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          stickyHeaderIndices={[1]}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={styles.hero}>
            <Avatar user={user} size={76} />
            <Text style={styles.name}>{user.name}</Text>
            <View style={styles.tags}>
              <StatusPill status={user.status} label={user.statusLabel} />
              <View style={styles.roleTag}>
                <Text style={styles.roleTagText}>{user.roleLabel}</Text>
              </View>
            </View>
            <Text style={styles.code}>{user.code}</Text>
            {vm.qrText ? (
              <View style={styles.qr}>
                <QrCode value={vm.qrText} size={120} />
              </View>
            ) : null}

            <View style={styles.meta}>
              <Field label="Institute" value={user.institute || 'All institutes'} />
              <Field label="Batch" value={user.batch || ALL_BATCHES} />
              <Field label="Email" value={user.email} />
              <Field label="Phone" value={user.mobile} />
            </View>
          </View>

          {/* Tabs (sticky) */}
          <View style={styles.tabsWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
              {vm.tabs.map(t => {
                const active = vm.tab === t.key;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => vm.setTab(t.key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[styles.tab, active && styles.tabActive]}
                  >
                    <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.body}>{body()}</View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 32 },

  hero: {
    margin: 16,
    marginBottom: 8,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: { marginTop: 12, fontSize: 21, fontWeight: '800', color: colors.text },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  roleTag: { backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  roleTagText: { color: colors.onPrimary, fontSize: 12, fontWeight: '700' },
  qr: { marginTop: 14 },
  code: { marginTop: 8, fontSize: 13, color: colors.textSecondary },
  meta: {
    alignSelf: 'stretch',
    marginTop: 14,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },

  tabsWrap: { backgroundColor: colors.background, paddingVertical: 8 },
  tabs: { paddingHorizontal: 16, gap: 8 },
  tab: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: '#E6EDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.onPrimary },

  body: { paddingHorizontal: 16, paddingTop: 4 },
  stateBox: { height: 220 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 4 },
  field: { paddingVertical: 8 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  fieldValue: { marginTop: 2, fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 21 },
  bio: { marginTop: 8, fontSize: 14.5, lineHeight: 22, color: colors.text },
});

export default UserProfileScreen;
