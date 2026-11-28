import React, { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { AlertTone } from './AppAlert';

interface Props {
  tone: AlertTone;
  color: string;
  size?: number;
}

/** Line icon for each alert tone */
const AlertToneIcon = ({ tone, color, size = 30 }: Props) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {tone === 'success' ? <Path d="M5 12.5l4.5 4.5L19 7.5" /> : null}

    {tone === 'warning' ? (
      <>
        <Path d="M12 4.5L21 19.5H3L12 4.5z" />
        <Path d="M12 10v4" />
        <Circle cx="12" cy="16.8" r="0.4" fill={color} />
      </>
    ) : null}

    {tone === 'danger' ? (
      <>
        <Path d="M12 6v8" />
        <Circle cx="12" cy="17.6" r="0.4" fill={color} />
      </>
    ) : null}

    {tone === 'info' ? (
      <>
        <Path d="M12 11v6" />
        <Circle cx="12" cy="7.3" r="0.4" fill={color} />
      </>
    ) : null}
  </Svg>
);

export default memo(AlertToneIcon);
