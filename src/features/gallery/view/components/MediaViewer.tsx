import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ImageStyle,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  StyleProp,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mediaSource } from '../../../../core/api';
import { colors } from '../../../../core/theme/colors';
import { formatDate } from '../../../../core/utils/dateUtils';
import { CloseIcon, EditIcon, PlayIcon, TrashIcon } from '../../../../shared/icons/ActionIcons';
import { formatFileSize, GalleryEvent, GalleryItem } from '../../model/gallery.types';
import MediaThumb from './MediaThumb';

interface Props {
  event: GalleryEvent;
  /** Which item to open on */
  startIndex: number;
  onClose: () => void;
  /** Left out for users without the permission (the button is then not shown) */
  onEdit?: (item: GalleryItem) => void;
  onDelete?: (item: GalleryItem) => void;
}

const WIDTH = Dimensions.get('window').width;

/** Full photo with a spinner until it has loaded */
const FullImage = ({ uri, style }: { uri: string; style: StyleProp<ImageStyle> }) => {
  const [loading, setLoading] = useState(true);
  return (
    <>
      <Image
        source={mediaSource(uri)}
        style={style}
        resizeMode="contain"
        onLoadEnd={() => setLoading(false)}
      />
      {loading ? <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.onPrimary} size="large" /> : null}
    </>
  );
};

/**
 * Full-screen preview. Swipe left / right to move through the event's photos and videos.
 * Photos show the picture; videos show a poster with a play mark (playing a video needs a
 * video player library, which the app does not have yet).
 */
const MediaViewer = ({ event, startIndex, onClose, onEdit, onDelete }: Props) => {
  const items = event.items;
  const [index, setIndex] = useState(Math.min(startIndex, Math.max(0, items.length - 1)));
  const listRef = useRef<FlatList<GalleryItem>>(null);
  const current = items[index];

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / WIDTH));
  };

  if (!current) {
    return null;
  }

  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.screen}>
        <StatusBar barStyle="light-content" />

        {/* Top bar */}
        <SafeAreaView edges={['top']} style={styles.top}>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close preview"
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          >
            <CloseIcon color={colors.onPrimary} size={20} strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.counter} accessibilityLiveRegion="polite">
            {index + 1} / {items.length}
          </Text>
          <View style={styles.close} />
        </SafeAreaView>

        {/* Pages */}
        <FlatList
          ref={listRef}
          data={items}
          keyExtractor={i => i.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={index}
          getItemLayout={(_, i) => ({ length: WIDTH, offset: WIDTH * i, index: i })}
          onMomentumScrollEnd={onScrollEnd}
          style={styles.pager}
          renderItem={({ item }) => (
            <View style={styles.page}>
              {item.type === 'photo' && item.uri ? (
                <FullImage uri={item.uri} style={styles.image} />
              ) : (
                <View>
                  <MediaThumb
                    type={item.type}
                    seed={item.id}
                    badge={false}
                    iconSize={72}
                    style={styles.poster}
                  />
                  {item.type === 'video' ? (
                    <View style={styles.playBadge}>
                      <PlayIcon color={colors.onPrimary} size={30} strokeWidth={1.8} />
                      <Text style={styles.playText}>Video</Text>
                    </View>
                  ) : null}
                </View>
              )}
            </View>
          )}
        />

        {/* Details + actions */}
        <SafeAreaView edges={['bottom']} style={styles.bottom}>
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={2}>
              {current.title}
            </Text>
            <Text style={styles.sub} numberOfLines={1}>
              {event.title}
              {event.date ? ` · ${formatDate(event.date)}` : ''}
            </Text>
            <Text style={styles.sub} numberOfLines={1}>
              {current.fileName} · {current.type === 'video' ? 'Video' : 'Photo'} ·{' '}
              {formatFileSize(current.sizeBytes)}
            </Text>
          </View>
          {onEdit || onDelete ? (
            <View style={styles.actions}>
              {onEdit ? (
                <Pressable
                  onPress={() => onEdit(current)}
                  accessibilityRole="button"
                  accessibilityLabel="Edit title"
                  style={({ pressed }) => [styles.action, pressed && styles.pressed]}
                >
                  <EditIcon color={colors.onPrimary} size={20} strokeWidth={2} />
                </Pressable>
              ) : null}
              {onDelete ? (
                <Pressable
                  onPress={() => onDelete(current)}
                  accessibilityRole="button"
                  accessibilityLabel="Delete"
                  style={({ pressed }) => [styles.action, styles.actionDanger, pressed && styles.pressed]}
                >
                  <TrashIcon color={colors.onPrimary} size={20} strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B1220' },
  pressed: { opacity: 0.65 },

  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
  close: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },

  pager: { flex: 1 },
  page: { width: WIDTH, flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: WIDTH, height: '100%' },
  poster: { width: WIDTH - 32, height: 320, borderRadius: 22 },
  playBadge: {
    position: 'absolute',
    alignSelf: 'center',
    top: 120,
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(10,22,40,0.7)',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  playText: { color: colors.onPrimary, fontSize: 12.5, fontWeight: '700' },

  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 12 },
  info: { flex: 1, gap: 2 },
  title: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
  sub: { color: 'rgba(255,255,255,0.7)', fontSize: 12.5 },
  actions: { flexDirection: 'row', gap: 10 },
  action: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionDanger: { backgroundColor: colors.error },
});

export default MediaViewer;
