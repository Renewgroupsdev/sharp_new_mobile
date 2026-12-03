import React from 'react';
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

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { formatDate } from '../../../core/utils/dateUtils';
import { ScreenHeader, StateView } from '../../../shared/components';
import { GalleryIcon, PlusIcon, TrashIcon } from '../../../shared/icons/ActionIcons';
import { CalendarIcon } from '../../../shared/icons/MenuIcons';
import { ScreenProps } from '../../../navigation/types';
import { Routes } from '../../../navigation/routes';
import { allows, eventCounts } from '../model/gallery.types';
import { useEventGalleryViewModel } from '../viewmodel/useEventGalleryViewModel';
import GalleryOverlays from './components/GalleryOverlays';
import MediaGrid from './components/MediaGrid';

/** Every photo and video of one event, with a full-screen preview on tap */
const EventGalleryScreen = ({ route }: ScreenProps<typeof Routes.GalleryEvent>) => {
  const vm = useEventGalleryViewModel(route.params.eventId);
  // Keep the content above the system navigation bar (3-button / gesture bar)
  const insets = useSafeAreaInsets();
  const { actions, event } = vm;
  const { access } = actions;

  const canAdd = event ? allows(event.actions, 'upload', access.canEdit) : false;
  const canDeleteEvent = event ? allows(event.actions, 'delete', access.canDelete) : false;

  const addButton = canAdd && event ? (
    <Pressable
      onPress={() => actions.openUpload(event.id)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Add photos"
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <PlusIcon color={colors.onPrimary} size={22} strokeWidth={2.4} />
    </Pressable>
  ) : null;

  const counts = event ? eventCounts(event) : null;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title={event?.title ?? 'Gallery'} onBack={vm.onBack} right={addButton} />

      {vm.isInitialLoading || vm.errorMessage ? (
        <StateView loading={vm.isInitialLoading} error={vm.errorMessage} onRetry={vm.onRetry} />
      ) : !event ? (
        <View style={styles.missing}>
          <GalleryIcon color={colors.textMuted} size={40} />
          <Text style={styles.missingTitle}>This event is no longer available</Text>
        </View>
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
          {/* About the event */}
          <View style={styles.info}>
            <Text style={styles.eventName} numberOfLines={2}>
              {event.eventName || event.title}
            </Text>
            <View style={styles.meta}>
              {event.date ? (
                <View style={styles.metaItem}>
                  <CalendarIcon color={colors.textMuted} size={14} />
                  <Text style={styles.metaText}>{formatDate(event.date)}</Text>
                </View>
              ) : null}
              <Text style={styles.metaText}>{counts?.photos} photos</Text>
              <Text style={styles.metaText}>{counts?.videos} videos</Text>
            </View>
            {event.description ? <Text style={styles.description}>{event.description}</Text> : null}

            {canAdd || canDeleteEvent ? (
              <View style={styles.buttons}>
                {canAdd ? (
                  <Pressable
                    onPress={() => actions.openUpload(event.id)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.add, pressed && styles.pressed]}
                  >
                    <PlusIcon color={colors.onPrimary} size={16} strokeWidth={2.4} />
                    <Text style={styles.addText}>Add photos</Text>
                  </Pressable>
                ) : null}
                {canDeleteEvent ? (
                  actions.busyId === event.id ? (
                    <ActivityIndicator color={colors.primary} style={styles.deleting} />
                  ) : (
                    <Pressable
                      onPress={() => actions.deleteEvent(event, vm.onBack)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
                    >
                      <TrashIcon color={colors.error} size={16} strokeWidth={2} />
                      <Text style={styles.deleteText}>Delete event</Text>
                    </Pressable>
                  )
                ) : null}
              </View>
            ) : null}
          </View>

          {event.items.length === 0 ? (
            <Text style={styles.empty}>No photos or videos in this event yet.</Text>
          ) : (
            <MediaGrid
              all
              items={event.items}
              busyId={actions.busyId}
              canEdit={access.canRename}
              canDelete={access.canDelete}
              onOpen={index => actions.openViewer(event.id, index)}
              onEdit={item => actions.openEdit(event.id, item.id)}
              onDelete={item => actions.deleteItem(event, item)}
            />
          )}
        </ScrollView>
      )}

      <GalleryOverlays actions={actions} />
    </View>
  );
};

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
  content: { padding: 16, paddingBottom: 32, gap: 14 },

  info: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eventName: { fontSize: 17, fontWeight: '800', color: colors.text },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12.5, fontWeight: '600', color: colors.textSecondary },
  description: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },

  buttons: { flexDirection: 'row', gap: 10, marginTop: 4 },
  add: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addText: { color: colors.onPrimary, fontSize: 14, fontWeight: '700' },
  delete: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.errorSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteText: { color: colors.error, fontSize: 14, fontWeight: '700' },
  deleting: { flex: 1, height: 44 },

  empty: { fontSize: 14, color: colors.textMuted, textAlign: 'center', paddingVertical: 24 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  missingTitle: { fontSize: 16, fontWeight: '700', color: colors.textSecondary, textAlign: 'center' },
});

export default EventGalleryScreen;
