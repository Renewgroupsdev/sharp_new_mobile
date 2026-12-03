import { ApiError } from '../../../core/api';
import {
  ALL_BATCHES,
  generatePassword,
  hasProfile,
  Institute,
  ManagedUser,
  UserFormValues,
  UserRole,
  UserStatus,
} from '../model/user.types';

/**
 * true  = sample data kept in memory (no user-management API yet)
 * false = real API: add the endpoints to core/api/config.ts and replace each mock branch
 */
const USE_MOCK = true;

export const INSTITUTES: Institute[] = [
  { id: 'fcm', name: 'Fatima College', code: 'FCM' },
  { id: 'tgc', name: 'Thiagarajar College', code: 'TGC' },
  { id: 'ldc', name: 'Lady Doak College', code: 'LDC' },
  { id: 'amc', name: 'American College', code: 'AMC' },
  { id: 'mku', name: 'Madurai Kamaraj University', code: 'MKU' },
  { id: 'vec', name: 'Velammal Engineering College', code: 'VEC' },
];

export const BATCHES = [ALL_BATCHES, 'SHARP Batch 05', 'SHARP Batch 06', 'SHARP Batch 07'];

const ROLE_PREFIX: Record<UserRole, string> = {
  super_admin: 'SA',
  admin: 'AD',
  ob: 'OB',
  mentor: 'MN',
  trainer: 'TR',
  student: 'ST',
  member: 'MB',
  institution: 'IN',
};

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600000).toISOString();

type Seed = [string, string, UserRole, string | null, string, UserStatus, number | null];

// name, username, role, institute, batch, status, last sign-in (hours ago)
const SEED: Seed[] = [
  ['Varun', 'varun.fc', 'institution', 'fcm', ALL_BATCHES, 'active', 3],
  ['Dinesh', 'dinesh', 'mentor', null, ALL_BATCHES, 'active', 46],
  ['Lakshmi Priya', 'lakshmi.p', 'super_admin', null, ALL_BATCHES, 'active', 0.05],
  ['Arun Kumar', 'arun.k', 'super_admin', null, ALL_BATCHES, 'active', 20],
  ['Meena R', 'meena.r', 'admin', null, ALL_BATCHES, 'active', 0.04],
  ['Suresh B', 'suresh.ob', 'ob', 'tgc', ALL_BATCHES, 'active', 30],
  ['Kavya S', 'kavya.ob', 'ob', 'ldc', ALL_BATCHES, 'invited', null],
  ['Ramesh T', 'ramesh.t', 'mentor', 'amc', 'SHARP Batch 06', 'active', 70],
  ['Divya M', 'divya.m', 'mentor', 'fcm', 'SHARP Batch 07', 'suspended', 300],
  ['Prakash V', 'prakash.v', 'trainer', 'mku', 'SHARP Batch 05', 'active', 12],
  ['Anitha J', 'anitha.j', 'trainer', 'vec', 'SHARP Batch 07', 'active', 8],
  ['Karthik', 'karthik.s', 'student', 'fcm', 'SHARP Batch 07', 'active', 2],
  ['Nisha', 'nisha.k', 'student', 'tgc', 'SHARP Batch 07', 'active', 26],
  ['Gokul', 'gokul.r', 'student', 'ldc', 'SHARP Batch 06', 'invited', null],
  ['Harini', 'harini.p', 'student', 'amc', 'SHARP Batch 06', 'active', 50],
  ['Vignesh', 'vignesh.m', 'student', 'mku', 'SHARP Batch 05', 'suspended', 600],
  ['Sathya', 'sathya.mb', 'member', null, ALL_BATCHES, 'active', 90],
  ['Mohan', 'mohan.mb', 'member', null, ALL_BATCHES, 'invited', null],
  ['Thiagarajar Admin', 'tgc.admin', 'institution', 'tgc', ALL_BATCHES, 'active', 15],
  ['Lady Doak Office', 'ldc.office', 'institution', 'ldc', ALL_BATCHES, 'active', 40],
];

const instituteCode = (id: string | null) => INSTITUTES.find(i => i.id === id)?.code;

