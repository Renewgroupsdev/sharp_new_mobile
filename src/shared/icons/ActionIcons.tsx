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

export const SendIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M21 3L10.5 13.5" />
    <Path d="M21 3l-6.8 18-3.7-7.5L3 9.8 21 3z" />
  </Base>
));

export const PaperclipIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M20.4 11.3l-8.1 8.1a5.2 5.2 0 0 1-7.4-7.4l8.5-8.5a3.5 3.5 0 0 1 5 5l-8.6 8.5a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" />
  </Base>
));

export const PinIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M9 3h6l-1 6 3.5 4h-11L10 9 9 3z" />
    <Path d="M12 13v8" />
  </Base>
));

export const UserPlusIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="9" cy="8" r="3.5" />
    <Path d="M2.5 20c0-3.6 2.9-6 6.5-6 1 0 2 .2 2.8.6" />
    <Path d="M18 8v6M15 11h6" />
  </Base>
));

export const MegaphoneIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1z" />
    <Path d="M15 9a4 4 0 0 1 0 6" />
    <Path d="M18 6.5a8 8 0 0 1 0 11" />
  </Base>
));

export const GalleryIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="3" y="4.5" width="18" height="15" rx="2.8" />
    <Circle cx="8.6" cy="9.6" r="1.6" />
    <Path d="M3.5 17l5.2-4.8a1.8 1.8 0 0 1 2.4 0L16 16.6l1.6-1.5a1.8 1.8 0 0 1 2.4 0l1 .9" />
  </Base>
));

export const PlayIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="9" />
    <Path d="M10.2 8.6l5 3.4-5 3.4V8.6z" />
  </Base>
));

export const UploadIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M7.5 18.5A4.5 4.5 0 0 1 7 9.6a5.5 5.5 0 0 1 10.6 1.4 3.8 3.8 0 0 1-.1 7.5" />
    <Path d="M12 20v-8M9 14.8l3-3 3 3" />
  </Base>
));

export const FolderIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-10z" />
  </Base>
));

export const BadgeIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="5" y="3" width="14" height="18" rx="2.5" />
    <Circle cx="12" cy="10" r="2.5" />
    <Path d="M8.5 16.5c.6-1.5 1.9-2.3 3.5-2.3s2.9.8 3.5 2.3" />
  </Base>
));

export const DownloadIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5" />
    <Path d="M5 19.5h14" />
  </Base>
));

export const BanIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M6 6l12 12" />
  </Base>
));
