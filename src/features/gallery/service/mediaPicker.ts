import { launchImageLibrary } from 'react-native-image-picker';

import { PickedFile } from '../model/gallery.types';

/**
 * THE ONE PLACE that opens the phone's photo / video library (react-native-image-picker).
 *
 * File SIZE limits (the server's capabilities.limits) are checked by the upload form for
 * every file, so they apply to whichever picker is used.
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

/** Drops unsupported formats and says so. The mime type is kept for the upload. */
export const filterFormats = (raw: RawPicked[]): PickResult => {
  const kept: PickedFile[] = [];
  let skipped = 0;
  raw.forEach(file => {
    if (ALLOWED_MIME.includes(file.mime)) {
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

/** Opens the library for photos and videos (up to `remaining` files) */
export const pickMedia = async (remaining: number): Promise<PickResult> => {
  const res = await launchImageLibrary({ mediaType: 'mixed', selectionLimit: remaining });
  if (res.didCancel) {
    return { files: [] };
  }
  if (res.errorCode) {
    return { files: [], message: res.errorMessage ?? 'Could not open the library.' };
  }
  return filterFormats(
    (res.assets ?? [])
      .filter(a => !!a.uri)
      .map(a => {
        const mime = a.type ?? '';
        return {
          uri: a.uri,
          fileName: a.fileName ?? 'file',
          type: mime.startsWith('video/') ? 'video' : 'photo',
          sizeBytes: a.fileSize ?? 0,
          mime,
        } as RawPicked;
      }),
  );
};
