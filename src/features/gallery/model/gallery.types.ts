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
  /** Full image / video address (server URL). Without one a tinted placeholder is drawn. */
  uri?: string;
  /** Small picture for grids */
  thumbUri?: string;
  /** What this user may do on this file: "rename", "delete" */
  actions?: string[];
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
  /** Totals from the server (the list may only carry some items) */
  counts?: { files: number; photos: number; videos: number };
  coverUrl?: string;
  /** What this user may do on this event: "view", "upload", "delete" */
  actions?: string[];
}

/** A file chosen on the phone, not uploaded yet */
export interface PickedFile {
  uri?: string;
  fileName: string;
  type: MediaType;
  sizeBytes: number;
  /** e.g. "image/jpeg" */
  mime?: string;
}

/** What the Add photos / videos form edits */
export interface UploadFormValues {
  title: string;
  eventName: string;
  date: string;
  description: string;
}

export type UploadFormErrors = Partial<Record<'title' | 'files', string>>;

const BYTES_PER_MB = 1024 * 1024;

/** Upload limits from the server (`capabilities.limits`) */
export interface GalleryLimits {
  maxFiles: number;
  imageMb: number;
  videoMb: number;
  /** e.g. "JPG, PNG, MP4" */
  formats: string;
}

/** Used only until the server has sent its limits (numbers live in core/constants/appConstants.ts) */
export const DEFAULT_LIMITS: GalleryLimits = {
  maxFiles: GALLERY_UPLOAD.MAX_FILES,
  imageMb: GALLERY_UPLOAD.MAX_IMAGE_MB,
  videoMb: GALLERY_UPLOAD.MAX_VIDEO_MB,
  formats: 'JPG, PNG, GIF, WebP, MP4, WebM and MOV',
};

/** An event together with one of its items (used by the preview and the rename sheet) */
export interface ItemRef {
  event: GalleryEvent;
  item: GalleryItem;
}

/** null = the file is fine, otherwise the error to show the user */
export const validateFile = (f: PickedFile, limits: GalleryLimits = DEFAULT_LIMITS): string | null => {
  const isVideo = f.type === 'video';
  const limitMb = isVideo ? limits.videoMb : limits.imageMb;
  if (f.sizeBytes > limitMb * BYTES_PER_MB) {
    return `${f.fileName} is ${formatFileSize(f.sizeBytes)}. ${
      isVideo ? 'Videos' : 'Images'
    } must be ${limitMb} MB or smaller.`;
  }
  return null;
};

export const eventCounts = (e: GalleryEvent) => {
  if (e.counts) {
    return e.counts;
  }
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

/** Row-level permission: the server `actions` list wins, `fallback` (screen capability) when it sent none */
export const allows = (actions: string[] | undefined, name: string, fallback: boolean) =>
  actions ? actions.includes(name) : fallback;
