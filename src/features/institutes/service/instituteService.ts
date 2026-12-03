import {
  Api,
  ApiEnvelope,
  cleanParams,
  FilterDef,
  ListData,
  StatDef,
  unwrap,
  unwrapFull,
} from '../../../core/api';
import { FormSchema, Institute, InstituteFormValues } from '../model/institute.types';

// Paths WITHOUT the role prefix: the API client adds `{role_id}/`.
const INSTITUTES = 'institutes';
const INSTITUTES_FORM = `${INSTITUTES}/form`;
const institutePath = (id: string) => `${INSTITUTES}/${id}`;

/** Until pagination is built the app asks for everything (docs: per_page=100) */
const PER_PAGE = 100;

interface RawInstitute {
  id: string | number;
  code?: string | null;
  name?: string | null;
  city?: string | null;
  principal?: string | null;
  phone?: string | null;
  email?: string | null;
  status?: string | null;
  status_label?: string | null;
  students?: number | null;
  actions?: string[] | null;
}

const toInstitute = (r: RawInstitute): Institute => ({
  id: String(r.id),
  code: r.code ?? '',
  name: r.name ?? '',
  city: r.city ?? '',
  principal: r.principal ?? '',
  phone: r.phone ?? '',
  email: r.email ?? '',
  status: r.status ?? '',
  statusLabel: r.status_label ?? r.status ?? '',
  students: r.students ?? 0,
  actions: r.actions ?? [],
});

export interface InstituteQuery {
  search?: string;
  /** Server filter keys: status, city */
  filters?: Record<string, string>;
}

export interface InstituteListResult {
  institutes: Institute[];
  stats: StatDef[];
  filters: FilterDef[];
  capabilities: Record<string, boolean>;
  total: number;
}

export interface InstituteWrite {
  institute: Institute;
  message: string;
}

const toBody = (v: InstituteFormValues, schema: FormSchema | null) => {
  const allowed = schema ? new Set(schema.fields.map(f => f.key)) : null;
  const all: Record<string, unknown> = {
    name: v.name.trim(),
    city: v.city.trim(),
    principal: v.principal.trim(),
    phone: v.phone.trim(),
    email: v.email.trim(),
    active: v.active,
  };
  return Object.fromEntries(Object.entries(all).filter(([k]) => !allowed || allowed.has(k)));
};

export const InstituteService = {
  /** List screen: rows, stats tiles, filters (with options), capabilities. Search / filters go in the query. */
  async query(signal: AbortSignal | undefined, q: InstituteQuery = {}): Promise<InstituteListResult> {
    const res = await Api.get<ApiEnvelope<ListData<RawInstitute>>>(INSTITUTES, {
      signal,
      params: cleanParams({ page: 1, per_page: PER_PAGE, search: q.search?.trim(), ...q.filters }),
    });
    const { data, meta } = unwrapFull(res);
    return {
      institutes: (data.items ?? []).map(toInstitute),
      stats: data.stats ?? [],
      filters: data.filters ?? [],
      capabilities: data.capabilities ?? {},
      total: meta?.pagination?.total ?? data.items?.length ?? 0,
    };
  },

  /** All institutes, no filters */
  async list(signal?: AbortSignal): Promise<Institute[]> {
    return (await InstituteService.query(signal)).institutes;
  },

  /** Form schema: fields (name, city, principal, phone, email, active) and `values` when editing */
  async form(signal: AbortSignal | undefined, id?: string): Promise<FormSchema> {
    const data = unwrap(
      await Api.get<ApiEnvelope<FormSchema>>(INSTITUTES_FORM, { signal, params: cleanParams({ id }) }),
    );
    return { fields: data.fields ?? [], values: data.values ?? null };
  },

  async create(values: InstituteFormValues, schema: FormSchema | null): Promise<InstituteWrite> {
    const { data, message } = unwrapFull(
      await Api.post<ApiEnvelope<{ item: RawInstitute }>>(INSTITUTES, toBody(values, schema)),
    );
    return { institute: toInstitute(data.item), message };
  },

  /** The code never changes after creation (student IDs are built from it) */
  async update(id: string, values: InstituteFormValues, schema: FormSchema | null): Promise<InstituteWrite> {
    const { data, message } = unwrapFull(
      await Api.put<ApiEnvelope<{ item: RawInstitute }>>(institutePath(id), toBody(values, schema)),
    );
    return { institute: toInstitute(data.item), message };
  },

  /** 409 when students are still enrolled: the server message explains */
  async remove(id: string): Promise<string> {
    const { message } = unwrapFull(
      await Api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(institutePath(id)),
    );
    return message;
  },
};
