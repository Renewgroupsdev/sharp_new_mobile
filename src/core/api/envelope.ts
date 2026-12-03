import { ApiError } from './apiError';
import type { SelectOption } from '../../shared/components/SelectSheet';

/**
 * The one response shape every endpoint returns (see docs/api/00-conventions.md).
 *   success  true / false
 *   code     machine code: "OK", "CREATED", "VALIDATION_FAILED", "FORBIDDEN", ...
 *   message  text safe to show to the user
 *   data     the payload (null on failure)
 *   meta     pagination, applied filters, sort, request id
 *   errors   field errors on a 422: { field: ["message"] }
 */
export interface ApiEnvelope<T = unknown> {
  success: boolean;
  code: string;
  message: string;
  data: T;
  meta?: ApiMeta | null;
  errors?: Record<string, string[]> | null;
}

export interface Pagination {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  has_more: boolean;
}

export interface ApiMeta {
  pagination?: Pagination;
  /** Filters the server applied, e.g. { status: "published" } */
  applied_filters?: Record<string, string | string[] | null>;
  sort?: { by: string; order: 'asc' | 'desc' };
  request_id?: string;
  server_time?: string;
}

export interface FilterOption {
  value: string;
  label: string;
  /** How many items match, shown as a small hint */
  count?: number;
}

/** One filter control, built by the server for the logged-in role */
export interface FilterDef {
  /** Query-string name sent back to the list endpoint */
  key: string;
  label: string;
  type: 'select' | 'multiselect' | 'date_range';
  /** Icon name from the app icon registry (optional) */
  icon?: string;
  /** Value currently applied */
  value: string | string[] | null;
  /** "All" is always the first option, with value "all" */
  options: FilterOption[];
}

export type Tone = 'blue' | 'green' | 'amber' | 'red' | 'purple';

/** One overview tile */
export interface StatDef {
  key: string;
  label: string;
  value: number | string;
  icon: string;
  tone?: Tone;
  /** Solid blue tile (the main number) */
  filled?: boolean;
}

export interface TabDef {
  key: string;
  label: string;
  count?: number | null;
  icon?: string;
}

/**
 * Body of every list screen. `items` carry their own `actions` (what THIS user may do on THAT row);
 * `capabilities` say what the user may do on the screen as a whole (create, export...).
 */
export interface ListData<T> {
  items: T[];
  stats?: StatDef[];
  filters?: FilterDef[];
  tabs?: TabDef[];
  capabilities?: Record<string, boolean>;
}

/** Row-level permission list: "view", "delete", "approve"... */
export type ItemActions = string[];

/** Returns data, or throws ApiError when the server said success:false */
export const unwrap = <T>(res: ApiEnvelope<T> | null | undefined): T => {
  if (!res) {
    throw new ApiError('unknown', 'Empty response from the server.');
  }
  if (res.success === false) {
    throw new ApiError('client', res.message || 'Request failed.', undefined, res);
  }
  return res.data;
};

/** Like unwrap, but also returns the message (for success toasts) and meta */
export const unwrapFull = <T>(res: ApiEnvelope<T> | null | undefined) => ({
  data: unwrap(res),
  message: res?.message ?? '',
  meta: res?.meta ?? null,
});

/** Field errors of a failed request (HTTP 422), or {} */
export const fieldErrors = (error: unknown): Record<string, string> => {
  const body = (error as ApiError | undefined)?.data as ApiEnvelope | undefined;
  const raw = body?.errors ?? {};
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v?.[0] ?? '']));
};

const toOption = (o: FilterOption): SelectOption => ({
  value: o.value,
  label: o.label,
  hint: o.count === undefined ? undefined : String(o.count),
});

/** Options of one server filter, ready for SelectSheet ([] when the server did not send it) */
export const filterOptions = (filters: FilterDef[] | undefined, key: string): SelectOption[] =>
  filters?.find(f => f.key === key)?.options.map(toOption) ?? [];

/** Label of the chosen option of one filter */
export const filterLabel = (filters: FilterDef[] | undefined, key: string, value: string): string => {
  const f = filters?.find(x => x.key === key);
  return f?.options.find(o => o.value === value)?.label ?? f?.options[0]?.label ?? f?.label ?? '';
};

/** Drops empty / "all" values so they are not sent in the query string */
export const cleanParams = (params: Record<string, string | number | boolean | null | undefined>) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all'),
  );
