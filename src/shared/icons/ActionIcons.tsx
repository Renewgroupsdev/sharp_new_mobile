import React, { memo, ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { IconProps } from './HeaderIcons';

const Base = ({ size = 20, color, strokeWidth = 1.9, children }: IconProps & { children: ReactNode }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </Svg>
);

export const PlusIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M12 5v14M5 12h14" />
  </Base>
));

export const SearchIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="11" cy="11" r="6.5" />
    <Path d="M20 20l-4.2-4.2" />
  </Base>
));

export const FilterIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M4 5h16l-6.2 7.4V18l-3.6 1.8v-7.4L4 5z" />
  </Base>
));

export const ChevronDownIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M6 9l6 6 6-6" />
  </Base>
));

export const CloseIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M6 6l12 12M18 6L6 18" />
  </Base>
));

export const CheckIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M5 12.5l4.5 4.5L19 7.5" />
  </Base>
));

export const ViewIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
    <Circle cx="12" cy="12" r="3" />
  </Base>
));

export const EditIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
    <Path d="M13.5 6.5l4 4" />
  </Base>
));

export const KeyIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="7.5" cy="14.5" r="4" />
    <Path d="M10.5 11.5L20 2M16 6l3 3M14 8l2 2" />
  </Base>
));

export const UserCogIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="9" cy="8" r="3.5" />
    <Path d="M2.5 20c0-3.6 2.9-6 6.5-6 1 0 2 .2 2.8.6" />
    <Circle cx="17.5" cy="17" r="2.2" />
    <Path d="M17.5 13.3v1.5M17.5 19.2v1.5M21.2 17h-1.5M15.3 17h-1.5M20.1 14.4l-1 1M15.9 18.6l-1 1M20.1 19.6l-1-1M15.9 15.4l-1-1" />
  </Base>
));

export const TrashIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M4 7h16" />
    <Path d="M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7" />
    <Path d="M6 7l1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7" />
    <Path d="M10 11v6M14 11v6" />
  </Base>
));

export const LayersIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M12 3l9 5-9 5-9-5 9-5z" />
    <Path d="M3 13l9 5 9-5" />
  </Base>
));

export const AtIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="3.8" />
    <Path d="M15.8 8.5V13a2.6 2.6 0 0 0 5.2 0v-1a9 9 0 1 0-3.5 7.1" />
  </Base>
));

export const ClockIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M12 7.5V12l3 2" />
  </Base>
));

export const BadgeIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="5" y="3" width="14" height="18" rx="2.5" />
    <Circle cx="12" cy="10" r="2.5" />
    <Path d="M8.5 16.5c.6-1.5 1.9-2.3 3.5-2.3s2.9.8 3.5 2.3" />
  </Base>
));
