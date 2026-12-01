import { ApiError } from '../../../core/api';
import { Batch, BatchFormValues, Course } from '../model/batch.types';

/**
 * true  = sample data kept in memory (no batch API yet)
 * false = real API. Replace each mock branch with an Api call, e.g.
 *           list / courses -> Api.get(ENDPOINTS.BATCHES) / Api.get(ENDPOINTS.COURSES)
 *           create         -> Api.post(ENDPOINTS.BATCHES, values)
 *           update         -> Api.put(`${ENDPOINTS.BATCHES}/${id}`, values)
 *           remove         -> Api.delete(`${ENDPOINTS.BATCHES}/${id}`)
 *         and map the server's fields to `Batch`. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const COURSES: Course[] = [
  { id: 'c1', name: 'Professional Communication Skills' },
  { id: 'c2', name: 'Digital Marketing Basics' },
  { id: 'c3', name: 'Hair & Skin Care Fundamentals' },
];

let nextId = 1;
const make = (b: Omit<Batch, 'id'>): Batch => ({ id: String(nextId++), ...b });

// Institute ids '1'..'6' are the institutes in features/institutes/service/instituteService.ts
let batches: Batch[] = [
  make({
    name: 'SHARP Batch 05',
    startDate: '2026-06-02',
    endDate: '2026-09-30',
    seats: 40,
    mentors: 2,
    status: 'closed',
    instituteIds: [],
    courseIds: ['c1', 'c2'],
    students: 32,
  }),
  make({
    name: 'SHARP Batch 06',
    startDate: '2026-10-01',
    endDate: '2027-01-31',
    seats: 50,
    mentors: 3,
    status: 'in_progress',
    instituteIds: ['1', '2', '4'],
    courseIds: ['c1', 'c3'],
    students: 41,
  }),
  make({
    name: 'SHARP Batch 07',
    startDate: '2026-12-15',
    endDate: '2027-03-15',
    seats: 60,
    mentors: 1,
    status: 'upcoming',
    instituteIds: [],
    courseIds: ['c1', 'c3'],
    students: 5,
  }),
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

const notReady = () => new ApiError('unknown', 'Batch API is not configured yet.');

const findOrThrow = (id: string) => {
  const found = batches.find(b => b.id === id);
  if (!found) {
    throw new ApiError('client', 'Batch not found.', 404);
  }
  return found;
};

const fromForm = (v: BatchFormValues) => ({
  name: v.name.trim(),
  startDate: v.startDate,
  endDate: v.endDate,
  seats: Number(v.seats),
  mentors: v.mentors.trim() === '' ? 0 : Number(v.mentors),
  status: v.status,
  instituteIds: v.instituteIds,
  courseIds: v.courseIds,
});

export const BatchService = {
  /** signal first, so it works directly with useApi() */
  list(signal?: AbortSignal): Promise<Batch[]> {
    return USE_MOCK ? delay(() => [...batches], signal, 600) : Promise.reject(notReady());
  },

  courses(signal?: AbortSignal): Promise<Course[]> {
    return USE_MOCK ? delay(() => [...COURSES], signal, 300) : Promise.reject(notReady());
  },

  create(values: BatchFormValues): Promise<Batch> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const created = make({ ...fromForm(values), students: 0 });
      batches = [created, ...batches];
      return created;
    });
  },

  update(id: string, values: BatchFormValues): Promise<Batch> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const updated: Batch = { ...findOrThrow(id), ...fromForm(values) };
      batches = batches.map(b => (b.id === id ? updated : b));
      return updated;
    });
  },

  remove(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        findOrThrow(id);
        batches = batches.filter(b => b.id !== id);
      },
      undefined,
      300,
    );
  },
};
