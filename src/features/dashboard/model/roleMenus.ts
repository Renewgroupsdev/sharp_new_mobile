import { ComponentType, useMemo } from 'react';

import { IconProps } from '../../../shared/icons/HeaderIcons';
import {
  BadgeIcon,
  GalleryIcon,
  LayersIcon,
  PlayIcon,
} from '../../../shared/icons/ActionIcons';
import {
  AttendanceIcon,
  CertificateIcon,
  CircleCheckIcon,
  CommunityIcon,
  CourseIcon,
  FileTextIcon,
  HelpCircleIcon,
  HomeIcon,
  InboxIcon,
  InstituteIcon,
  UnlockIcon,
  UserIcon,
  UsersIcon,
} from '../../../shared/icons/MenuIcons';
import { AdminMenuItem } from '../../admin/model/adminMenu';
import { useSessionUser } from '../../login/model/sessionUser';

/**
 * SIDE MENU = what the server sends for the logged-in role (login / auth/bootstrap `menu`).
 * Nothing is hard-coded per role here: a new role gets its menu from the database.
 */
export interface ServerMenuItem {
  key: string;
  title: string;
  description?: string;
  /** Icon name from MENU_ICONS below */
  icon?: string;
  badge?: number | null;
  children?: ServerMenuItem[];
}

/** Icon names the server may use. An unknown name shows the "layers" icon. */
export const MENU_ICONS: Record<string, ComponentType<IconProps>> = {
  home: HomeIcon,
  users: UsersIcon,
  profile: UserIcon,
  assignment: FileTextIcon,
  assessment: CircleCheckIcon,
  submission: InboxIcon,
  institute: InstituteIcon,
  batch: LayersIcon,
  layers: LayersIcon,
  course: CourseIcon,
  attendance: AttendanceIcon,
  certificate: CertificateIcon,
  community: CommunityIcon,
  chat: CommunityIcon,
  gallery: GalleryIcon,
  photo: GalleryIcon,
  file: FileTextIcon,
  quiz: HelpCircleIcon,
  help: HelpCircleIcon,
  check: CircleCheckIcon,
  inbox: InboxIcon,
  unlock: UnlockIcon,
  badge: BadgeIcon,
  play: PlayIcon,
};

export const iconFor = (name?: string) => MENU_ICONS[name ?? ''] ?? LayersIcon;

export const toMenuItems = (items: ServerMenuItem[] | undefined | null): AdminMenuItem[] =>
  (Array.isArray(items) ? items : []).map(i => ({
    key: i.key,
    title: i.title,
    description: i.description ?? '',
    Icon: iconFor(i.icon),
    badge: i.badge ?? null,
    children: i.children?.length ? toMenuItems(i.children) : undefined,
  }));

/** The menu entry (or sub-item) with this key */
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

/**
 * Menu shared by every role until the server sends one for the role (login / bootstrap `menu`).
 * Each key opens the same screen for every role; the role's permissions still limit what shows inside.
 */
export const DEFAULT_MENU: ServerMenuItem[] = [
  { key: 'users', title: 'Users', description: 'People and roles', icon: 'users' },
  { key: 'colleges', title: 'Institutes', description: 'Colleges and institutions', icon: 'institute' },
  { key: 'batches', title: 'Batches', description: 'Student batches', icon: 'batch' },
  { key: 'courses', title: 'Courses', description: 'Course management', icon: 'course' },
  { key: 'attendance', title: 'Attendance', description: 'Mark and view attendance', icon: 'attendance' },
  { key: 'assignments', title: 'Assignments', description: 'Assignments', icon: 'file' },
  { key: 'assessments', title: 'Assessments', description: 'Assessments', icon: 'check' },
  { key: 'quiz', title: 'Quiz', description: 'Quizzes', icon: 'quiz' },
  { key: 'submissions', title: 'Submissions', description: 'Student submissions', icon: 'inbox' },
  { key: 'certificates', title: 'Certificates', description: 'Certificates', icon: 'certificate' },
  { key: 'gallery', title: 'Gallery', description: 'Photos', icon: 'gallery' },
  { key: 'community', title: 'Community', description: 'Chats and groups', icon: 'community' },
];

/** Side menu of the logged-in user: the server's menu, else the shared default */
export const useMenu = (): AdminMenuItem[] => {
  const user = useSessionUser();
  return useMemo(
    () => toMenuItems(user?.menu?.length ? user.menu : DEFAULT_MENU),
    [user?.menu],
  );
};
