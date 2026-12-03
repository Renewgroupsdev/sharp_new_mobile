import {
  Api,
  ApiEnvelope,
  cleanParams,
  ListData,
  unwrap,
  unwrapFull,
} from '../../../core/api';
import { ListParams, ListResult } from '../../assignments/model/common.types';
import {
  Batch,
  BatchFormValues,
  FormSchema,
  NamedRef,
} from '../model/batch.types';

// Paths WITHOUT the role prefix: the API client adds `{role_id}/`.
const BATCHES = 'batches';
const BATCHES_FORM = `${BATCHES}/form`;
const batchPath = (id: string) => `${BATCHES}/${id}`;

/** Until pagination is built the app asks for everything (docs: per_page=100) */
const PER_PAGE = 100;

interface RawRef {
  id: string | number;
  name?: string | null;
}

interface RawBatch {
  id: string | number;
  name?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  seats?: number | null;
  mentors?: number | null;
  status?: string | null;
  status_label?: string | null;
  institute_ids?: (string | number)[] | null;
  institutes?: RawRef[] | null;
  course_ids?: (string | number)[] | null;
  courses?: RawRef[] | null;
  students?: number | null;
  actions?: string[] | null;
}

const toRefs = (r?: RawRef[] | null): NamedRef[] =>
  (r ?? []).map(x => ({ id: String(x.id), name: x.name ?? '' }));

const toBatch = (r: RawBatch): Batch => {
  const institutes = toRefs(r.institutes);
  const courses = toRefs(r.courses);
  return {
    id: String(r.id),
    name: r.name ?? '',
    startDate: r.start_date ?? '',
    endDate: r.end_date ?? '',
    seats: r.seats ?? 0,
    mentors: r.mentors ?? 0,
    status: r.status ?? '',
    statusLabel: r.status_label ?? r.status ?? '',
    instituteIds: r.institute_ids
      ? r.institute_ids.map(String)
      : institutes.map(i => i.id),
    institutes,
    courseIds: r.course_ids ? r.course_ids.map(String) : courses.map(c => c.id),
    courses,
    students: r.students ?? 0,
    actions: r.actions ?? [],
  };
};

export interface BatchWrite {
  batch: Batch;
  message: string;
}

const toBody = (v: BatchFormValues, schema: FormSchema | null) => {
  const allowed = schema ? new Set(schema.fields.map(f => f.key)) : null;
  const all: Record<string, unknown> = {
    name: v.name.trim(),
    start_date: v.startDate,
    end_date: v.endDate,
    seats: Number(v.seats),
    mentors: v.mentors.trim() === '' ? 0 : Number(v.mentors),
    status: v.status,
    institute_ids: v.instituteIds,
    course_ids: v.courseIds,
  };
  return Object.fromEntries(
    Object.entries(all).filter(([k]) => !allowed || allowed.has(k)),
  );
};

export const BatchService = {
  /**
   * List screen: rows, stats tiles, filters (status, institute, course) and capabilities.
   * `params` = search + filter values, already cleaned.
   */
  async query(
    signal: AbortSignal | undefined,
    params: ListParams = {},
  ): Promise<ListResult<Batch>> {
    const res = await Api.get<ApiEnvelope<ListData<RawBatch>>>(BATCHES, {
      signal,
      params: cleanParams({ page: 1, per_page: PER_PAGE, ...params }),
    });
    const { data, meta } = unwrapFull(res);
    const items = (data.items ?? []).map(toBatch);
    return {
      items,
      stats: data.stats ?? [],
      filters: data.filters ?? [],
      capabilities: data.capabilities ?? {},
      total: meta?.pagination?.total ?? items.length,
    };
  },

  /** All batches, no filters (signal first, so it works directly with useApi()) */
  async list(signal?: AbortSignal): Promise<Batch[]> {
    return (await BatchService.query(signal)).items;
  },

  /** Form schema: fields (with the institute / course / status options) and `values` when editing */
  async form(
    signal: AbortSignal | undefined,
    id?: string,
  ): Promise<FormSchema> {
    const data = unwrap(
      await Api.get<ApiEnvelope<FormSchema>>(BATCHES_FORM, {
        signal,
        params: cleanParams({ id }),
      }),
    );
    return { fields: data.fields ?? [], values: data.values ?? null };
  },

  async create(
    values: BatchFormValues,
    schema: FormSchema | null,
  ): Promise<BatchWrite> {
    const { data, message } = unwrapFull(
      await Api.post<ApiEnvelope<{ item: RawBatch }>>(
        BATCHES,
        toBody(values, schema),
      ),
    );
    return { batch: toBatch(data.item), message };
  },

  async update(
    id: string,
    values: BatchFormValues,
    schema: FormSchema | null,
  ): Promise<BatchWrite> {
    const { data, message } = unwrapFull(
      await Api.put<ApiEnvelope<{ item: RawBatch }>>(
        batchPath(id),
        toBody(values, schema),
      ),
    );
    return { batch: toBatch(data.item), message };
  },

  /** 409 when students are enrolled: the server message explains */
  async remove(id: string): Promise<string> {
    const { message } = unwrapFull(
      await Api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(
        batchPath(id),
      ),
    );
    return message;
  },
};
