import { colors } from '../../../../core/theme/colors';
import { UserRole, UserStatus } from '../../model/user.types';

/** Soft avatar colours per role, so the list is easy to scan */
export const ROLE_AVATAR: Record<UserRole, { bg: string; fg: string }> = {
  super_admin: { bg: '#E3EDFB', fg: '#1E4E9C' },
  admin: { bg: '#E1EFFA', fg: colors.primary },
  ob: { bg: '#E0F2FE', fg: '#0369A1' },
  mentor: { bg: '#DDF4EE', fg: '#0F766E' },
  trainer: { bg: '#E6F0F7', fg: '#1D4F73' },
  student: { bg: '#E3F5EB', fg: '#15803D' },
  member: { bg: '#E8EAFD', fg: '#3F49C7' },
  institution: { bg: '#E3F2F5', fg: '#11697A' },
};

export const STATUS_STYLE: Record<UserStatus, { bg: string; fg: string }> = {
  active: { bg: colors.successSoft, fg: '#178A52' },
  suspended: { bg: colors.errorSoft, fg: colors.error },
  invited: { bg: colors.warningSoft, fg: '#B45309' },
};
