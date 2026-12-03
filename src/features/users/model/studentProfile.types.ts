/** Extra profile data that only STUDENTS have (Learning, Attendance, Certificates tabs) */

export interface LearningModule {
  id: string;
  title: string;
  done: number;
  total: number;
}

export interface LearningCourse {
  id: string;
  title: string;
  status: 'in_progress' | 'completed';
  /** Percent 0-100 */
  progress: number;
  materialsCompleted: number;
  /** ISO date-time of the last visit */
  lastAccessed: string | null;
  modules: LearningModule[];
}

/** Learning tab: courses plus the server's overview tiles */
export interface LearningData {
  courses: LearningCourse[];
  stats: { key: string; label: string; value: number | string; icon: string; filled?: boolean }[];
}

export interface AttendanceDay {
  /** "YYYY-MM-DD" */
  date: string;
  status: 'present' | 'absent';
  markedBy: string;
}

export interface AttendanceSummary {
  days: number;
  present: number;
  absent: number;
  /** Percent 0-100 */
  percent: number;
  records: AttendanceDay[];
}

export interface StudentCertificate {
  id: string;
  course: string;
  /** Percent, null = no score yet */
  score: number | null;
  /** Course attendance percent, null = none */
  attendance: number | null;
  courseStatus: 'in_progress' | 'completed';
  /** Course progress percent */
  progress: number;
  certificateStatus: 'issued' | 'not_issued';
  number: string | null;
  /** "YYYY-MM-DD" */
  issuedOn: string | null;
  /** Link the QR code points to (verify page of this certificate / course) */
  qrLink: string;
  /** What the user may do with it, from the server ("download") */
  actions: string[];
}
