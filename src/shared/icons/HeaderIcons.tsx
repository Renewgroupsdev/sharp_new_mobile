import React, { memo } from 'react';
import Svg, { Path } from 'react-native-svg';

export interface IconProps {
  size?: number;
  color: string;
  strokeWidth?: number;
}

const lineProps = (color: string, strokeWidth: number) => ({
  fill: 'none',
  stroke: color,
  strokeWidth,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const MenuIcon = memo(({ size = 22, color, strokeWidth = 2 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...lineProps(color, strokeWidth)}>
    <Path d="M4 7h16" />
    <Path d="M4 12h16" />
    <Path d="M4 17h10" />
  </Svg>
));

export const BellIcon = memo(({ size = 22, color, strokeWidth = 2 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...lineProps(color, strokeWidth)}>
    <Path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
    <Path d="M10 20a2.2 2.2 0 0 0 4 0" />
  </Svg>
));
