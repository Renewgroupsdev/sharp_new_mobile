import { GALLERY_UPLOAD } from '../../../core/constants/appConstants';

export type MediaType = 'photo' | 'video';
export type TypeFilter = 'all' | MediaType;

export interface GalleryItem {
  id: string;
  /** e.g. "Team Communication (2)" */
  title: string;
  fileName: string;
  type: MediaType;
  sizeBytes: number;
  /** Image / video address (local file or server URL). Without one a tinted placeholder is drawn. */
  uri?: string;
}

/** One event and its photos / videos */
export interface GalleryEvent {
  id: string;
  title: string;
  eventName: string;
  /** "YYYY-MM-DD" or '' */
  date: string;
  description: string;
  items: GalleryItem[];
}

/** A file chosen on the phone, not uploaded yet */
export interface PickedFile {
  uri?: string;
  fileName: string;
  type: MediaType;
  sizeBytes: number;
}

/** What the Add photos / videos form edits */
export interface UploadFormValues {
  title: string;
  eventName: string;
  date: string;
  description: string;
}

export type UploadFormErrors = Partial<Record<'title' | 'files', string>>;

export const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'Photos and videos' },
  { value: 'photo', label: 'Photos' },
  { value: 'video', label: 'Videos' },
];

const BYTES_PER_MB = 1024 * 1024;

/** Upload limits in bytes. The numbers live in core/constants/appConstants.ts (GALLERY_UPLOAD). */
export const LIMITS = {
  maxFiles: GALLERY_UPLOAD.MAX_FILES,
  imageBytes: GALLERY_UPLOAD.MAX_IMAGE_MB * BYTES_PER_MB,
  videoBytes: GALLERY_UPLOAD.MAX_VIDEO_MB * BYTES_PER_MB,
};

/** An event together with one of its items (used by the preview and the rename sheet) */
export interface ItemRef {
  event: GalleryEvent;
  item: GalleryItem;
}

/** null = the file is fine, otherwise the error to show the user */
export const validateFile = (f: PickedFile): string | null => {
  const isVideo = f.type === 'video';
  const limit = isVideo ? LIMITS.videoBytes : LIMITS.imageBytes;
  if (f.sizeBytes > limit) {
    return `${f.fileName} is ${formatFileSize(f.sizeBytes)}. ${isVideo ? 'Videos' : 'Images'} must be ${
      isVideo ? GALLERY_UPLOAD.MAX_VIDEO_MB : GALLERY_UPLOAD.MAX_IMAGE_MB
    } MB or smaller.`;
  }
  return null;
};

export const SUPPORTED_FORMATS = 'JPG, PNG, GIF, WebP, MP4, WebM and MOV';

export const eventCounts = (e: GalleryEvent) => {
  const photos = e.items.filter(i => i.type === 'photo').length;
  const videos = e.items.length - photos;
  return { files: e.items.length, photos, videos };
};

/** 1536000 -> "1.5 MB" */
export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
