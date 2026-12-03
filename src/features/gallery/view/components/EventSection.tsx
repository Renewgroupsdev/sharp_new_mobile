import React, { memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { PlusIcon, TrashIcon } from '../../../../shared/icons/ActionIcons';
import { CalendarIcon, ChevronRightIcon } from '../../../../shared/icons/MenuIcons';
import { allows, eventCounts, GalleryEvent, GalleryItem } from '../../model/gallery.types';
import { GalleryAccess } from '../../model/useGalleryAccess';
import MediaGrid, { PREVIEW_LIMIT } from './MediaGrid';

interface Props {
  event: GalleryEvent;
  busyId: string | null;
  access: GalleryAccess;
  onAddPhotos: (e: GalleryEvent) => void;
  onDeleteEvent: (e: GalleryEvent) => void;
  onOpenItem: (e: GalleryEvent, index: number) => void;
  onEditItem: (e: GalleryEvent, i: GalleryItem) => void;
  onDeleteItem: (e: GalleryEvent, i: GalleryItem) => void;
  onShowAll: (e: GalleryEvent) => void;
}

/** One event: title, date, counts, role-based buttons, and its photo + video grid */
const EventSection = ({
  event,
  busyId,
  access,
  onAddPhotos,
  onDeleteEvent,
  onOpenItem,
  onEditItem,
  onDeleteItem,
  onShowAll,
}: Props) => {
  const counts = eventCounts(event);
  // Buttons come from this event's server actions (screen capabilities when it sent none)
  const canAdd = allows(event.actions, 'upload', access.canEdit);
  const canDeleteEvent = allows(event.actions, 'delete', access.canDelete);
  const hasButtons = canAdd || canDeleteEvent;
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>
        <View style={styles.meta}>
          {event.date ? (
            <View style={styles.metaItem}>
              <CalendarIcon color={colors.textMuted} size={14} />
              <Text style={styles.metaText}>{formatDate(event.date)}</Text>
            </View>
          ) : null}
          <Text style={styles.metaText}>
            {counts.files} {counts.files === 1 ? 'file' : 'files'}
          </Text>
          <Text style={styles.metaText}>
            {counts.photos} {counts.photos === 1 ? 'photo' : 'photos'}
          </Text>
          <Text style={styles.metaText}>
            {counts.videos} {counts.videos === 1 ? 'video' : 'videos'}
          </Text>
        </View>
      </View>

      {/* Add / Delete: only for roles with gallery.edit / gallery.delete */}
      {hasButtons ? (
        <View style={styles.buttons}>
          {canAdd ? (
            <Pressable
              onPress={() => onAddPhotos(event)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.add, pressed && styles.pressed]}
            >
              <PlusIcon color={colors.onPrimary} size={16} strokeWidth={2.4} />
              <Text style={styles.addText}>Add photos</Text>
            </Pressable>
          ) : null}
          {canDeleteEvent ? (
            busyId === event.id ? (
              <ActivityIndicator color={colors.primary} style={styles.deleting} />
            ) : (
              <Pressable
                onPress={() => onDeleteEvent(event)}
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

      {event.items.length === 0 ? (
        <Text style={styles.empty}>No photos or videos in this event yet.</Text>
      ) : (
        <>
          <MediaGrid
            items={event.items}
            busyId={busyId}
            canEdit={access.canRename}
            canDelete={access.canDelete}
            onOpen={index => onOpenItem(event, index)}
            onEdit={item => onEditItem(event, item)}
            onDelete={item => onDeleteItem(event, item)}
            onShowAll={() => onShowAll(event)}
          />
          {event.items.length > PREVIEW_LIMIT ? (
            <Pressable
              onPress={() => onShowAll(event)}
              accessibilityRole="button"
              accessibilityLabel={`Show all ${event.items.length} files`}
              style={({ pressed }) => [styles.showAll, pressed && styles.pressed]}
            >
              <Text style={styles.showAllText}>Show all {event.items.length}</Text>
              <ChevronRightIcon color={colors.primary} size={18} strokeWidth={2.4} />
            </Pressable>
          ) : null}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 14,
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
    }),
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4, marginTop: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12.5, fontWeight: '600', color: colors.textSecondary },

  buttons: { flexDirection: 'row', gap: 10 },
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
  pressed: { opacity: 0.75 },

  showAll: {
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  showAllText: { color: colors.primary, fontSize: 14, fontWeight: '800' },
  empty: { fontSize: 13.5, color: colors.textMuted, paddingVertical: 8 },
});

export default memo(EventSection);
