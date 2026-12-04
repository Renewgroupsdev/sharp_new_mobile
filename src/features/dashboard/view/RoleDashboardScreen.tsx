import React from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../../../core/theme/colors';
import { formatDate, todayISO } from '../../../core/utils/dateUtils';
import { StateView } from '../../../shared/components';
import DashboardHeader from '../../admin/view/components/DashboardHeader';
import SectionCard, { ListRow } from '../../admin/view/components/SectionCard';
import SideMenu from '../../admin/view/components/SideMenu';
import ChatFab from '../../chat/view/components/ChatFab';
import { useRoleDashboardViewModel } from '../viewmodel/useRoleDashboardViewModel';
import BlockCard from './components/BlockCard';
import { KpiCard, QuickActionTile } from './components/DashboardWidgets';

/**
 * Dashboard for every role: greeting + focus card, key numbers, quick actions,
 * what needs attention, recent activity. Menu, actions and numbers come from the role.
 */
const RoleDashboardScreen = () => {
  const vm = useRoleDashboardViewModel();
  const data = vm.data;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <DashboardHeader onMenu={vm.openMenu} onNotifications={vm.onNotifications} unreadCount={vm.unreadCount} />

      <SideMenu
        visible={vm.menuOpen}
        items={vm.menu}
        userName={vm.userName}
        roleLabel={vm.roleLabel}
        onClose={vm.closeMenu}
        onSelect={vm.openModule}
        onLogout={vm.onMenuLogout}
      />

      {vm.isInitialLoading || vm.errorMessage || !data ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={vm.refreshing}
              onRefresh={vm.onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {/* Hero */}
          <View style={styles.hero}>
            <View style={styles.heroCircle} />
            <View style={styles.heroTop}>
              <View style={styles.flex}>
                <Text style={styles.greeting}>{vm.greeting},</Text>
                <Text style={styles.name} numberOfLines={1}>
                  {vm.userName}
                </Text>
              </View>
              <View style={styles.roleChip}>
                <Text style={styles.roleText}>{vm.roleLabel}</Text>
              </View>
            </View>
            <Text style={styles.date}>{formatDate(todayISO())}</Text>

            <View style={styles.focus}>
              <Text style={styles.focusTitle}>{data.focus.title}</Text>
              <Text style={styles.focusText}>{data.focus.text}</Text>
              {data.focus.actionKey ? (
                <Pressable
                  onPress={() => vm.openModule(data.focus.actionKey!)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.focusButton, pressed && styles.pressed]}
                >
                  <Text style={styles.focusButtonText}>{data.focus.actionLabel ?? 'Open'}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Key numbers */}
          <Text style={styles.sectionLabel}>Overview</Text>
          <View style={styles.grid}>
            {data.kpis.map(k => (
              <KpiCard key={k.key} kpi={k} />
            ))}
          </View>

          {/* Quick actions */}
          {vm.quickActions.length > 0 ? (
            <>
              <Text style={styles.sectionLabel}>Quick actions</Text>
              <View style={styles.grid}>
                {vm.quickActions.map(a => (
                  <QuickActionTile key={a.key} title={a.title} Icon={a.Icon} onPress={() => vm.openModule(a.key)} />
                ))}
              </View>
            </>
          ) : null}

          {data.attention.length > 0 ? (
            <SectionCard title={data.attentionTitle}>
              {data.attention.map((r, i) => (
                <ListRow
                  key={r.id}
                  title={r.title}
                  subtitle={r.subtitle}
                  right={r.right}
                  last={i === data.attention.length - 1}
                />
              ))}
            </SectionCard>
          ) : null}

          {data.blocks.map((b, i) => (
            <BlockCard key={`${b.type}-${b.title}-${i}`} block={b} />
          ))}

          {data.activity.length > 0 ? (
            <SectionCard title="Recent activity">
              {data.activity.map((r, i) => (
                <ListRow
                  key={r.id}
                  title={r.title}
                  subtitle={r.subtitle}
                  right={r.right}
                  last={i === data.activity.length - 1}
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
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  // Extra bottom space so the floating chat button never covers the last card
  content: { padding: 16, gap: 14, paddingBottom: 110 },
  sectionLabel: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },

  hero: {
    backgroundColor: colors.primary,
    borderRadius: 26,
    padding: 18,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 16,
      },
      android: { elevation: 6 },
    }),
  },
  heroCircle: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    top: -70,
    right: -60,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  greeting: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  name: { fontSize: 24, fontWeight: '800', color: colors.onPrimary },
  roleChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  roleText: { color: colors.onPrimary, fontSize: 12, fontWeight: '800' },
  date: { marginTop: 4, fontSize: 13, color: 'rgba(255,255,255,0.75)' },

  focus: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  focusTitle: { fontSize: 16, fontWeight: '800', color: colors.onPrimary },
  focusText: { fontSize: 13.5, lineHeight: 19, color: 'rgba(255,255,255,0.88)' },
  focusButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusButtonText: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
});

export default RoleDashboardScreen;
