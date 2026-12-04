import { Api, ENDPOINTS, unwrap } from '../../../core/api';
import type { ApiEnvelope } from '../../../core/api';
import { DashboardBlock, DashboardData, DashboardKpi, DashboardRow } from '../model/dashboard.types';

/** The dashboard exactly as the server sends it (every field may be missing) */
interface DashboardDto {
  focus?: { title?: string; text?: string; note?: string | null; actionKey?: string; actionLabel?: string };
  kpis?: {
    key: string;
    label: string;
    value?: number | string | null;
    hint?: string | null;
    icon?: string;
    tone?: string;
  }[];
  quick_actions?: (string | { key: string })[];
  attentionTitle?: string;
  attention?: { id?: string; text?: string; title?: string; badge?: string | number | null }[];
  activity?: { id?: string | number; text?: string; at?: string }[];
  blocks?: unknown[];
}

const BLOCK_TYPES = ['pie', 'progress', 'bars', 'list'];

const formatAt = (at?: string) => {
  const d = at ? new Date(at) : null;
  return d && !isNaN(d.getTime()) ? d.toLocaleString() : '';
};

const mapKpi = (k: NonNullable<DashboardDto['kpis']>[number]): DashboardKpi => ({
  key: k.key,
  label: k.label,
  value: k.value === null || k.value === undefined ? '-' : String(k.value),
  hint: k.hint || undefined,
  icon: k.icon ?? 'chart',
  tone: k.tone ?? 'blue',
});

const mapAttention = (a: NonNullable<DashboardDto['attention']>[number], i: number): DashboardRow => ({
  id: a.id ?? String(i),
  title: a.text ?? a.title ?? '',
  subtitle: '',
  right: a.badge !== undefined && a.badge !== null && a.badge !== '' ? String(a.badge) : undefined,
});

const mapActivity = (a: NonNullable<DashboardDto['activity']>[number], i: number): DashboardRow => ({
  id: a.id !== undefined ? String(a.id) : String(i),
  title: a.text ?? '',
  subtitle: formatAt(a.at),
});

/** Keeps only blocks the app can draw, so a new block type never breaks the screen */
const mapBlocks = (raw: unknown[] | undefined, skipListTitle: string): DashboardBlock[] =>
  (Array.isArray(raw) ? raw : []).filter((b): b is DashboardBlock => {
    const block = b as { type?: string; title?: string };
    // The "Needs attention" list is already shown as its own card
    return !!block && BLOCK_TYPES.includes(block.type ?? '') && !(block.type === 'list' && block.title === skipListTitle);
  });

/**
 * GET dashboard: the server builds the dashboard for the role in the token
 * (the X-Role-Id header is added by the API client). See docs/api/01-auth-dashboard-profile.md.
 */
export const DashboardService = {
  /** signal first, so it works directly with useApi() */
  async get(signal?: AbortSignal): Promise<DashboardData> {
    const res = await Api.get<ApiEnvelope<DashboardDto>>(ENDPOINTS.DASHBOARD, { signal });
    const data = unwrap(res);
    const attentionTitle = data.attentionTitle ?? 'Needs attention';
    return {
      focus: {
        title: data.focus?.title ?? '',
        text: data.focus?.text ?? data.focus?.note ?? '',
        actionKey: data.focus?.actionKey,
        actionLabel: data.focus?.actionLabel,
      },
      kpis: (data.kpis ?? []).map(mapKpi),
      quick_actions: (data.quick_actions ?? []).map(a => (typeof a === 'string' ? a : a.key)),
      attentionTitle,
      attention: (data.attention ?? []).map(mapAttention),
      activity: (data.activity ?? []).map(mapActivity),
      blocks: mapBlocks(data.blocks, attentionTitle),
    };
  },
};
