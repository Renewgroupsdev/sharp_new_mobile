import { ComponentType } from 'react';

import { IconProps } from '../../../shared/icons/HeaderIcons';
import {
  AttendanceIcon,
  CertificateIcon,
  CommunityIcon,
  CourseIcon,
  InstituteIcon,
  LogsIcon,
  ShieldIcon,
  UsersIcon,
} from '../../../shared/icons/MenuIcons';

export type AdminMenuKey =
  | 'users'
  | 'institutes'
  | 'courses'
  | 'attendance'
  | 'certificates'
  | 'community'
  | 'roles'
  | 'logs';

export interface AdminMenuItem {
  key: AdminMenuKey;
  title: string;
  /** One line shown on the module page */
  description: string;
  Icon: ComponentType<IconProps>;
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
  },
  {
    key: 'courses',
    title: 'Course Management',
    description: 'Create courses and organise their content.',
    Icon: CourseIcon,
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
    key: 'roles',
    title: 'Role & Permission',
    description: 'Define roles and what each one can access.',
    Icon: ShieldIcon,
  },
  {
    key: 'logs',
    title: 'Log Management',
    description: 'Review activity and system logs.',
    Icon: LogsIcon,
  },
];

export const findAdminMenuItem = (key: string) => ADMIN_MENU.find(m => m.key === key);
