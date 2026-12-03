import { ApiError } from '../../../core/api';
import { todayISO } from '../../../core/utils/dateUtils';
import { Course, CourseCategory, EnrolledStudent } from '../model/course.types';

/**
 * true  = sample data kept in memory (no course API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           list           -> Api.get(ENDPOINTS.COURSES)            (include deleted courses with deletedOn)
 *           listCategories -> Api.get(ENDPOINTS.COURSE_CATEGORIES)
 *           approve        -> Api.post(`${ENDPOINTS.COURSES}/${id}/approve`)
 *           remove         -> Api.delete(`${ENDPOINTS.COURSES}/${id}`)
 *         and map the server's fields to the types. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const stu = (
  id: string,
  name: string,
  code: string,
  college: string,
  batch: string,
  progress: number,
): EnrolledStudent => ({ id, name, code, college, batch, progress });

const PRIYA = stu('s1', 'Priya R', 'SH2026/FCM/0412', 'Fatima College, Madurai', 'SHARP Batch 01', 50);
const ARUN = stu('s2', 'Arun Kumar', 'SH2026/TCM/0405', 'Thiagarajar College', 'SHARP Batch 02', 80);
const KEERTHANA = stu('s3', 'Keerthana V', 'SH2026/FCM/0422', 'Fatima College, Madurai', 'SHARP Batch 01', 100);
const RAFI = stu('s4', 'Mohammed Rafi', 'SH2026/AMC/0431', 'American College', 'SHARP Batch 02', 35);
const DIVYA = stu('s5', 'Divya Bharathi', 'SH2026/LDC/0418', 'Lady Doak College', 'SHARP Batch 01', 65);

let courses: Course[] = [
  {
    id: '6',
    code: 'CRS-006',
    title: 'HTML5, CSS3 and JavaScript Foundations',
    category: 'Soft Skills',
    mentors: ['SG'],
    batches: ['SHARP Batch 02'],
    delivery: 'On Campus',
    level: 'Beginner',
    durationHours: 30,
    scope: 'Public',
    status: 'published',
    students: 1,
    enrolled: [ARUN],
    about: 'HTML/CSS/JavaScript',
    learn: ['Create own static login page with validation'],
    requirements: ['Basic knowledge of html tags, css, javascript'],
    chapters: [
      {
        id: 'ch1',
        title: 'Semantic HTML and page structure',
        lessons: [{ id: 'l1', title: 'Html tag structure', type: 'video', minutes: 45 }],
      },
      {
        id: 'ch2',
        title: 'CSS box model and responsive layout',
        lessons: [
          { id: 'l2', title: 'Making Basic css styles using Class and Id of html tags', type: 'document', minutes: 60 },
          { id: 'l3', title: 'Integrate CSS styles into HTML page', type: 'task', minutes: 60 },
        ],
      },
      {
        id: 'ch3',
        title: 'JavaScript variables and functions',
        lessons: [{ id: 'l4', title: 'Basics of javascript variables and functions', type: 'video', minutes: 60 }],
      },
    ],
    deletedOn: null,
  },
  {
    id: '5',
    code: 'CRS-005',
    title: 'Professional Communication Skills',
    category: 'Soft Skills',
    mentors: ['R. Venkatesh'],
    batches: ['SHARP Batch 01'],
    delivery: 'On Campus',
    level: 'Intermediate',
    durationHours: 10,
    scope: 'Public',
    status: 'published',
    students: 4,
    enrolled: [PRIYA, KEERTHANA, RAFI, DIVYA],
    about: 'Speak, write and present with confidence at work.',
    learn: ['Hold a clear first conversation', 'Write short professional emails'],
    requirements: ['No prior knowledge needed'],
    chapters: [
      {
        id: 'ch4',
        title: 'Introductions and first impressions',
        lessons: [{ id: 'l5', title: 'Introducing yourself', type: 'video', minutes: 30 }],
      },
    ],
    deletedOn: null,
  },
  {
    id: '4',
    code: 'CRS-004',
    title: 'Leadership Basics',
    category: 'Leadership',
    mentors: ['Dinesh'],
    batches: ['SHARP Batch 01', 'SHARP Batch 02'],
    delivery: 'Online',
    level: 'Beginner',
    durationHours: 8,
    scope: 'Private',
    status: 'draft',
    students: 0,
    enrolled: [],
    about: 'Lead a small team: set goals, give feedback, solve problems.',
    learn: ['Set clear goals for a team', 'Give useful feedback'],
    requirements: ['Willingness to lead a small project'],
    chapters: [
      {
        id: 'ch5',
        title: 'Leading a small team',
        lessons: [
          { id: 'l6', title: 'What makes a good leader', type: 'video', minutes: 25 },
          { id: 'l7', title: 'Team goals worksheet', type: 'task', minutes: 20 },
        ],
      },
    ],
    deletedOn: null,
  },
];

const categories: CourseCategory[] = [
  {
    id: 'cat1',
    name: 'Soft Skills',
    description: 'Communication, teamwork and workplace readiness.',
    courses: 2,
    active: true,
  },
  {
    id: 'cat2',
    name: 'Leadership',
    description: 'Leading people, projects and yourself.',
    courses: 1,
    active: true,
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

const notReady = () => new ApiError('unknown', 'Course API is not configured yet.');

const change = (id: string, patch: (c: Course) => Course) => {
  const found = courses.find(c => c.id === id);
  if (!found) {
    throw new ApiError('client', 'Course not found.', 404);
  }
  const updated = patch(found);
  courses = courses.map(c => (c.id === id ? updated : c));
  return updated;
};

export const CourseService = {
  /** All courses, deleted ones included (deletedOn set). signal first, for useApi(). */
  list(signal?: AbortSignal): Promise<Course[]> {
    return USE_MOCK ? delay(() => [...courses], signal, 600) : Promise.reject(notReady());
  },

  listCategories(signal?: AbortSignal): Promise<CourseCategory[]> {
    return USE_MOCK ? delay(() => [...categories], signal, 400) : Promise.reject(notReady());
  },

  /** Approve = publish a draft course */
  approve(id: string): Promise<Course> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => change(id, c => ({ ...c, status: 'published' })));
  },

  /** Delete moves the course to the Deleted tab */
  remove(id: string): Promise<Course> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => change(id, c => ({ ...c, deletedOn: todayISO() })), undefined, 300);
  },
};
