import { ApiError } from '../../../core/api';
import {
  Institute,
  InstituteFormValues,
  InstituteStatus,
  makeInstituteCode,
} from '../model/institute.types';

/**
 * true  = sample data kept in memory (no institute API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           list    -> Api.get(ENDPOINTS.INSTITUTES)
 *           create  -> Api.post(ENDPOINTS.INSTITUTES, values)
 *           update  -> Api.put(`${ENDPOINTS.INSTITUTES}/${id}`, values)
 *           remove  -> Api.delete(`${ENDPOINTS.INSTITUTES}/${id}`)
 *         and map the server's fields to `Institute`. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

type Seed = [string, string, string, string, string, InstituteStatus, number];

// name, city, principal, phone, email, status, students
const SEED: Seed[] = [
  ['Fatima College', 'Madurai', 'Dr. Mary Josephine', '+91 452 2300001', 'principal@fatima.edu', 'active', 1],
  ['Thiagarajar College', 'Madurai', 'Dr. S. Karthikeyan', '+91 452 2300002', 'principal@tcollege.edu', 'active', 1],
  ['Lady Doak College', 'Madurai', 'Dr. Grace Priya', '+91 452 2300003', 'principal@ladydoak.edu', 'active', 1],
  ['American College', 'Madurai', 'Dr. Ken Jos', '+91 98430 00007', 'principal@americancollege.edu', 'active', 1],
  ['Madurai Kamaraj University', 'Madurai', 'Prof. R. Venkatesh', '+91 452 2300005', 'registrar@mku.edu', 'active', 1],
  ['Velammal Engineering College', 'Chennai', 'Dr. A. Lakshmi', '+91 44 2300006', 'principal@velammal.edu', 'inactive', 0],
];

let nextId = 1;
let institutes: Institute[] = [];
SEED.forEach(([name, city, principal, phone, email, status, students]) => {
  institutes.push({
    id: String(nextId++),
    code: makeInstituteCode(name, institutes.map(i => i.code)),
    name,
    city,
    principal,
    phone,
    email,
    status,
    students,
  });
});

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

const notReady = () => new ApiError('unknown', 'Institute API is not configured yet.');

const findOrThrow = (id: string) => {
  const found = institutes.find(i => i.id === id);
  if (!found) {
    throw new ApiError('client', 'Institute not found.', 404);
  }
  return found;
};

const fromForm = (v: InstituteFormValues) => ({
  name: v.name.trim(),
  city: v.city.trim(),
  principal: v.principal.trim(),
  phone: v.phone.trim(),
  email: v.email.trim(),
  status: (v.active ? 'active' : 'inactive') as InstituteStatus,
});

export const InstituteService = {
  /** signal first, so it works directly with useApi() */
  list(signal?: AbortSignal): Promise<Institute[]> {
    return USE_MOCK ? delay(() => [...institutes], signal, 600) : Promise.reject(notReady());
  },

  create(values: InstituteFormValues): Promise<Institute> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const created: Institute = {
        id: String(nextId++),
        code: makeInstituteCode(values.name, institutes.map(i => i.code)),
        students: 0,
        ...fromForm(values),
      };
      institutes = [created, ...institutes];
      return created;
    });
  },

  /** The code never changes after creation (student IDs are built from it) */
  update(id: string, values: InstituteFormValues): Promise<Institute> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const updated: Institute = { ...findOrThrow(id), ...fromForm(values) };
      institutes = institutes.map(i => (i.id === id ? updated : i));
      return updated;
    });
  },

  remove(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(
      () => {
        const target = findOrThrow(id);
        if (target.students > 0) {
          throw new ApiError(
            'client',
            `${target.name} has ${target.students} enrolled student${target.students > 1 ? 's' : ''}. Mark it inactive instead of deleting.`,
          );
        }
        institutes = institutes.filter(i => i.id !== id);
      },
      undefined,
      300,
    );
  },
};
