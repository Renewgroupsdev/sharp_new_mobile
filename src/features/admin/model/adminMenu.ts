import { ComponentType } from 'react';

import { GalleryIcon, LayersIcon } from '../../../shared/icons/ActionIcons';
import { IconProps } from '../../../shared/icons/HeaderIcons';
import {
  AttendanceIcon,
  CertificateIcon,
  CircleCheckIcon,
  CommunityIcon,
  CourseIcon,
  FileTextIcon,
  HelpCircleIcon,
  InboxIcon,
  InstituteIcon,
  UnlockIcon,
  UsersIcon,
} from '../../../shared/icons/MenuIcons';

export type AdminMenuKey =
  | 'users'
  | 'institutes'
  | 'colleges'
  | 'batches'
  | 'courses'
  | 'course_list'
  | 'assignments'
  | 'assessments'
  | 'quiz'
  | 'submissions'
  | 'unlock_module'
  | 'my_learning'
  | 'my_attendance'
  | 'my_certificates'
  | 'attendance'
  | 'certificates'
  | 'community'
  | 'gallery';

export interface AdminMenuItem {
  key: AdminMenuKey;
  title: string;
  /** One line shown on the module page */
  description: string;
  Icon: ComponentType<IconProps>;
  /** Sub-items: the entry becomes an expandable group (it opens nothing itself) */
  children?: AdminMenuItem[];
}

/** Side menu entries, in display order. Add / reorder here. */
export const ADMIN_MENU: AdminMenuItem[] = [
  {
    key: 'users',
    title: 'User Management',
    description: 'Add, edit and deactivate users.',
    Icon: UsersIcon,
  },
  {
    key: 'institutes',
    title: 'Institute Management',
    description: 'Manage institutes, branches and their details.',
    Icon: InstituteIcon,
    children: [
      {
        key: 'colleges',
        title: 'College / Institute',
        description: 'Colleges and institutes on the programme, with contacts and student counts.',
        Icon: InstituteIcon,
      },
      {
        key: 'batches',
        title: 'Batches',
        description: 'Create batches and assign them to institutes.',
        Icon: LayersIcon,
      },
    ],
  },
  {
    key: 'courses',
    title: 'Course Management',
    description: 'Create courses and organise their content.',
    Icon: CourseIcon,
    children: [
      {
        key: 'course_list',
        title: 'Courses',
        description: 'Create courses and organise their modules and lessons.',
        Icon: CourseIcon,
      },
      {
        key: 'assignments',
        title: 'Assignments',
        description: 'Create assignments and set their due dates.',
        Icon: FileTextIcon,
      },
      {
        key: 'assessments',
        title: 'Assessments',
        description: 'Set up assessments and review the results.',
        Icon: CircleCheckIcon,
      },
      {
        key: 'quiz',
        title: 'Quiz',
        description: 'Build quizzes and question banks.',
        Icon: HelpCircleIcon,
      },
      {
        key: 'submissions',
        title: 'Submissions',
        description: 'Review what students submitted and give marks.',
        Icon: InboxIcon,
      },
      {
        key: 'unlock_module',
        title: 'Unlock Module',
        description: 'Unlock locked course modules for students.',
        Icon: UnlockIcon,
      },
    ],
  },
  {
    key: 'attendance',
    title: 'Attendance Management',
    description: 'Track and review attendance records.',
    Icon: AttendanceIcon,
  },
  {
    key: 'certificates',
    title: 'Certificate Management',
    description: 'Issue and verify certificates.',
    Icon: CertificateIcon,
  },
  {
    key: 'community',
    title: 'Sharp Community',
    description: 'Posts, discussions and announcements.',
    Icon: CommunityIcon,
  },
  {
    key: 'gallery',
    title: 'Gallery',
    description: 'Photos and videos from SHARP events.',
    Icon: GalleryIcon,
  },
];

/** Finds a top-level entry or a sub-item */
export const findAdminMenuItem = (key: string): AdminMenuItem | undefined => {
  for (const item of ADMIN_MENU) {
    if (item.key === key) {
      return item;
    }
    const child = item.children?.find(c => c.key === key);
    if (child) {
      return child;
    }
  }
  return undefined;
};
