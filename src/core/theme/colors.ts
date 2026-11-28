/** App colors (one place). Change these to re-brand. */
export const colors = {
  primary: '#0D6EB8',
  primarySoft: '#E1EFFA',
  onPrimary: '#FFFFFF',

  background: '#F4F7FA',
  surface: '#FFFFFF',
  border: '#E2E8F0',

  text: '#14213D',
  textSecondary: '#5B6678',
  textMuted: '#94A3B8',

  success: '#2AAE6A',
  successSoft: '#E3F5EB',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  error: '#D32F2F',
  errorSoft: '#FEF2F2',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
} as const;
