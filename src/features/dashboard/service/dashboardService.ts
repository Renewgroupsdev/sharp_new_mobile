import { ApiError } from '../../../core/api';
import { KNOWN_ROLES, KnownRole } from '../../../core/auth/roles';
import { AdminMenuKey } from '../../admin/model/adminMenu';
import { DashboardData, DashboardKpi, DashboardRow } from '../model/dashboard.types';

/**
 * true  = sample numbers per role (no dashboard API yet)
 * false = real API: GET ENDPOINTS.DASHBOARD for the logged-in user (the server knows the role),
 *         response shaped like DashboardData (model/dashboard.types.ts).
 *         Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const kpi = (
  key: string,
  label: string,
  value: string,
  icon: DashboardKpi['icon'],
  tone: DashboardKpi['tone'],
  hint?: string,
): DashboardKpi => ({ key, label, value, icon, tone, hint });

const row = (id: string, title: string, subtitle: string, right?: string): DashboardRow => ({
  id,
  title,
  subtitle,
  right,
});

const focus = (
  title: string,
  text: string,
  actionKey?: AdminMenuKey,
  actionLabel?: string,
): DashboardData['focus'] => ({ title, text, actionKey, actionLabel });

const ADMIN_DATA: DashboardData = {
  focus: focus('4 things need you', '2 certificates and 2 attendance reports are waiting.', 'certificates', 'Review now'),
  kpis: [
    kpi('students', 'Students', '128', 'users', 'blue', '+6 this week'),
    kpi('attendance', 'Attendance today', '92%', 'attendance', 'green', '118 present'),
    kpi('pending', 'Pending approvals', '4', 'clock', 'amber', '2 certificates'),
    kpi('certificates', 'Certificates issued', '36', 'certificate', 'purple'),
  ],
  attentionTitle: 'Needs attention',
  attention: [
    row('a1', 'Certificate awaiting approval', 'Priya R · Communication Skills', 'Pending'),
    row('a2', 'Attendance report to mark', 'Arun Kumar · SHARP Batch 02', 'Pending'),
    row('a3', 'Students not reported today', 'Across 2 batches', '10'),
  ],
  activity: [
    row('b1', 'Certificate issued', 'Keerthana V · Leadership Basics', '10:30 AM'),
    row('b2', 'Attendance marked', 'Diya Raman marked 5 students', '09:45 AM'),
    row('b3', 'New student added', 'Karthik S · MKU', 'Yesterday'),
  ],
};

const DATA: Record<KnownRole, DashboardData> = {
  [KNOWN_ROLES.ADMIN]: ADMIN_DATA,
  [KNOWN_ROLES.SUPER_ADMIN]: ADMIN_DATA,
  [KNOWN_ROLES.OB]: {
    focus: focus('6 students not reported', 'Mark them present or absent for today.', 'attendance', 'Mark attendance'),
    kpis: [
      kpi('students', 'Students', '64', 'users', 'blue'),
      kpi('present', 'Present today', '52', 'check', 'green'),
      kpi('absent', 'Absent today', '6', 'alert', 'red'),
      kpi('notreported', 'Not reported', '6', 'clock', 'amber'),
    ],
    attentionTitle: 'Needs attention',
    attention: [
      row('a1', 'Mohammed Rafi', 'No report · SHARP Batch 02', 'Mark'),
      row('a2', 'Divya Bharathi', 'No report · SHARP Batch 01', 'Mark'),
    ],
    activity: [row('b1', 'Attendance marked', '12 students marked present', '09:30 AM')],
  },
  [KNOWN_ROLES.MENTOR]: {
    focus: focus('2 reports to review', 'Your students sent attendance reports.', 'attendance', 'Review'),
    kpis: [
      kpi('students', 'My students', '18', 'users', 'blue'),
      kpi('present', 'Present today', '15', 'check', 'green'),
      kpi('pending', 'Pending reports', '2', 'clock', 'amber'),
      kpi('certificates', 'Certificates pending', '3', 'certificate', 'purple'),
    ],
    attentionTitle: 'Needs attention',
    attention: [
      row('a1', 'Priya R', 'Reported present', 'Pending'),
      row('a2', 'Arun Kumar', 'Reported absent', 'Pending'),
    ],
    activity: [row('b1', 'Certificate approved', 'Keerthana V', 'Yesterday')],
  },
  [KNOWN_ROLES.TRAINER]: {
    focus: focus('11 submissions to review', 'Students are waiting for marks.', 'courses', 'Open courses'),
    kpis: [
      kpi('courses', 'Courses', '4', 'course', 'blue'),
      kpi('learners', 'Learners', '96', 'users', 'green'),
      kpi('progress', 'Avg progress', '68%', 'check', 'purple'),
      kpi('submissions', 'To review', '11', 'clock', 'amber'),
    ],
    attentionTitle: 'To review',
    attention: [
      row('a1', 'Communication Skills', '6 new submissions', 'Review'),
      row('a2', 'Leadership Basics', '5 new submissions', 'Review'),
    ],
    activity: [row('b1', 'Quiz published', 'Leadership Basics · Quiz 2', 'Yesterday')],
  },
  [KNOWN_ROLES.INSTITUTION]: {
    focus: focus('Attendance is 88% this week', 'Keep your students on track.', 'attendance', 'View attendance'),
    kpis: [
      kpi('students', 'Our students', '42', 'users', 'blue'),
      kpi('batches', 'Batches', '2', 'batch', 'purple'),
      kpi('attendance', 'Avg attendance', '88%', 'attendance', 'green'),
      kpi('certificates', 'Certificates', '12', 'certificate', 'amber'),
    ],
    attentionTitle: 'Highlights',
    attention: [
      row('a1', 'SHARP Batch 01', '24 students · 91% attendance', 'Active'),
      row('a2', 'SHARP Batch 02', '18 students · 84% attendance', 'Active'),
    ],
    activity: [row('b1', 'Certificate issued', 'Keerthana V', 'Yesterday')],
  },
  [KNOWN_ROLES.STUDENT]: {
    focus: focus('Report today’s attendance', 'Tell your mentor you are present or absent.', 'my_attendance', 'Report now'),
    kpis: [
      kpi('attendance', 'My attendance', '86%', 'attendance', 'green', '6 of 7 days'),
      kpi('courses', 'Courses', '2', 'course', 'blue'),
      kpi('progress', 'Avg progress', '75%', 'check', 'purple'),
      kpi('certificates', 'Certificates', '1', 'certificate', 'amber'),
    ],
    attentionTitle: 'Continue learning',
    attention: [
      row('a1', 'Professional Communication Skills', 'Next: Professional writing', '50%'),
      row('a2', 'Leadership Basics', 'Completed', '100%'),
    ],
    activity: [row('b1', 'Certificate issued', 'Leadership Basics', '27 Nov')],
  },
  [KNOWN_ROLES.MEMBER]: {
    focus: focus('3 unread messages', 'See what is new in the community.', 'community', 'Open messages'),
    kpis: [
      kpi('unread', 'Unread messages', '3', 'chat', 'blue'),
      kpi('photos', 'New photos', '24', 'photo', 'green'),
    ],
    attentionTitle: 'Highlights',
    attention: [row('a1', 'Annual meet 2026', '24 new photos', 'New')],
    activity: [row('b1', 'Announcement', 'Programme update posted', 'Today')],
  },
};

export const DashboardService = {
  /** signal first, so it works directly with useApi(); role is the 2nd argument */
  get(signal: AbortSignal | undefined, role: KnownRole): Promise<DashboardData> {
    if (!USE_MOCK) {
      return Promise.reject(new ApiError('unknown', 'Dashboard API is not configured yet.'));
    }
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => resolve(DATA[role]), 500);
      signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new ApiError('cancelled', 'Request cancelled.'));
      });
    });
  },
};
