import { ComponentType } from 'react';

import { IconProps } from '../../../shared/icons/HeaderIcons';

/** A menu key sent by the server ("users", "courses", "quiz"...). The key decides which screen opens. */
export type AdminMenuKey = string;

/** One side-menu entry, built from the server menu (see features/dashboard/model/roleMenus.ts) */
export interface AdminMenuItem {
  key: AdminMenuKey;
  title: string;
  /** One line shown on the module page */
  description: string;
  Icon: ComponentType<IconProps>;
  /** Small number on the entry (e.g. pending items) */
  badge?: number | null;
  /** Sub-items: the entry becomes an expandable group (it opens nothing itself) */
  children?: AdminMenuItem[];
}
