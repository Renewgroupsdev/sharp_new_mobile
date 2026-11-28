import React, { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../../core/theme/colors';

interface Props {
  size?: number;
  color?: string;
}

/** Simple line eye. Shown while the password is hidden. */
export const EyeOpenIcon = memo(({ size = 22, color = colors.textSecondary }: Props) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
    <Circle cx="12" cy="12" r="3" />
  </Svg>
));

/** Simple line eye with a slash. Shown while the password is visible. */
export const EyeClosedIcon = memo(({ size = 22, color = colors.textSecondary }: Props) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Path d="M3 3l18 18" />
    <Path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a16 16 0 0 1-3 3.8M6.5 6.6C3.9 8.3 2.5 12 2.5 12s3.5 7 9.5 7a9.4 9.4 0 0 0 4.4-1.1" />
    <Path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Svg>
));
