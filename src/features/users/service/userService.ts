import {
  Api,
  ApiEnvelope,
  cleanParams,
  FilterDef,
  ListData,
  StatDef,
  TabDef,
  unwrap,
  unwrapFull,
} from '../../../core/api';
import {
  FormSchema,
  FORM_KEYS,
  Institute,
  ManagedUser,
  UserFormValues,
} from '../model/user.types';

// Paths WITHOUT the role prefix: the API client adds `{role_id}/`.
const USERS = 'users';
const USERS_FORM = `${USERS}/form`;
const userPath = (id: string) => `${USERS}/${id}`;
const userStatusPath = (id: string) => `${USERS}/${id}/status`;
const userResetPath = (id: string) => `${USERS}/${id}/reset-password`;

/** Until pagination is built the app asks for everything (docs: per_page=100) */
const PER_PAGE = 100;

interface RawUser {
  id: string | number;
  code?: string | null;
  name?: string | null;
  username?: string | null;
  email?: string | null;
  mobile?: string | null;
  role?: string | null;
  role_label?: string | null;
  institute_id?: string | number | null;
  institute?: string | null;
  batch?: string | null;
  status?: string | null;
  status_label?: string | null;
  last_sign_in?: string | null;
  specialists?: string[] | null;
  short_description?: string | null;
  biography?: string | null;
  has_profile?: boolean | null;
  actions?: string[] | null;
}

const toUser = (r: RawUser, actions?: string[]): ManagedUser => ({
  id: String(r.id),
  code: r.code ?? '',
  name: r.name ?? '',
  username: r.username ?? '',
  email: r.email ?? '',
  mobile: r.mobile ?? '',
  role: r.role ?? '',
  roleLabel: r.role_label ?? r.role ?? '',
  instituteId: r.institute_id == null || r.institute_id === '' ? null : String(r.institute_id),
  institute: r.institute ?? '',
  batch: r.batch ?? '',
  status: r.status ?? '',
  statusLabel: r.status_label ?? r.status ?? '',
  lastSignIn: r.last_sign_in ?? null,
  specialists: r.specialists ?? [],
  shortDescription: r.short_description ?? '',
  biography: r.biography ?? '',
  hasProfile: r.has_profile ?? false,
  actions: r.actions ?? actions ?? [],
});

/** Search + filters of the list. Keys of `filters` are the server filter keys (role, status, institute, batch...). */
export interface UserQuery {
  search?: string;
  filters?: Record<string, string>;
}

export interface UserListResult {
  users: ManagedUser[];
  stats: StatDef[];
  filters: FilterDef[];
  tabs: TabDef[];
  capabilities: Record<string, boolean>;
  total: number;
}

/** Result of a write: the row plus the server message for the success alert */
export interface UserWrite {
  user: ManagedUser;
  message: string;
}

export interface UserDetail {
  user: ManagedUser;
  /** Student tabs (learning, attendance, certificates). Empty for non-students. */
  tabs: TabDef[];
  /** Text of the profile QR code, built by the server */
  qrText: string | null;
}

interface RawDetail {
  item: RawUser;
  actions?: string[];
  tabs?: TabDef[] | null;
  qr?: { text?: string | null } | null;
}

/** Body of create / update: snake_case, profile fields only when the form shows them */
const toBody = (v: UserFormValues, schema: FormSchema | null, mode: 'add' | 'edit') => {
  const allowed = schema ? new Set(schema.fields.map(f => f.key)) : null;
  const body: Record<string, unknown> = {};
  (Object.keys(FORM_KEYS) as string[]).forEach(key => {
    if (allowed && !allowed.has(key)) {
      return;
    }
    const value = v[FORM_KEYS[key]];
    if (key === 'password' && (mode === 'edit' || !value)) {
      return;
    }
    body[key] = typeof value === 'string' ? value.trim() : value;
  });
  return body;
};

export const UserService = {
  /** List screen: rows, stats tiles, filters (with options), role tabs, capabilities. Search / filters go in the query. */
  async query(signal: AbortSignal | undefined, q: UserQuery = {}): Promise<UserListResult> {
    const res = await Api.get<ApiEnvelope<ListData<RawUser>>>(USERS, {
      signal,
      params: cleanParams({ page: 1, per_page: PER_PAGE, search: q.search?.trim(), ...q.filters }),
    });
    const { data, meta } = unwrapFull(res);
    return {
      users: (data.items ?? []).map(r => toUser(r)),
      stats: data.stats ?? [],
      filters: data.filters ?? [],
      tabs: data.tabs ?? [],
      capabilities: data.capabilities ?? {},
      total: meta?.pagination?.total ?? data.items?.length ?? 0,
    };
  },

  /** All users, no filters (people directory for other screens) */
  async list(signal?: AbortSignal): Promise<ManagedUser[]> {
    return (await UserService.query(signal)).users;
  },

  /** One user + student tabs + QR text */
  async detail(signal: AbortSignal | undefined, id: string): Promise<UserDetail> {
    const data = unwrap(await Api.get<ApiEnvelope<RawDetail>>(userPath(id), { signal }));
    return {
      user: toUser(data.item, data.actions),
      tabs: data.tabs ?? [],
      qrText: data.qr?.text ?? null,
    };
  },

  async get(signal: AbortSignal | undefined, id: string): Promise<ManagedUser> {
    return (await UserService.detail(signal, id)).user;
  },

  /** Form schema: fields + dynamic options (roles, institutes, batches...), and `values` when editing */
  async form(signal: AbortSignal | undefined, id?: string): Promise<FormSchema> {
    const data = unwrap(
      await Api.get<ApiEnvelope<FormSchema>>(USERS_FORM, { signal, params: cleanParams({ id }) }),
    );
    return { fields: data.fields ?? [], values: data.values ?? null };
  },

  async create(values: UserFormValues, schema: FormSchema | null): Promise<UserWrite> {
    const { data, message } = unwrapFull(
      await Api.post<ApiEnvelope<{ item: RawUser }>>(USERS, toBody(values, schema, 'add')),
    );
    return { user: toUser(data.item), message };
  },

  async update(id: string, values: UserFormValues, schema: FormSchema | null): Promise<UserWrite> {
    const { data, message } = unwrapFull(
      await Api.put<ApiEnvelope<{ item: RawUser }>>(userPath(id), toBody(values, schema, 'edit')),
    );
    return { user: toUser(data.item), message };
  },

  async setStatus(id: string, status: string): Promise<UserWrite> {
    const { data, message } = unwrapFull(
      await Api.post<ApiEnvelope<{ item: RawUser }>>(userStatusPath(id), { status }),
    );
    return { user: toUser(data.item), message };
  },

  /** Returns the temporary password and where it was sent */
  async resetPassword(id: string): Promise<{ password: string; sentTo: string; message: string }> {
    const { data, message } = unwrapFull(
      await Api.post<ApiEnvelope<{ temporary_password?: string; sent_to?: string }>>(userResetPath(id)),
    );
    return { password: data.temporary_password ?? '', sentTo: data.sent_to ?? '', message };
  },

  async remove(id: string): Promise<string> {
    const { message } = unwrapFull(await Api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(userPath(id)));
    return message;
  },
};

/**
 * Old mock list of institutes. Gone: the institute name now comes on every user (`institute`).
 * Kept empty so screens that still import it compile.
 * @deprecated use ManagedUser.institute
 */
export const INSTITUTES: Institute[] = [];
