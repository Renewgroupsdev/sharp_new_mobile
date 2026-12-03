import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../core/theme/colors';
import DashboardHeader from '../../admin/view/components/DashboardHeader';
import SideMenu from '../../admin/view/components/SideMenu';
import ChatFab from '../../chat/view/components/ChatFab';
import { useRoleDashboardViewModel } from '../viewmodel/useRoleDashboardViewModel';

/**
 * Placeholder dashboard: text only. Reuses the same header, side menu, notifications and chat button
 * as every other role. Replace with real widgets later.
 */
const RoleTextDashboardScreen = () => {
  const vm = useRoleDashboardViewModel({ loadData: false });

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

      <View style={styles.body}>
        <Text style={styles.greeting}>
          {vm.greeting}, {vm.userName}
        </Text>
        <Text style={styles.title}>{vm.roleLabel} Dashboard</Text>
        <Text style={styles.text}>Welcome. Use the menu to open your screens.</Text>
      </View>

      <ChatFab />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  greeting: { fontSize: 15, color: colors.textSecondary, fontWeight: '600' },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
  text: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});

export default RoleTextDashboardScreen;
