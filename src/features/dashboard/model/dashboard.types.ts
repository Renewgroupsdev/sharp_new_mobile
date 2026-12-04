import { AdminMenuKey } from '../../admin/model/adminMenu';

/** Names the widgets know; an unknown name from the server falls back to a default */
export type KpiTone = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal';
export type KpiIcon =
  | 'users'
  | 'attendance'
  | 'certificate'
  | 'course'
  | 'batch'
  | 'check'
  | 'clock'
  | 'alert'
  | 'chat'
  | 'photo'
  | 'chart';

export interface DashboardKpi {
  key: string;
  label: string;
  value: string;
  icon: KpiIcon | string;
  tone: KpiTone | string;
  /** Small line under the label, e.g. "118 present" */
  hint?: string;
}

export interface DashboardRow {
  id: string;
  title: string;
  subtitle: string;
  right?: string;
}

/** Extra cards the server sends in `blocks`, shown in the order sent */
export type DashboardBlock =
  | { type: 'pie'; title: string; slices: { label: string; value: number }[] }
  | { type: 'progress'; title: string; items: { label: string; value: number }[] }
  | { type: 'bars'; title: string; unit?: string; items: { label: string; value: number }[] }
  | { type: 'list'; title: string; items: { text: string; badge?: string }[] };

/** Everything the dashboard shows for one role */
export interface DashboardData {
  /** The one thing to do now (top card) */
  focus: { title: string; text: string; actionKey?: AdminMenuKey; actionLabel?: string };
  kpis: DashboardKpi[];
  /** Menu keys of the big shortcut tiles (max 6), chosen by the server for the role */
  quick_actions: string[];
  attentionTitle: string;
  attention: DashboardRow[];
  activity: DashboardRow[];
  blocks: DashboardBlock[];
}

/** "Good morning" / "Good afternoon" / "Good evening" */
export const greetingFor = (date = new Date()): string => {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};
