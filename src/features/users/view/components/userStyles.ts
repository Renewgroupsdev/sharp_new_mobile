import { colors } from '../../../../core/theme/colors';

const DEFAULT_AVATAR = { bg: '#E1EFFA', fg: colors.primary };

/** Soft avatar colours per role, so the list is easy to scan. Roles are dynamic: unknown ones get the default. */
const ROLE_AVATAR: Record<string, { bg: string; fg: string }> = {
  super_admin: { bg: '#E3EDFB', fg: '#1E4E9C' },
  admin: DEFAULT_AVATAR,
  ob: { bg: '#E0F2FE', fg: '#0369A1' },
  mentor: { bg: '#DDF4EE', fg: '#0F766E' },
  trainer: { bg: '#E6F0F7', fg: '#1D4F73' },
  student: { bg: '#E3F5EB', fg: '#15803D' },
  member: { bg: '#E8EAFD', fg: '#3F49C7' },
  institution: { bg: '#E3F2F5', fg: '#11697A' },
};

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  active: { bg: colors.successSoft, fg: '#178A52' },
  suspended: { bg: colors.errorSoft, fg: colors.error },
  invited: { bg: colors.warningSoft, fg: '#B45309' },
};

const DEFAULT_STATUS = { bg: colors.primarySoft, fg: colors.textSecondary };

export const roleAvatar = (role: string) => ROLE_AVATAR[role] ?? DEFAULT_AVATAR;
export const statusStyle = (status: string) => STATUS_STYLE[status] ?? DEFAULT_STATUS;
