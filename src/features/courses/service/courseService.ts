import { Api, ApiEnvelope, cleanParams, ListData, unwrap } from '../../../core/api';
import {
  Chapter,
  Course,
  CourseCategory,
  CourseStatus,
  EnrolledStudent,
  LessonType,
} from '../model/course.types';

// Paths are relative: the API client adds `{role_id}/` in front.
const COURSES = 'courses';
const COURSE_CATEGORIES = 'course-categories';

// ---- server shapes (snake_case) -------------------------------------------------

interface RawLesson {
  id: string;
  title: string;
  type: LessonType;
  minutes: number;
}

interface RawChapter {
  id: string;
  title: string;
  lessons?: RawLesson[];
}

interface RawCourse {
  id: string;
  code: string;
  title: string;
  category?: string | null;
  mentors?: string[];
  batches?: string[];
  delivery?: string;
  level?: string;
  duration_hours?: number;
  scope?: string;
  status: string;
  students?: number;
  thumbnail?: string | null;
  deleted_on?: string | null;
  about?: string | null;
  learn?: string[];
  requirements?: string[];
  chapters?: RawChapter[];
  actions?: string[];
}

interface RawCategory {
  id: string;
  name: string;
  description?: string | null;
  courses?: number;
  active?: boolean;
  actions?: string[];
}

interface RawStudent {
  id: string;
  name: string;
  code?: string;
  college?: string;
  batch?: string;
  progress?: number;
}

// ---- mappers ------------------------------------------------------------------

const mapChapter = (c: RawChapter): Chapter => ({
  id: String(c.id),
  title: c.title,
  lessons: (c.lessons ?? []).map(l => ({
    id: String(l.id),
    title: l.title,
    type: l.type,
    minutes: l.minutes,
  })),
});

const mapCourse = (r: RawCourse, actions?: string[]): Course => ({
  id: String(r.id),
  code: r.code,
  title: r.title,
  category: r.category ?? '',
  mentors: r.mentors ?? [],
  batches: r.batches ?? [],
  delivery: r.delivery ?? '',
  level: r.level ?? '',
  durationHours: r.duration_hours ?? 0,
  scope: r.scope === 'Private' ? 'Private' : 'Public',
  status: r.status as CourseStatus,
  students: r.students ?? 0,
  thumbnail: r.thumbnail ?? undefined,
  deletedOn: r.deleted_on ?? null,
  about: r.about ?? '',
  learn: r.learn ?? [],
  requirements: r.requirements ?? [],
  chapters: (r.chapters ?? []).map(mapChapter),
  actions: actions ?? r.actions ?? [],
});

const mapCategory = (r: RawCategory): CourseCategory => ({
  id: String(r.id),
  name: r.name,
  description: r.description ?? '',
  courses: r.courses ?? 0,
  active: r.active ?? true,
  actions: r.actions ?? [],
});

const mapStudent = (r: RawStudent): EnrolledStudent => ({
  id: String(r.id),
  name: r.name,
  code: r.code ?? '',
  college: r.college ?? '',
  batch: r.batch ?? '',
  progress: r.progress ?? 0,
});

// ---- public types ---------------------------------------------------------------

export interface CourseQuery {
  search?: string;
  status?: string;
  category?: string;
  /** true = the Deleted tab */
  deleted?: boolean;
}

/** List body from the server: items plus stats, filters, tabs and capabilities */
export type CourseList = ListData<Course> & { total: number };
export type CategoryList = ListData<CourseCategory> & { total: number };

export interface MutationResult {
  message: string;
}

export const CourseService = {
  /** Courses (or the Deleted tab). signal first, for useApi(). */
  async list(signal: AbortSignal, query: CourseQuery = {}): Promise<CourseList> {
    const res = await Api.get<ApiEnvelope<ListData<RawCourse>>>(COURSES, {
      params: cleanParams({
        search: query.search,
        status: query.status,
        category: query.category,
        deleted: query.deleted ? 1 : 0,
        per_page: 100,
      }),
      signal,
    });
    const data = unwrap(res);
    const items = (data.items ?? []).map(r => mapCourse(r));
    return { ...data, items, total: res.meta?.pagination?.total ?? items.length };
  },

  async listCategories(signal: AbortSignal, query: CourseQuery = {}): Promise<CategoryList> {
    const res = await Api.get<ApiEnvelope<ListData<RawCategory>>>(COURSE_CATEGORIES, {
      params: cleanParams({ search: query.search, per_page: 100 }),
      signal,
    });
    const data = unwrap(res);
    const items = (data.items ?? []).map(mapCategory);
    return { ...data, items, total: res.meta?.pagination?.total ?? items.length };
  },

  /** One course with about / learn / requirements / chapters */
  async detail(signal: AbortSignal, id: string): Promise<Course> {
    const res = await Api.get<ApiEnvelope<{ item: RawCourse; actions?: string[] }>>(`${COURSES}/${id}`, {
      signal,
    });
    const data = unwrap(res);
    return mapCourse(data.item, data.actions);
  },

  /** Students enrolled in one course */
  async students(signal: AbortSignal, id: string, search?: string): Promise<EnrolledStudent[]> {
    const res = await Api.get<ApiEnvelope<{ items: RawStudent[] }>>(`${COURSES}/${id}/students`, {
      params: cleanParams({ search, per_page: 100 }),
      signal,
    });
    return (unwrap(res).items ?? []).map(mapStudent);
  },

  /** Approve = publish a draft course */
  async approve(id: string): Promise<MutationResult> {
    const res = await Api.post<ApiEnvelope<{ item: RawCourse }>>(`${COURSES}/${id}/approve`);
    unwrap(res);
    return { message: res.message };
  },

  /** Delete moves the course to the Deleted tab */
  async remove(id: string): Promise<MutationResult> {
    const res = await Api.delete<ApiEnvelope<{ item: RawCourse }>>(`${COURSES}/${id}`);
    unwrap(res);
    return { message: res.message };
  },

  /** Bring a deleted course back */
  async restore(id: string): Promise<MutationResult> {
    const res = await Api.post<ApiEnvelope<{ item: RawCourse }>>(`${COURSES}/${id}/restore`);
    unwrap(res);
    return { message: res.message };
  },
};
