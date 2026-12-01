import React, { ComponentType, useCallback } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { ScreenHeader, SelectSheet, StateView } from '../../../shared/components';
import {
  ChevronDownIcon,
  CloseIcon,
  FilterIcon,
  GalleryIcon,
  PlusIcon,
  SearchIcon,
} from '../../../shared/icons/ActionIcons';
import { IconProps } from '../../../shared/icons/HeaderIcons';
import { CalendarIcon } from '../../../shared/icons/MenuIcons';
import { GalleryEvent } from '../model/gallery.types';
import { useGalleryViewModel } from '../viewmodel/useGalleryViewModel';
import EventSection from './components/EventSection';
import GalleryOverlays from './components/GalleryOverlays';

const FilterButton = ({
  Icon,
  label,
  active,
  onPress,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.filter, active && styles.filterActive, pressed && styles.pressed]}
  >
    <Icon color={active ? colors.primary : colors.textSecondary} size={16} strokeWidth={2} />
    <Text style={[styles.filterText, active && styles.filterTextActive]} numberOfLines={1}>
      {label}
    </Text>
    <ChevronDownIcon color={active ? colors.primary : colors.textSecondary} size={16} />
  </Pressable>
);

const GalleryScreen = () => {
  const vm = useGalleryViewModel();
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();
  const { actions, onShowAll } = vm;
  const { access, busyId, openUpload, openViewer, openEdit, deleteItem, deleteEvent } = actions;

  // Only roles with gallery.edit see the add button
  const addButton = access.canEdit ? (
    <Pressable
      onPress={() => openUpload(null)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Add photos or videos"
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
    </Pressable>
  ) : null;

  const renderItem = useCallback(
    ({ item }: { item: GalleryEvent }) => (
      <EventSection
        event={item}
        busyId={busyId}
        access={access}
        onAddPhotos={e => openUpload(e.id)}
        onDeleteEvent={e => deleteEvent(e)}
        onOpenItem={(e, index) => openViewer(e.id, index)}
        onEditItem={(e, i) => openEdit(e.id, i.id)}
        onDeleteItem={deleteItem}
        onShowAll={onShowAll}
      />
    ),
    [busyId, access, openUpload, deleteEvent, openViewer, openEdit, deleteItem, onShowAll],
  );

  const listHeader = (
    <View style={styles.listHead}>
      <Text style={styles.count}>
        {vm.itemCount} {vm.itemCount === 1 ? 'item' : 'items'}
      </Text>
      {vm.hasFilters ? (
        <Pressable onPress={vm.clearFilters} hitSlop={8} accessibilityRole="button">
          <Text style={styles.clearText}>Clear filters</Text>
        </Pressable>
      ) : null}
    </View>
  );

  const empty = (
    <View style={styles.empty}>
      <View style={styles.emptyHalo}>
        <View style={styles.emptyCircle}>
          <GalleryIcon color={colors.onPrimary} size={30} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>{vm.hasFilters ? 'Nothing matches' : 'No photos or videos yet'}</Text>
      <Text style={styles.emptyText}>
        {vm.hasFilters
          ? 'Try a different search or clear the filters.'
          : access.canEdit
          ? 'Tap + to add the first event photos.'
          : 'Event photos and videos will show here.'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Gallery" onBack={vm.onBack} right={addButton} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : (
        <>
          {/* Filters (fixed above the list) */}
          <View style={styles.filters}>
            <View style={styles.search}>
              <SearchIcon color={colors.textMuted} size={18} />
              <TextInput
                value={vm.search}
                onChangeText={vm.setSearch}
                placeholder="Search title, event or description"
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
              />
              {vm.search ? (
                <Pressable onPress={() => vm.setSearch('')} hitSlop={8} accessibilityLabel="Clear search">
                  <CloseIcon color={colors.textMuted} size={16} strokeWidth={2.2} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.filterRow}>
              <FilterButton
                Icon={FilterIcon}
                label={vm.typeLabel}
                active={vm.type !== 'all'}
                onPress={() => vm.openSheet('type')}
              />
              <FilterButton
                Icon={CalendarIcon}
                label={vm.eventLabel}
                active={vm.eventId !== 'all'}
                onPress={() => vm.openSheet('event')}
              />
            </View>
          </View>

          <FlatList
            data={vm.events}
            keyExtractor={e => e.id}
            renderItem={renderItem}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={empty}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            refreshControl={
              <RefreshControl
                refreshing={vm.refreshing}
                onRefresh={vm.onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
          />
        </>
      )}

      <SelectSheet
        visible={vm.sheet === 'type'}
        title="Select type"
        options={vm.typeOptions}
        value={vm.type}
        onChange={vm.setType}
        onClose={vm.closeSheet}
      />
      <SelectSheet
        visible={vm.sheet === 'event'}
        title="Select event"
        options={vm.eventOptions}
        value={vm.eventId}
        onChange={vm.setEventId}
        onClose={vm.closeSheet}
      />
      <GalleryOverlays actions={actions} />
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.7 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: { elevation: 4 },
    }),
  },

  // ---- Filters ----
  filters: { paddingTop: 14, paddingHorizontal: 16, gap: 10 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: colors.text, paddingVertical: 0 },
  filterRow: { flexDirection: 'row', gap: 10 },
  filter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  filterActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  filterText: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colors.text },
  filterTextActive: { color: colors.primary },

  // ---- List ----
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  listHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  count: { fontSize: 14, fontWeight: '800', color: colors.textSecondary },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  separator: { height: 14 },

  // ---- Empty ----
  empty: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 24 },
  emptyHalo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  emptyText: { marginTop: 6, fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
});

export default GalleryScreen;
