import { AppNavConfig, TabItemConfig } from './navConfig.types';
import { hasScreen } from './screenRegistry';
import { DEFAULT_NAV_CONFIG } from './navConfigPresets';

/** More than 5 bottom tabs is hard to use */
const MAX_TABS = 5;

const isValidTab = (tab: unknown): tab is TabItemConfig => {
  if (!tab || typeof tab !== 'object') {
    return false;
  }
  const t = tab as TabItemConfig;
  return (
    typeof t.key === 'string' &&
    t.key.length > 0 &&
    typeof t.screen === 'string' &&
    typeof t.label === 'string' &&
    typeof t.icon === 'string'
  );
};

/**
 * Makes any config safe to show (protects against bad saved data):
 * drops invalid / unknown / duplicate tabs, max 5 tabs, never 0, fixes initialTab and id.
 */
export const sanitizeNavConfig = (
  input: Partial<AppNavConfig> | null | undefined,
): AppNavConfig => {
  const seen = new Set<string>();
  const rawTabs: unknown[] = Array.isArray(input?.tabs) ? input!.tabs : [];

  const tabs = rawTabs
    .filter((tab): tab is TabItemConfig => {
      if (!isValidTab(tab) || seen.has(tab.key) || !hasScreen(tab.screen)) {
        return false;
      }
      seen.add(tab.key);
      return true;
    })
    .slice(0, MAX_TABS);

  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_NAV_CONFIG.tabs;

  const dashboard =
    typeof input?.dashboard === 'string' && input.dashboard.length > 0
      ? input.dashboard
      : DEFAULT_NAV_CONFIG.dashboard;

  const initialTab = safeTabs.some(tab => tab.key === input?.initialTab)
    ? (input!.initialTab as string)
    : safeTabs[0].key;

  const baseId = typeof input?.id === 'string' && input.id ? input.id.split('|')[0] : 'nav';
  const structureId = `${dashboard}|${safeTabs.map(t => `${t.key}:${t.screen}`).join(',')}`;

  return { id: `${baseId}|${structureId}`, dashboard, initialTab, tabs: safeTabs };
};
