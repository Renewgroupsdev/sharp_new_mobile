export type CourseStatus = 'draft' | 'published' | 'archived';
export type LessonType = 'video' | 'document' | 'task';

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  minutes: number;
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface EnrolledStudent {
  id: string;
  name: string;
  /** Student ID, e.g. SH2026/FCM/0412 */
  code: string;
  college: string;
  batch: string;
  /** Course progress percent */
  progress: number;
}

export interface Course {
  id: string;
  /** e.g. CRS-006 */
  code: string;
  title: string;
  category: string;
  mentors: string[];
  batches: string[];
  /** e.g. "On Campus" */
  delivery: string;
  /** e.g. "Beginner" */
  level: string;
  durationHours: number;
  scope: 'Public' | 'Private';
  status: CourseStatus;
  /** Number of enrolled students */
  students: number;
  /** The enrolled students (for the student list) */
  enrolled: EnrolledStudent[];
  about: string;
  learn: string[];
  requirements: string[];
  chapters: Chapter[];
  /** Optional cover image URL from the API */
  thumbnail?: string;
  /** "YYYY-MM-DD" when the course was deleted, null = not deleted */
  deletedOn: string | null;
}

export interface CourseCategory {
  id: string;
  name: string;
  description: string;
  courses: number;
  active: boolean;
}

export const STATUS_OPTIONS: { value: CourseStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All status' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

export const lessonCount = (c: Course) => c.chapters.reduce((n, ch) => n + ch.lessons.length, 0);

export const initialOf = (title: string) => (title.trim()[0] ?? '?').toUpperCase();
