/** One bottom tab */
export interface TabItemConfig {
  /** Unique tab name, e.g. "home", "profile" */
  key: string;
  /** Which screen to show: a key from screenRegistry.ts */
  screen: string;
  /** Text under the icon */
  label: string;
  /** Which icon: a key from iconRegistry.tsx */
  icon: string;
  /** Header title (defaults to label) */
  title?: string;
  /** Show the header bar on this tab (default true) */
  headerShown?: boolean;
  /** Extra data for the screen, read as route.params */
  params?: Record<string, unknown>;
}

/** Whole bottom navigation setup for the logged-in user */
export interface AppNavConfig {
  /** Identifies this setup. When it changes, the tab navigator rebuilds. */
  id: string;
  /** Which dashboard the Home tab loads: a key from features/dashboard/registry/dashboardRegistry.ts */
  dashboard: string;
  /** Tab that opens first (defaults to the first tab) */
  initialTab?: string;
  /** Tabs in display order. Only 1 tab = bottom bar hidden. */
  tabs: TabItemConfig[];
}
