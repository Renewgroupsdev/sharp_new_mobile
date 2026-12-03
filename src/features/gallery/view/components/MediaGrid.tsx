import React, { ComponentType, memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { EditIcon, TrashIcon } from '../../../../shared/icons/ActionIcons';
import { IconProps } from '../../../../shared/icons/HeaderIcons';
import { allows, GalleryItem } from '../../model/gallery.types';
import MediaThumb from './MediaThumb';

/** At most this many tiles show on the list; the rest are behind "Show all" */
export const PREVIEW_LIMIT = 4;

const GAP = 8;

interface Row {
  items: GalleryItem[];
  height: number;
}

/**
 * Picks the layout from the number of items:
 *   1 -> one wide tile        2 -> two side by side
 *   3 -> one wide + two       4 -> 2 x 2
 *   all=true (the "all photos" screen) -> every item in rows of two, all the same size
 */
const buildRows = (items: GalleryItem[], all: boolean): Row[] => {
  if (all) {
    const rows: Row[] = [];
    for (let i = 0; i < items.length; i += 2) {
      rows.push({ items: items.slice(i, i + 2), height: 150 });
    }
    return rows;
  }
  const shown = items.slice(0, PREVIEW_LIMIT);
  switch (shown.length) {
    case 1:
      return [{ items: shown, height: 210 }];
    case 2:
      return [{ items: shown, height: 160 }];
    case 3:
      return [
        { items: [shown[0]], height: 170 },
        { items: [shown[1], shown[2]], height: 125 },
      ];
    default:
      return [
        { items: shown.slice(0, 2), height: 130 },
        { items: shown.slice(2, 4), height: 130 },
      ];
  }
};

const RoundButton = ({
  Icon,
  label,
  onPress,
  danger,
}: {
  Icon: ComponentType<IconProps>;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={4}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [styles.round, pressed && styles.pressed]}
  >
    <Icon color={danger ? colors.error : colors.primary} size={15} strokeWidth={2.1} />
  </Pressable>
);

interface TileProps {
  item: GalleryItem;
  height: number;
  busy: boolean;
  /** "+3" dark cover on the last tile when more items are hidden */
  moreCount?: number;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const Tile = ({ item, height, busy, moreCount, onPress, onEdit, onDelete }: TileProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={moreCount ? `Show all, ${moreCount} more` : `${item.title}, ${item.type}`}
    style={({ pressed }) => [styles.tile, { height }, pressed && styles.pressed]}
  >
    <MediaThumb
      type={item.type}
      uri={item.thumbUri ?? (item.type === 'photo' ? item.uri : undefined)}
      seed={item.id}
      style={StyleSheet.absoluteFill}
    />

    {/* Title strip */}
    <View style={styles.strip}>
      <Text style={styles.stripText} numberOfLines={1}>
        {item.title}
      </Text>
    </View>

    {/* Edit / delete (only for users who may) */}
    {busy ? (
      <View style={styles.actions}>
        <View style={styles.round}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      </View>
    ) : onEdit || onDelete ? (
      <View style={styles.actions}>
        {onEdit ? <RoundButton Icon={EditIcon} label="Edit title" onPress={onEdit} /> : null}
        {onDelete ? <RoundButton Icon={TrashIcon} label="Delete" onPress={onDelete} danger /> : null}
      </View>
    ) : null}

    {moreCount ? (
      <View style={styles.more}>
        <Text style={styles.moreText}>+{moreCount}</Text>
        <Text style={styles.moreSub}>more</Text>
      </View>
    ) : null}
  </Pressable>
);

interface Props {
  items: GalleryItem[];
  /** Show every item (rows of two) instead of the 1-4 preview layouts */
  all?: boolean;
  busyId: string | null;
  canEdit: boolean;
  canDelete: boolean;
  /** Opens the preview at this item's position */
  onOpen: (index: number) => void;
  onEdit: (item: GalleryItem) => void;
  onDelete: (item: GalleryItem) => void;
  /** Tapping the "+N" tile */
  onShowAll?: () => void;
}

/** Photos and videos of an event as a tidy grid */
const MediaGrid = ({
  items,
  all = false,
  busyId,
  canEdit,
  canDelete,
  onOpen,
  onEdit,
  onDelete,
  onShowAll,
}: Props) => {
  const rows = buildRows(items, all);
  const hidden = all ? 0 : Math.max(0, items.length - PREVIEW_LIMIT);

  return (
    <View style={styles.grid}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.items.map(item => {
            const isLastShown = !all && hidden > 0 && item === items[PREVIEW_LIMIT - 1];
            return (
              <View key={item.id} style={styles.cell}>
                <Tile
                  item={item}
                  height={row.height}
                  busy={busyId === item.id}
                  moreCount={isLastShown ? hidden : undefined}
                  onPress={isLastShown && onShowAll ? onShowAll : () => onOpen(items.indexOf(item))}
                  onEdit={allows(item.actions, 'rename', canEdit) && !isLastShown ? () => onEdit(item) : undefined}
                  onDelete={allows(item.actions, 'delete', canDelete) && !isLastShown ? () => onDelete(item) : undefined}
                />
              </View>
            );
          })}
          {/* Keeps a lone tile in an "all" row the same size as the others */}
          {all && row.items.length === 1 ? <View style={styles.cell} /> : null}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  cell: { flex: 1 },
  pressed: { opacity: 0.85 },
  tile: { borderRadius: 16, overflow: 'hidden', backgroundColor: colors.primarySoft },

  strip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10,22,40,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  stripText: { color: colors.onPrimary, fontSize: 12.5, fontWeight: '700' },

  actions: { position: 'absolute', top: 8, right: 8, flexDirection: 'row', gap: 6 },
  round: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  more: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(10,22,40,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: { color: colors.onPrimary, fontSize: 28, fontWeight: '800' },
  moreSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
});

export default memo(MediaGrid);
