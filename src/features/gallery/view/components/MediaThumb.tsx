import React, { memo, useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { mediaSource } from '../../../../core/api';
import { colors } from '../../../../core/theme/colors';
import { GalleryIcon, PlayIcon } from '../../../../shared/icons/ActionIcons';
import { MediaType } from '../../model/gallery.types';

/** Soft backgrounds for items that have no picture yet (sample data) */
const TINTS = ['#DCEBFA', '#DDF4EE', '#E8EAFD', '#E3F2F5', '#FDF0DC', '#F1E4F5'];

const tintFor = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 997;
  }
  return TINTS[h % TINTS.length];
};

interface Props {
  type: MediaType;
  uri?: string;
  /** Picks the placeholder colour, so the same item always looks the same */
  seed: string;
  /** Show the "Video" badge with a play button */
  badge?: boolean;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** Picture of a photo / video: the real image, or a tinted placeholder with an icon */
const MediaThumb = ({ type, uri, seed, badge = true, iconSize = 34, style }: Props) => {
  const isVideo = type === 'video';
  // Spinner until the picture has loaded (or failed), then it is hidden
  const [loading, setLoading] = useState(!!uri && !/\.(mp4|mov|m4v|webm|3gp|mkv|avi)(\?.*)?$/i.test(uri));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setLoading(!!uri);
    setFailed(false);
  }, [uri]);

  // A video file cannot be drawn by <Image>: show the play placeholder instead of a failed load
  const isVideoFile = /\.(mp4|mov|m4v|webm|3gp|mkv|avi)(\?.*)?$/i.test(uri ?? '');
  const showImage = !!uri && !failed && !isVideoFile;
  return (
    <View style={[styles.box, { backgroundColor: tintFor(seed) }, style]}>
      {showImage ? (
        <>
          <Image
            source={mediaSource(uri)}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onLoadEnd={() => setLoading(false)}
            onError={e => {
              if (__DEV__) {
                console.log('[image] failed to load', uri, e.nativeEvent?.error);
              }
              setFailed(true);
              setLoading(false);
            }}
          />
          {loading ? <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.primary} /> : null}
        </>
      ) : isVideo ? (
        <PlayIcon color={colors.primary} size={iconSize + 6} strokeWidth={1.8} />
      ) : (
        <GalleryIcon color={colors.primary} size={iconSize} strokeWidth={1.6} />
      )}
      {isVideo && badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>VIDEO</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  badge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(10,22,40,0.7)',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  badgeText: { color: colors.onPrimary, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5 },
});

export default memo(MediaThumb);
