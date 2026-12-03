import React, { memo, ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { IconProps } from './HeaderIcons';

const Base = ({ size = 22, color, strokeWidth = 1.9, children }: IconProps & { children: ReactNode }) => (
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

export const UsersIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="9" cy="8" r="3.5" />
    <Path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
    <Path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
    <Path d="M18 14.3c2.1.7 3.5 2.8 3.5 5.7" />
  </Base>
));

export const InstituteIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M3 9.5L12 4l9 5.5" />
    <Path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8" />
    <Path d="M3 20.5h18" />
  </Base>
));

export const CourseIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15z" />
    <Path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" />
    <Path d="M9 8h7M9 11.5h5" />
  </Base>
));

export const AttendanceIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <Path d="M8 3v4M16 3v4M3.5 10h17" />
    <Path d="M9 15l2 2 4-4" />
  </Base>
));

export const CertificateIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="9" r="5.5" />
    <Path d="M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6" />
    <Path d="M10 9l1.4 1.4L14 7.8" />
  </Base>
));

export const CommunityIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L3.5 20l1.4-4.9A8 8 0 1 1 20.5 11.5z" />
    <Path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" strokeWidth={2.6} />
  </Base>
));

export const ShieldIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.4-7.5 9.5-4.3-1.1-7.5-4.9-7.5-9.5V6L12 3z" />
    <Path d="M9 12l2 2 4-4" />
  </Base>
));

export const LogsIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M14 3H6.5A2.5 2.5 0 0 0 4 5.5v13A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V9l-6-6z" />
    <Path d="M14 3v6h6" />
    <Path d="M8 13h8M8 17h5" />
  </Base>
));

export const LogoutIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    <Path d="M9 16l-4-4 4-4" />
    <Path d="M5 12h10" />
  </Base>
));

export const ChevronRightIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M9 6l6 6-6 6" />
  </Base>
));

export const HomeIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M3.5 10.5L12 3.5l8.5 7" />
    <Path d="M5.5 9v10a1.5 1.5 0 0 0 1.5 1.5h3.5v-6h3v6H17a1.5 1.5 0 0 0 1.5-1.5V9" />
  </Base>
));

export const UserIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="8" r="4" />
    <Path d="M4 20.5c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
  </Base>
));

export const LockIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </Base>
));

export const MailIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="3" y="5" width="18" height="14" rx="2.5" />
    <Path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
  </Base>
));

export const PhoneIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M20.5 16.3v2.6a1.9 1.9 0 0 1-2.1 1.9A18.6 18.6 0 0 1 3.2 5.6 1.9 1.9 0 0 1 5.1 3.5h2.6a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.7.7 2.5a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.6.6 2.5.7a1.9 1.9 0 0 1 1.6 1.8z" />
  </Base>
));

export const IdCardIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="3" y="5" width="18" height="14" rx="2.5" />
    <Circle cx="9" cy="11" r="2.2" />
    <Path d="M5.8 16c.5-1.5 1.7-2.3 3.2-2.3s2.7.8 3.2 2.3" />
    <Path d="M15 10h3M15 13.5h3" />
  </Base>
));

export const BriefcaseIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="3" y="7" width="18" height="13" rx="2.5" />
    <Path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7" />
    <Path d="M3 12.5h18" />
  </Base>
));

export const MapPinIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <Circle cx="12" cy="9.5" r="2.5" />
  </Base>
));

export const CalendarIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <Path d="M8 3v4M16 3v4M3.5 10h17" />
  </Base>
));

export const InfoIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M12 11v5" />
    <Path d="M12 7.8h.01" strokeWidth={2.6} />
  </Base>
));

export const CheckAllIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M2.5 12.5l4 4 9-9" />
    <Path d="M11.5 16l.5.5 9-9" />
  </Base>
));

export const BackIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M19 12H5" />
    <Path d="M11 6l-6 6 6 6" />
  </Base>
));

export const FileTextIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M6.5 3h7L19 8.5V19a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <Path d="M13.5 3v5.5H19M8.5 13h7M8.5 16.5h5" />
  </Base>
));

export const CircleCheckIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M8.5 12.3l2.5 2.5 4.5-5" />
  </Base>
));

export const HelpCircleIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Circle cx="12" cy="12" r="8.5" />
    <Path d="M9.6 9.5a2.5 2.5 0 0 1 4.9.6c0 1.6-2.5 2-2.5 3.6" />
    <Path d="M12 17h.01" strokeWidth={2.6} />
  </Base>
));

export const InboxIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Path d="M3.5 13.5l2.4-7A2 2 0 0 1 7.8 5h8.4a2 2 0 0 1 1.9 1.5l2.4 7" />
    <Path d="M3.5 13.5V18a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4.5h-5l-1.5 2.5h-4L8.5 13.5h-5z" />
  </Base>
));

export const UnlockIcon = memo((p: IconProps) => (
  <Base {...p}>
    <Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <Path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5" />
    <Path d="M12 15v2" />
  </Base>
));
