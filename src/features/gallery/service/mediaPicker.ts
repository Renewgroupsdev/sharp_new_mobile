import { DEFAULT_LIMITS, PickedFile } from '../model/gallery.types';

/**
 * THE ONE PLACE that opens the phone's photo / video library.
 *
 * Right now it returns sample files so the whole upload flow can be used and tested.
 * To use the real library, install `react-native-image-picker`, rebuild the app, and
 * replace `pickMedia` with:
 *
 *   import { launchImageLibrary } from 'react-native-image-picker';
 *
 *   export const pickMedia = async (remaining: number): Promise<PickResult> => {
 *     const res = await launchImageLibrary({ mediaType: 'mixed', selectionLimit: remaining });
 *     if (res.didCancel) return { files: [] };
 *     if (res.errorCode) return { files: [], message: res.errorMessage ?? 'Could not open the library.' };
 *     return filterFormats(
 *       (res.assets ?? []).map(a => ({
 *         uri: a.uri,
 *         fileName: a.fileName ?? 'file',
 *         type: a.type?.startsWith('video/') ? 'video' : 'photo',
 *         sizeBytes: a.fileSize ?? 0,
 *         mime: a.type ?? '',
 *       })),
 *     );
 *   };
 *
 * File SIZE limits (the server's capabilities.limits) are checked by the
 * upload form for every file, so they apply to whichever picker is used. Nothing else in
 * the Gallery changes.
 */
export interface PickResult {
  files: PickedFile[];
  /** Shown to the user, e.g. when files were skipped for an unsupported format */
  message?: string;
}

const ALLOWED_MIME = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

interface RawPicked extends PickedFile {
  mime: string;
}

/** Drops unsupported formats and says so (use with the real picker) */
export const filterFormats = (raw: RawPicked[]): PickResult => {
  const kept: PickedFile[] = [];
  let skipped = 0;
  raw.forEach(({ mime, ...file }) => {
    if (ALLOWED_MIME.includes(mime)) {
      kept.push(file);
    } else {
      skipped++;
    }
  });
  return {
    files: kept,
    message: skipped
      ? `${skipped} file${skipped > 1 ? 's were' : ' was'} skipped (unsupported format).`
      : undefined,
  };
};

/**
 * SAMPLE picker. Each tap returns 4 pretend files: two are within the limits and two are
 * too big, so the size errors can be seen. Sizes are worked out from the limits in
 * core/constants/appConstants.ts, so they stay right when you change those numbers.
 */
const IMAGE_BYTES = DEFAULT_LIMITS.imageMb * 1024 * 1024;
const VIDEO_BYTES = DEFAULT_LIMITS.videoMb * 1024 * 1024;
let sampleCounter = 1;
export const pickMedia = async (remaining: number): Promise<PickResult> => {
  const make = (n: number): PickedFile => {
    switch (n % 4) {
      case 1:
        return { fileName: `photo_${n}.jpg`, type: 'photo', sizeBytes: IMAGE_BYTES * 0.6 };
      case 2:
        return { fileName: `big_photo_${n}.jpg`, type: 'photo', sizeBytes: IMAGE_BYTES * 1.5 };
      case 3:
        return { fileName: `clip_${n}.mp4`, type: 'video', sizeBytes: VIDEO_BYTES * 0.75 };
      default:
        return { fileName: `long_clip_${n}.mp4`, type: 'video', sizeBytes: VIDEO_BYTES * 1.5 };
    }
  };
  const files = Array.from({ length: Math.min(4, remaining) }, () => make(sampleCounter++));
  return { files };
};
