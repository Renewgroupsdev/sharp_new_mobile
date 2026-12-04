import {
  Api,
  ApiEnvelope,
  ApiError,
  cleanParams,
  FilterDef,
  ListData,
  resolveMediaUrl,
  unwrap,
} from '../../../core/api';
import {
  DEFAULT_LIMITS,
  GalleryEvent,
  GalleryItem,
  GalleryLimits,
  PickedFile,
  UploadFormValues,
  validateFile,
} from '../model/gallery.types';

/** Paths are relative to the role prefix (the API client adds `{role_id}/`) */
const EVENTS = 'gallery/events';
const eventPath = (id: string) => `${EVENTS}/${id}`;
const itemsPath = (id: string) => `${EVENTS}/${id}/items`;
const itemPath = (id: string, itemId: string) => `${EVENTS}/${id}/items/${itemId}`;

/** Uploads take longer than the default timeout */
const UPLOAD_TIMEOUT = 120000;

interface ItemDto {
  id: string | number;
  title: string;
  file_name: string;
  type: 'photo' | 'video';
  size_bytes: number;
  url?: string | null;
  thumb_url?: string | null;
  actions?: string[];
}

interface EventDto {
  id: string | number;
  title: string;
  event_name?: string | null;
  date?: string | null;
  description?: string | null;
  counts?: { files: number; photos: number; videos: number };
  cover_url?: string | null;
  items?: ItemDto[];
  actions?: string[];
}

interface LimitsDto {
  max_files?: number;
  image_mb?: number;
  video_mb?: number;
  formats?: string | string[];
}

export interface GalleryQuery {
  search?: string;
  /** "photo" | "video" | "all" */
  type?: string;
  /** Event id or "all" */
  event?: string;
}

/** What a list / detail call returns next to the events */
export interface GalleryMeta {
  filters: FilterDef[];
  capabilities: Record<string, boolean>;
  limits: GalleryLimits | null;
}

export interface GalleryListResult extends GalleryMeta {
  events: GalleryEvent[];
}

export interface GalleryEventResult extends GalleryMeta {
  event: GalleryEvent;
}

export interface GalleryMutation {
  event: GalleryEvent;
  message: string;
}

const mapItem = (d: ItemDto): GalleryItem => ({
  id: String(d.id),
  title: d.title,
  fileName: d.file_name,
  type: d.type,
  sizeBytes: d.size_bytes ?? 0,
  uri: resolveMediaUrl(d.url),
  thumbUri: resolveMediaUrl(d.thumb_url),
  actions: d.actions,
});

const mapEvent = (d: EventDto): GalleryEvent => ({
  id: String(d.id),
  title: d.title,
  eventName: d.event_name ?? '',
  date: d.date ?? '',
  description: d.description ?? '',
  items: (d.items ?? []).map(mapItem),
  counts: d.counts,
  coverUrl: resolveMediaUrl(d.cover_url),
  actions: d.actions,
});

const mapLimits = (raw: unknown): GalleryLimits | null => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const l = raw as LimitsDto;
  const formats = Array.isArray(l.formats) ? l.formats.join(', ') : l.formats;
  return {
    maxFiles: l.max_files ?? DEFAULT_LIMITS.maxFiles,
    imageMb: l.image_mb ?? DEFAULT_LIMITS.imageMb,
    videoMb: l.video_mb ?? DEFAULT_LIMITS.videoMb,
    formats: formats || DEFAULT_LIMITS.formats,
  };
};

/** `capabilities` holds booleans plus the `limits` object: split them */
const splitCapabilities = (raw: unknown): { capabilities: Record<string, boolean>; limits: GalleryLimits | null } => {
  const caps: Record<string, boolean> = {};
  let limits: GalleryLimits | null = null;
  if (raw && typeof raw === 'object') {
    Object.entries(raw as Record<string, unknown>).forEach(([k, v]) => {
      if (k === 'limits') {
        limits = mapLimits(v);
      } else if (typeof v === 'boolean') {
        caps[k] = v;
      }
    });
  }
  return { capabilities: caps, limits };
};

