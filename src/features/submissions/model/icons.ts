import type { ComponentType } from 'react';

import { CheckIcon, ClockIcon, CloseIcon, FilterIcon, LayersIcon } from '../../../shared/icons/ActionIcons';
import type { IconProps } from '../../../shared/icons/HeaderIcons';
import {
  CalendarIcon,
  FileTextIcon,
  HelpCircleIcon,
  InboxIcon,
  UsersIcon,
} from '../../../shared/icons/MenuIcons';

/** Icon names the server may send (see docs/api/00-conventions.md); unknown names show "layers" */
const ICONS: Record<string, ComponentType<IconProps>> = {
  users: UsersIcon,
  check: CheckIcon,
  clock: ClockIcon,
  alert: CloseIcon,
  close: CloseIcon,
  filter: FilterIcon,
  calendar: CalendarIcon,
  help: HelpCircleIcon,
  inbox: InboxIcon,
  file: FileTextIcon,
  layers: LayersIcon,
};

export const iconByName = (name?: string, fallback: ComponentType<IconProps> = LayersIcon) =>
  ICONS[name ?? ''] ?? fallback;
