import { ApiError } from '../../../core/api';
import {
  Assignment,
  AssignmentSettings,
  AssignmentStudent,
  DEFAULT_SETTINGS,
} from '../model/assignment.types';

/**
 * true  = sample data kept in memory (no assignment API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           list     -> Api.get(ENDPOINTS.ASSIGNMENTS)
 *           remove   -> Api.delete(`${ENDPOINTS.ASSIGNMENTS}/${id}`)
 *           getSettings  -> Api.get(`${ENDPOINTS.ASSIGNMENTS}/${id}/settings`)
 *           saveSettings -> Api.put(`${ENDPOINTS.ASSIGNMENTS}/${id}/settings`, settings)
 *           download -> Api.get(`${ENDPOINTS.ASSIGNMENTS}/${id}/document`)  (file URL, then open / save it)
 *         and map the server's fields to `Assignment`. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const stu = (
  id: string,
  name: string,
  code: string,
  state: AssignmentStudent['state'],
  submittedOn: string | null = null,
  marks: number | null = null,
): AssignmentStudent => ({ id, name, code, state, submittedOn, marks });

const PRIYA = (state: AssignmentStudent['state'], on: string | null = null, marks: number | null = null) =>
  stu('s1', 'Priya R', 'SH2026/FCM/0412', state, on, marks);
const ARUN = (state: AssignmentStudent['state'], on: string | null = null, marks: number | null = null) =>
  stu('s2', 'Arun Kumar', 'SH2026/TCM/0405', state, on, marks);
const KEERTHANA = (state: AssignmentStudent['state'], on: string | null = null, marks: number | null = null) =>
  stu('s3', 'Keerthana V', 'SH2026/FCM/0422', state, on, marks);

/** Saved settings per assignment id; an assignment with none uses DEFAULT_SETTINGS */
const settingsById: Record<string, AssignmentSettings> = {};

let assignments: Assignment[] = [
  {
    id: '1',
    title: 'Assignment 1: Record your introduction',
    course: 'Professional Communication Skills',
    module: 'Introductions and first impressions',
    topic: '',
    dueDate: '2026-11-30',
    marks: 20,
    minPercent: 50,
    instructions:
      'Write a 100-word introduction about yourself and attach it as a document. Cover your name, studies, strengths and goal.',
    attachment: { name: 'CareFlow_SaaS_ERP_Product_Documentation.docx', sizeKb: 534 },
    status: 'published',
    students: [PRIYA('graded', '2026-11-28', 18), KEERTHANA('submitted', '2026-11-29'), ARUN('pending')],
  },
  {
    id: '5',
    title: 'Create 3 columns html template',
    course: 'HTML5, CSS3 and JavaScript Foundations',
    module: 'Semantic HTML and page structure',
    topic: 'Html tag structure',
    dueDate: '2026-12-07',
    marks: 20,
    minPercent: 50,
    instructions: 'Build a responsive three-column page using semantic tags and share a screenshot.',
    attachment: { name: 'three-columns.png', sizeKb: 10 },
    status: 'published',
    students: [ARUN('submitted', '2026-12-05')],
  },
  {
    id: '6',
    title: 'Leadership case study',
    course: 'Leadership Basics',
    module: 'Leading a small team',
    topic: 'Team goals worksheet',
    dueDate: '2026-12-15',
    marks: 25,
    minPercent: 40,
    instructions: 'Read the case and write one page on how you would set goals for the team.',
    attachment: null,
    status: 'draft',
    students: [],
  },
  {
    id: '7',
    title: 'Email writing practice',
    course: 'Professional Communication Skills',
    module: 'Professional writing',
    topic: '',
    dueDate: '2026-11-10',
    marks: 10,
    minPercent: 50,
    instructions: 'Write a short professional email asking for a meeting.',
    attachment: null,
    status: 'closed',
    students: [PRIYA('graded', '2026-11-09', 8), KEERTHANA('pending')],
  },
];

const delay = <T>(value: () => T, signal?: AbortSignal, ms = 400) =>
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

const notReady = () => new ApiError('unknown', 'Assignment API is not configured yet.');

const findOrThrow = (id: string) => {
  const found = assignments.find(a => a.id === id);
  if (!found) {
    throw new ApiError('client', 'Assignment not found.', 404);
  }
  return found;
};

export const AssignmentService = {
  /** signal first, so it works directly with useApi() */
  list(signal?: AbortSignal): Promise<Assignment[]> {
    return USE_MOCK ? delay(() => [...assignments], signal, 600) : Promise.reject(notReady());
  },

  /** Settings of one assignment. signal first, id second, for useApi(). */
  getSettings(signal: AbortSignal | undefined, id: string): Promise<AssignmentSettings> {
    return USE_MOCK
      ? delay(() => ({ ...(settingsById[id] ?? DEFAULT_SETTINGS) }), signal, 350)
      : Promise.reject(notReady());
  },

  saveSettings(id: string, settings: AssignmentSettings): Promise<AssignmentSettings> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      findOrThrow(id);
      settingsById[id] = { ...settings };
      return { ...settings };
    }, undefined, 500);
  },

  remove(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      findOrThrow(id);
      assignments = assignments.filter(a => a.id !== id);
    }, undefined, 300);
  },

  /** Mock: pretends to fetch the document. Real API: return its URL, then open / save it. */
  download(id: string): Promise<{ fileName: string }> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const a = findOrThrow(id);
      if (!a.attachment) {
        throw new ApiError('client', 'This assignment has no document.');
      }
      return { fileName: a.attachment.name };
    }, undefined, 600);
  },
};