const mapMeta = (data: { filters?: FilterDef[]; capabilities?: unknown }): GalleryMeta => ({
  filters: data.filters ?? [],
  ...splitCapabilities(data.capabilities),
});

/** React Native FormData part for a local file */
const filePart = (f: PickedFile) => {
  if (!f.uri) {
    throw new ApiError('client', `${f.fileName} has no file path on the phone, so it cannot be uploaded.`, 422);
  }
  return {
    uri: f.uri,
    name: f.fileName,
    type: f.mime ?? (f.type === 'video' ? 'video/mp4' : 'image/jpeg'),
  };
};

const multipart = { headers: { 'Content-Type': 'multipart/form-data' }, timeout: UPLOAD_TIMEOUT };

export const GalleryService = {
  /** signal first, so it works directly with useApi() */
  async list(signal?: AbortSignal, query: GalleryQuery = {}): Promise<GalleryListResult> {
    const res = await Api.get<ApiEnvelope<ListData<EventDto>>>(EVENTS, {
      signal,
      params: cleanParams({
        search: query.search?.trim(),
        type: query.type,
        event: query.event,
        per_page: 100,
      }),
    });
    const data = unwrap(res);
    return { events: (data.items ?? []).map(mapEvent), ...mapMeta(data) };
  },

  /** One event with all its items */
  async get(eventId: string, signal?: AbortSignal, type?: string): Promise<GalleryEventResult> {
    const res = await Api.get<ApiEnvelope<{ item: EventDto; filters?: FilterDef[]; capabilities?: unknown }>>(
      eventPath(eventId),
      { signal, params: cleanParams({ type }) },
    );
    const data = unwrap(res);
    return { event: mapEvent(data.item), ...mapMeta(data) };
  },

  /**
   * Upload files into an existing event (eventId) or into a new one (eventId = null).
   * Returns the whole event, with the new items added.
   */
  async addItems(
    eventId: string | null,
    form: UploadFormValues,
    files: PickedFile[],
    limits: GalleryLimits = DEFAULT_LIMITS,
  ): Promise<GalleryMutation> {
    // Fail fast on the same limits the server enforces
    const invalid = files.map(f => validateFile(f, limits)).find(Boolean);
    if (invalid) {
      throw new ApiError('client', invalid, 422);
    }
    const body = new FormData();
    if (!eventId) {
      body.append('title', form.title.trim());
      body.append('event_name', form.eventName.trim());
      body.append('date', form.date);
      body.append('description', form.description.trim());
    } else {
      body.append('title', form.title.trim());
    }
    files.forEach(f => body.append('files[]', filePart(f) as unknown as Blob));
    const res = await Api.post<ApiEnvelope<{ item: EventDto }>, FormData>(
      eventId ? itemsPath(eventId) : EVENTS,
      body,
      multipart,
    );
    return { event: mapEvent(unwrap(res).item), message: res.message };
  },

  /** Renames one file; returns the event (re-read when the server only sends the item) */
  async renameItem(eventId: string, itemId: string, title: string): Promise<GalleryMutation> {
    const res = await Api.put<ApiEnvelope<{ item: EventDto | ItemDto }>>(itemPath(eventId, itemId), {
      title: title.trim(),
    });
    const item = unwrap(res).item;
    if (item && 'items' in item && Array.isArray(item.items)) {
      return { event: mapEvent(item as EventDto), message: res.message };
    }
    return { event: (await GalleryService.get(eventId)).event, message: res.message };
  },

  /** Deletes one file; returns the event without it */
  async removeItem(eventId: string, itemId: string): Promise<GalleryMutation> {
    const res = await Api.delete<ApiEnvelope<{ item: EventDto }>>(itemPath(eventId, itemId));
    return { event: mapEvent(unwrap(res).item), message: res.message };
  },

  /** Returns the server message */
  async removeEvent(eventId: string): Promise<string> {
    const res = await Api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(eventPath(eventId));
    unwrap(res);
    return res.message;
  },
};