let nextId = 1;
const makeCode = (role: UserRole, instituteId: string | null) => {
  const n = nextId;
  const code = instituteCode(instituteId);
  return code ? `${ROLE_PREFIX[role]}-${code}-${n}` : `${ROLE_PREFIX[role]}-${100 + n}`;
};

let users: ManagedUser[] = SEED.map(([name, username, role, inst, batch, status, h]) => {
  const user: ManagedUser = {
    id: String(nextId),
    code: makeCode(role, inst),
    name,
    username,
    email: `${username.replace(/\./g, '')}@sharp.app`,
    mobile: `98${String(40000000 + nextId * 731).padStart(8, '0')}`,
    role,
    instituteId: inst,
    batch,
    status,
    lastSignIn: h === null ? null : hoursAgo(h),
    specialists: [],
    shortDescription: '',
    biography: '',
  };
  nextId++;
  return user;
});

/** Specialist options for the profile (later: loaded from the API) */
export const SPECIALISTS = [
  { value: 'hair', label: 'Hair care' },
  { value: 'skin', label: 'Skin care' },
  { value: 'nutrition', label: 'Nutrition' },
  { value: 'communication', label: 'Communication' },
  { value: 'leadership', label: 'Leadership' },
  { value: 'business', label: 'Business & entrepreneurship' },
];

export const specialistLabel = (id: string) => SPECIALISTS.find(s => s.value === id)?.label ?? id;

/** Profile fields are kept only for roles that have a profile */
const profileFrom = (v: UserFormValues) =>
  hasProfile(v.role)
    ? {
        specialists: v.specialists,
        shortDescription: v.shortDescription.trim(),
        biography: v.biography.trim(),
      }
    : { specialists: [], shortDescription: '', biography: '' };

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

const notReady = () => {
  throw new ApiError('unknown', 'User management API is not configured yet.');
};

const findOrThrow = (id: string) => {
  const u = users.find(x => x.id === id);
  if (!u) {
    throw new ApiError('client', 'User not found.', 404);
  }
  return u;
};

export const UserService = {
  /** One user by id. Real API: Api.get(`${ENDPOINTS.USERS}/${id}`) */
  get(signal: AbortSignal | undefined, id: string): Promise<ManagedUser> {
    return USE_MOCK ? delay(() => ({ ...findOrThrow(id) }), signal, 350) : Promise.reject(notReady());
  },

  list(signal?: AbortSignal): Promise<ManagedUser[]> {
    return USE_MOCK ? delay(() => [...users], signal, 600) : Promise.reject(notReady());
  },

  create(values: UserFormValues): Promise<ManagedUser> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const role = values.role as UserRole;
      const instituteId = values.instituteId || null;
      const user: ManagedUser = {
        id: String(nextId),
        code: makeCode(role, instituteId),
        name: values.name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        mobile: values.mobile.trim(),
        role,
        instituteId,
        batch: values.batch || ALL_BATCHES,
        status: 'invited',
        lastSignIn: null,
        ...profileFrom(values),
      };
      nextId++;
      users = [user, ...users];
      return user;
    });
  },

  update(id: string, values: UserFormValues): Promise<ManagedUser> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const updated: ManagedUser = {
        ...findOrThrow(id),
        name: values.name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        mobile: values.mobile.trim(),
        role: values.role as UserRole,
        instituteId: values.instituteId || null,
        batch: values.batch || ALL_BATCHES,
        ...profileFrom(values),
      };
      users = users.map(u => (u.id === id ? updated : u));
      return updated;
    });
  },

  setStatus(id: string, status: UserStatus): Promise<ManagedUser> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const updated = { ...findOrThrow(id), status };
      users = users.map(u => (u.id === id ? updated : u));
      return updated;
    }, undefined, 300);
  },

  /** Returns the new temporary password to share with the user */
  resetPassword(id: string): Promise<string> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      findOrThrow(id);
      return generatePassword();
    }, undefined, 300);
  },

  remove(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      findOrThrow(id);
      users = users.filter(u => u.id !== id);
    }, undefined, 300);
  },
};

export const instituteName = (id: string | null) =>
  INSTITUTES.find(i => i.id === id)?.name ?? 'All institutes';
