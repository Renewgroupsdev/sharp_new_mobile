import { ComponentType } from 'react';

import { KNOWN_ROLES, KnownRole } from '../../../core/auth/roles';
import { IconProps } from '../../../shared/icons/HeaderIcons';
import { AttendanceIcon, CertificateIcon, CourseIcon } from '../../../shared/icons/MenuIcons';
import { ADMIN_MENU, AdminMenuItem, AdminMenuKey, findAdminMenuItem } from '../../admin/model/adminMenu';

/**
 * WHAT EACH ROLE SEES: side menu + quick actions.
 * Menu keys are the admin module keys (adminMenu.ts); a key decides which screen opens
 * (see useRoleDashboardViewModel). A module not built yet opens the "Coming soon" page.
 * Give a role a different label for the same module with `entry(key, 'Title')`.
 */

/** Modules only students have (not built yet: "Coming soon") */
const STUDENT_ITEMS: Record<'my_learning' | 'my_attendance' | 'my_certificates', AdminMenuItem> = {
  my_learning: {
    key: 'my_learning',
    title: 'My Learning',
    description: 'Your courses, modules and progress.',
    Icon: CourseIcon,
  },
  my_attendance: {
    key: 'my_attendance',
    title: 'My Attendance',
    description: 'Report Present or Absent and see your record.',
    Icon: AttendanceIcon,
  },
  my_certificates: {
    key: 'my_certificates',
    title: 'My Certificates',
    description: 'Your certificates and their QR codes.',
    Icon: CertificateIcon,
  },
};

/** Any module by key, optionally with another title for this role */
const entry = (key: AdminMenuKey, title?: string): AdminMenuItem => {
  const found = STUDENT_ITEMS[key as keyof typeof STUDENT_ITEMS] ?? findAdminMenuItem(key);
  if (!found) {
    throw new Error(`Unknown menu key: ${key}`);
  }
  return title ? { ...found, title } : found;
};

export const ROLE_MENUS: Record<KnownRole, AdminMenuItem[]> = {
  [KNOWN_ROLES.ADMIN]: ADMIN_MENU,
  [KNOWN_ROLES.SUPER_ADMIN]: ADMIN_MENU,
  [KNOWN_ROLES.OB]: [
    entry('users', 'Students'),
    entry('batches'),
    entry('attendance'),
    entry('certificates'),
    entry('gallery'),
    entry('community', 'Messages'),
  ],
  [KNOWN_ROLES.MENTOR]: [
    entry('users', 'My Students'),
    entry('attendance'),
    entry('certificates'),
    entry('courses'),
    entry('gallery'),
    entry('community', 'Messages'),
  ],
  [KNOWN_ROLES.TRAINER]: [
    entry('courses'),
    entry('attendance'),
    entry('gallery'),
    entry('community', 'Messages'),
  ],
  [KNOWN_ROLES.INSTITUTION]: [
    entry('users', 'Our Students'),
    entry('batches'),
    entry('attendance', 'Student Attendance'),
    entry('certificates'),
    entry('gallery'),
    entry('community', 'Messages'),
  ],
  [KNOWN_ROLES.STUDENT]: [
    entry('my_learning'),
    entry('my_attendance'),
    entry('my_certificates'),
    entry('gallery'),
    entry('community', 'Messages'),
  ],
  [KNOWN_ROLES.MEMBER]: [entry('community', 'Messages'), entry('gallery')],
};

/** Big shortcut tiles on the dashboard (max 6), per role */
export const ROLE_QUICK_ACTIONS: Record<KnownRole, AdminMenuKey[]> = {
  [KNOWN_ROLES.ADMIN]: ['users', 'attendance', 'certificates', 'batches', 'gallery', 'community'],
  [KNOWN_ROLES.SUPER_ADMIN]: ['users', 'attendance', 'certificates', 'batches', 'gallery', 'community'],
  [KNOWN_ROLES.OB]: ['users', 'attendance', 'certificates', 'batches', 'gallery', 'community'],
  [KNOWN_ROLES.MENTOR]: ['users', 'attendance', 'certificates', 'courses', 'gallery', 'community'],
  [KNOWN_ROLES.TRAINER]: ['courses', 'attendance', 'gallery', 'community'],
  [KNOWN_ROLES.INSTITUTION]: ['users', 'attendance', 'certificates', 'batches', 'gallery', 'community'],
  [KNOWN_ROLES.STUDENT]: ['my_learning', 'my_attendance', 'my_certificates', 'gallery', 'community'],
  [KNOWN_ROLES.MEMBER]: ['community', 'gallery'],
};

/** Finds any menu module (admin modules + student modules), top level or sub-item */
export const findMenuItem = (key: string): AdminMenuItem | undefined =>
  STUDENT_ITEMS[key as keyof typeof STUDENT_ITEMS] ?? findAdminMenuItem(key);

/** The menu entry (or sub-item) with this key inside one role's menu */
export const findInMenu = (items: AdminMenuItem[], key: string): AdminMenuItem | undefined => {
  for (const item of items) {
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

export type MenuIcon = ComponentType<IconProps>;
