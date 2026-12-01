import { ApiError } from '../../../core/api';
import {
  GalleryEvent,
  GalleryItem,
  PickedFile,
  UploadFormValues,
  validateFile,
} from '../model/gallery.types';

/**
 * true  = sample data kept in memory (no gallery API yet)
 * false = real API. Replace each mock branch with an Api call, e.g.
 *           list        -> Api.get(ENDPOINTS.GALLERY)
 *           addItems    -> Api.post(ENDPOINTS.GALLERY, formData)   (multipart upload)
 *           renameItem  -> Api.patch(`${ENDPOINTS.GALLERY}/items/${id}`, { title })
 *           removeItem  -> Api.delete(`${ENDPOINTS.GALLERY}/items/${id}`)
 *           removeEvent -> Api.delete(`${ENDPOINTS.GALLERY}/${eventId}`)
 *         and map the server's fields to `GalleryEvent`. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

let nextId = 1;
const id = () => String(nextId++);

const item = (title: string, fileName: string, type: GalleryItem['type'], mb: number): GalleryItem => ({
  id: id(),
  title,
  fileName,
  type,
  sizeBytes: Math.round(mb * 1024 * 1024),
});

/** Builds "Title (1)", "Title (2)"... items from [fileName, type, MB] rows */
const itemsFor = (title: string, files: [string, GalleryItem['type'], number][]) =>
  files.map(([fileName, type, mb], i) => item(`${title} (${i + 1})`, fileName, type, mb));

// Sample events with 7, 2, 4, 3, 1 and 2 items, so every grid layout can be seen.
// All files respect the upload limits (images up to 2 MB, videos up to 5 MB).
let events: GalleryEvent[] = [
  {
    id: id(),
    title: 'Skills Fair',
    eventName: 'SHARP Skills Fair 2026',
    date: '2026-11-28',
    description: 'Students showcase projects to mentors, trainers and visiting colleges.',
    items: itemsFor('Skills Fair', [
      ['entrance.jpg', 'photo', 1.4],
      ['project_demo.mp4', 'video', 4.6],
      ['stalls.jpg', 'photo', 1.7],
      ['judges_panel.jpg', 'photo', 1.2],
      ['winners.jpg', 'photo', 1.9],
      ['highlights.mp4', 'video', 4.9],
      ['group_photo.jpg', 'photo', 1.5],
    ]),
  },
  {
    id: id(),
    title: 'Team Communication',
    eventName: 'Team Communication',
    date: '2026-11-07',
    description: 'Workshop on clear communication inside project teams.',
    items: [
      item('Team Communication (2)', 'ai_integration.jpg', 'photo', 1.8),
      item('Team Communication (1)', 'team-studio.jpg', 'photo', 1.6),
    ],
  },
  {
    id: id(),
    title: 'Annual Meet',
    eventName: 'SHARP Annual Meet',
    date: '2026-11-02',
    description: 'Yearly get-together of institutes, mentors and the SHARP team.',
    items: itemsFor('Annual Meet', [
      ['welcome.jpg', 'photo', 1.3],
      ['keynote.jpg', 'photo', 1.8],
      ['awards.mp4', 'video', 4.2],
      ['networking.jpg', 'photo', 1.1],
    ]),
  },
  {
    id: id(),
    title: 'Leadership Workshop',
    eventName: 'Leadership Workshop',
    date: '2026-10-18',
    description: 'Two-day leadership programme for mentors and trainers.',
    items: itemsFor('Leadership Workshop', [
      ['opening_session.jpg', 'photo', 1.9],
      ['group_activity.mp4', 'video', 3.9],
      ['certificates.jpg', 'photo', 1.4],
    ]),
  },
  {
    id: id(),
    title: 'Orientation Day',
    eventName: 'New Batch Orientation',
    date: '2026-09-20',
    description: 'Welcome session for SHARP Batch 07.',
    items: itemsFor('Orientation Day', [['batch_07_welcome.jpg', 'photo', 1.7]]),
  },
  {
    id: id(),
    title: 'Product Launch Day',
    eventName: 'Hair & Skin Care Launch',
    date: '2026-09-05',
    description: 'Launch of the new training kit with partner colleges.',
    items: [
      item('Product Launch Day (1)', 'stage.jpg', 'photo', 1.9),
      item('Product Launch Day (2)', 'highlights.mp4', 'video', 4.8),
    ],
  },
];

/** Fake network delay that still respects cancel */
const delay = <T>(value: () => T, signal?: AbortSignal, ms = 450) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        resolve(value());
      } catch (e) {
        reject(e);
      }
    }, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

const notReady = () => new ApiError('unknown', 'Gallery API is not configured yet.');

const findEvent = (eventId: string) => {
  const found = events.find(e => e.id === eventId);
  if (!found) {
    throw new ApiError('client', 'Event not found.', 404);
  }
  return found;
};

const replaceEvent = (updated: GalleryEvent) => {
  events = events.map(e => (e.id === updated.id ? updated : e));
  return updated;
};

export const GalleryService = {
  /** signal first, so it works directly with useApi() */
  list(signal?: AbortSignal): Promise<GalleryEvent[]> {
    return USE_MOCK ? delay(() => [...events], signal, 600) : Promise.reject(notReady());
  },

  /**
   * Upload files into an existing event (eventId) or into a new one (eventId = null).
   * Returns the whole event, with the new items added.
   */
  addItems(eventId: string | null, form: UploadFormValues, files: PickedFile[]): Promise<GalleryEvent> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        // The server enforces the same limits as the form (never trust the screen alone)
        const invalid = files.map(validateFile).find(Boolean);
        if (invalid) {
          throw new ApiError('client', invalid, 422);
        }
        const base = eventId
          ? findEvent(eventId)
          : {
              id: id(),
              title: form.title.trim(),
              eventName: form.eventName.trim() || form.title.trim(),
              date: form.date,
              description: form.description.trim(),
              items: [] as GalleryItem[],
            };
        const added: GalleryItem[] = files.map((f, i) => ({
          id: id(),
          title: `${base.title} (${base.items.length + i + 1})`,
          fileName: f.fileName,
          type: f.type,
          sizeBytes: f.sizeBytes,
          uri: f.uri,
        }));
        const event = { ...base, items: [...base.items, ...added] };
        if (eventId) {
          return replaceEvent(event);
        }
        events = [event, ...events];
        return event;
      },
      undefined,
      900,
    );
  },

  renameItem(eventId: string, itemId: string, title: string): Promise<GalleryEvent> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        const event = findEvent(eventId);
        return replaceEvent({
          ...event,
          items: event.items.map(i => (i.id === itemId ? { ...i, title: title.trim() } : i)),
        });
      },
      undefined,
      300,
    );
  },

  removeItem(eventId: string, itemId: string): Promise<GalleryEvent> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        const event = findEvent(eventId);
        return replaceEvent({ ...event, items: event.items.filter(i => i.id !== itemId) });
      },
      undefined,
      300,
    );
  },

  removeEvent(eventId: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        findEvent(eventId);
        events = events.filter(e => e.id !== eventId);
      },
      undefined,
      300,
    );
  },
};
