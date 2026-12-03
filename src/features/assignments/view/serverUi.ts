import { ComponentType } from 'react';

import { StatDef } from '../../../core/api';
import { StatItem } from '../../../shared/components';
import { CheckIcon, ClockIcon, EditIcon, FilterIcon } from '../../../shared/icons/ActionIcons';
import { IconProps } from '../../../shared/icons/HeaderIcons';
import { CalendarIcon } from '../../../shared/icons/MenuIcons';
import { iconFor } from '../../dashboard/model/roleMenus';

/** Icon names the server may send for a stat or filter; the menu icon registry covers the rest */
const EXTRA_ICONS: Record<string, ComponentType<IconProps>> = {
  filter: FilterIcon,
  check: CheckIcon,
  clock: ClockIcon,
  edit: EditIcon,
  calendar: CalendarIcon,
};

export const iconByName = (name?: string): ComponentType<IconProps> => EXTRA_ICONS[name ?? ''] ?? iconFor(name);

/** Server stats -> StatTiles items */
export const toStatItems = (stats: StatDef[] | undefined): StatItem[] =>
  (stats ?? []).map(s => ({
    key: s.key,
    Icon: iconByName(s.icon),
    label: s.label,
    value: s.value,
    filled: s.filled,
  }));
