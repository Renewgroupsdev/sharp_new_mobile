import React from 'react';
import { RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../../core/theme/colors';
import { StateView } from '../../../shared/components';
import ChatFab from '../../chat/view/components/ChatFab';
import { useAdminDashboardViewModel } from '../viewmodel/useAdminDashboardViewModel';
import DashboardHeader from './components/DashboardHeader';
import SectionCard, { ListRow } from './components/SectionCard';
import SideMenu from './components/SideMenu';
import StatCard from './components/StatCard';

const AdminDashboardScreen = () => {
  const vm = useAdminDashboardViewModel();

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* Header handles the notch itself (the tab hides the navigator header) */}
      <DashboardHeader
        onMenu={vm.openMenu}
        onNotifications={vm.onNotifications}
        unreadCount={vm.unreadCount}
      />

      <SideMenu
        visible={vm.menuOpen}
        userName={vm.userName}
        roleLabel={vm.roleLabel}
        onClose={vm.closeMenu}
        onSelect={vm.onMenuSelect}
        onLogout={vm.onMenuLogout}
      />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={vm.refreshing}
              onRefresh={vm.onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          <Text style={styles.sectionLabel}>Overview</Text>
          <View style={styles.grid}>
            {vm.stats.map((s, i) => (
              <StatCard
                key={s.key}
                label={s.label}
                value={s.value}
                hint={s.hint}
                // Odd count: the last card takes the full row
                full={vm.stats.length % 2 === 1 && i === vm.stats.length - 1}
              />
            ))}
          </View>

          {vm.branches.length > 0 ? (
            <SectionCard title="Branches">
              {vm.branches.map((b, i) => (
                <ListRow
                  key={b.id}
                  title={b.name}
                  subtitle={b.detail}
                  right={b.value}
                  last={i === vm.branches.length - 1}
                />
              ))}
            </SectionCard>
          ) : null}

          {vm.activities.length > 0 ? (
            <SectionCard title="Recent activity">
              {vm.activities.map((a, i) => (
                <ListRow
                  key={String(a.id)}
                  title={a.title}
                  subtitle={a.subtitle}
                  right={a.time}
                  last={i === vm.activities.length - 1}
                />
              ))}
            </SectionCard>
          ) : null}
        </ScrollView>
      )}

      {/* Floating chat button: last, so it sits on top of the scrolling content */}
      <ChatFab />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // Extra bottom space so the floating chat button never covers the last card
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 110 },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});

export default AdminDashboardScreen;
