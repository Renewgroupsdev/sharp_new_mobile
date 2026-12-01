import React, { memo } from 'react';

import { StatTiles } from '../../../../shared/components';
import { CheckIcon } from '../../../../shared/icons/ActionIcons';
import { InstituteIcon, MapPinIcon, UsersIcon } from '../../../../shared/icons/MenuIcons';

interface Props {
  stats: { institutes: number; active: number; students: number; cities: number };
}

/** Institute overview numbers */
const StatsStrip = ({ stats }: Props) => (
  <StatTiles
    items={[
      { key: 'institutes', Icon: InstituteIcon, label: 'Institutes', value: stats.institutes, filled: true },
      { key: 'active', Icon: CheckIcon, label: 'Active', value: stats.active },
      { key: 'students', Icon: UsersIcon, label: 'Students enrolled', value: stats.students },
      { key: 'cities', Icon: MapPinIcon, label: 'Cities', value: stats.cities },
    ]}
  />
);

export default memo(StatsStrip);
