import React, { ComponentType } from 'react';

import { IconProps } from '../../shared/icons/HeaderIcons';
import { HomeIcon, LockIcon, UserIcon } from '../../shared/icons/MenuIcons';

/** Tab icons by name (nav config `icon`). Add new ones here. */
const ICONS: Record<string, ComponentType<IconProps>> = {
  home: HomeIcon,
  user: UserIcon,
  lock: LockIcon,
};

type TabIconProps = { focused: boolean; color: string; size: number };

export const getTabBarIcon = (name: string) => {
  const Icon = ICONS[name] ?? HomeIcon;
  const TabIcon = ({ color, focused }: TabIconProps) => (
    <Icon color={color} size={24} strokeWidth={focused ? 2.2 : 1.8} />
  );
  return TabIcon;
};
