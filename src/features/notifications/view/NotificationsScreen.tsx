import React, { ComponentType, memo } from 'react';
import {
  Pressable,
  RefreshControl,
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { FilterButton, ScreenHeader, SelectSheet, StateView } from '../../../shared/components';
import { GalleryIcon } from '../../../shared/icons/ActionIcons';
import { BellIcon, IconProps } from '../../../shared/icons/HeaderIcons';
import {
  AttendanceIcon,
  CertificateIcon,
  CheckAllIcon,
  ChevronRightIcon,
  CommunityIcon,
  CourseIcon,
  InfoIcon,
  ShieldIcon,
  UsersIcon,
} from '../../../shared/icons/MenuIcons';
import { AppNotification, NotificationKind, timeAgo } from '../model/notification.types';
import { NotificationFilter, useNotificationsViewModel } from '../viewmodel/useNotificationsViewModel';

const KIND_ICON: Record<NotificationKind, ComponentType<IconProps>> = {
  user: UsersIcon,
  course: CourseIcon,
  attendance: AttendanceIcon,
  certificate: CertificateIcon,
  community: UsersIcon,
  chat: CommunityIcon,
  gallery: GalleryIcon,
  security: ShieldIcon,
  system: InfoIcon,
};

/* ---------- One notification card ---------- */
const NotificationCard = memo(
  ({ item, onPress }: { item: AppNotification; onPress: (n: AppNotification) => void }) => {
    const Icon = KIND_ICON[item.kind] ?? InfoIcon;
    const unread = !item.read;
    return (
      <Pressable
        onPress={() => onPress(item)}
        accessibilityRole="button"
        accessibilityLabel={`${unread ? 'Unread. ' : ''}${item.title}. ${item.message}`}
        accessibilityHint={item.target ? 'Opens the related screen' : undefined}
        style={({ pressed }) => [styles.card, unread && styles.cardUnread, pressed && styles.pressed]}
      >
        <View style={[styles.iconTile, unread && styles.iconTileUnread]}>
          <Icon color={unread ? colors.onPrimary : colors.primary} size={20} />
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <Text style={[styles.cardTitle, unread && styles.cardTitleUnread]} numberOfLines={1}>
              {item.title}
            </Text>
            {unread ? <View style={styles.dot} /> : null}
          </View>
          <Text style={styles.cardMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.cardTime}>{timeAgo(item.createdAt)}</Text>
        </View>

        {/* Arrow: this notification opens a screen */}
        {item.target ? (
          <View style={styles.go}>
            <ChevronRightIcon color={colors.textMuted} size={18} />
          </View>
        ) : null}
      </Pressable>
    );
  },
);

/* ---------- All / Unread switch ---------- */
const FilterTabs = ({
  value,
  unreadCount,
  onChange,
}: {
  value: NotificationFilter;
  unreadCount: number;
  onChange: (f: NotificationFilter) => void;
}) => (
  <View style={styles.tabs}>
    {(['all', 'unread'] as const).map(key => {
      const active = value === key;
      return (
        <Pressable
          key={key}
          onPress={() => onChange(key)}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          style={[styles.tab, active && styles.tabActive]}
        >
          <Text style={[styles.tabText, active && styles.tabTextActive]}>
            {key === 'all' ? 'All' : 'Unread'}
          </Text>
          {key === 'unread' && unreadCount > 0 ? (
            <View style={[styles.count, active && styles.countActive]}>
              <Text style={[styles.countText, active && styles.countTextActive]}>{unreadCount}</Text>
            </View>
          ) : null}
        </Pressable>
      );
    })}
  </View>
);

/* ---------- Empty list ---------- */
const EmptyState = ({ filter }: { filter: NotificationFilter }) => (
  <View style={styles.empty}>
    <View style={styles.emptyHalo}>
      <View style={styles.emptyCircle}>
        <BellIcon color={colors.onPrimary} size={32} />
      </View>
    </View>
    <Text style={styles.emptyTitle}>
      {filter === 'unread' ? "You're all caught up" : 'No notifications yet'}
    </Text>
    <Text style={styles.emptyText}>
      {filter === 'unread'
        ? 'You have read every notification.'
        : 'Updates about users, courses and more will show here.'}
    </Text>
  </View>
);

const NotificationsScreen = () => {
  const vm = useNotificationsViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();

  const markAll =
    vm.canMarkAllRead && vm.unreadCount > 0 ? (
      <Pressable
        onPress={vm.onMarkAllRead}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Mark all as read"
        style={({ pressed }) => [styles.markAll, pressed && styles.pressed]}
      >
        <CheckAllIcon color={colors.primary} size={22} strokeWidth={2} />
      </Pressable>
    ) : null;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Notifications" onBack={vm.onBack} right={markAll} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <SectionList
          sections={vm.sections}
          keyExtractor={n => n.id}
          renderItem={({ item }) => <NotificationCard item={item} onPress={vm.onPressItem} />}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )}
          ListHeaderComponent={
            <View style={styles.headerGap}>
              <FilterTabs value={vm.filter} unreadCount={vm.unreadCount} onChange={vm.setFilter} />
              {vm.kindOptions.length > 0 ? (
                <View style={styles.kindRow}>
                  <FilterButton
                    label={vm.kindLabel}
                    active={vm.kind !== 'all'}
                    onPress={vm.openKindSheet}
                  />
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={<EmptyState filter={vm.filter} />}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={Separator}
          refreshControl={
            <RefreshControl
              refreshing={vm.refreshing}
              onRefresh={vm.onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}

      <SelectSheet
        visible={vm.kindSheet}
        title="Type"
        options={vm.kindOptions}
        value={vm.kind}
        onChange={vm.setKind}
        onClose={vm.closeKindSheet}
      />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  pressed: { opacity: 0.7 },
  markAll: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  headerGap: { gap: 10 },
  kindRow: { flexDirection: 'row' },

  // ---- Tabs ----
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.onPrimary },
  count: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  countText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  countTextActive: { color: colors.onPrimary },

  // ---- Sections + cards ----
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 4,
  },
  separator: { height: 10 },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardUnread: { backgroundColor: '#F5FAFF', borderColor: '#CFE3F5' },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTileUnread: { backgroundColor: colors.primary },
  cardBody: { flex: 1 },
  go: { justifyContent: 'center' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  cardTitleUnread: { fontWeight: '800' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
  cardMessage: { marginTop: 3, fontSize: 13.5, lineHeight: 19, color: colors.textSecondary },
  cardTime: { marginTop: 6, fontSize: 12, fontWeight: '600', color: colors.textMuted },

  // ---- Empty ----
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: 24 },
  emptyHalo: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: colors.text, textAlign: 'center' },
  emptyText: {
    marginTop: 6,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default NotificationsScreen;
