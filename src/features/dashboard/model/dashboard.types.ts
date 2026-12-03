import { AdminMenuKey } from '../../admin/model/adminMenu';

export type KpiTone = 'blue' | 'green' | 'amber' | 'red' | 'purple';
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
  | 'photo';

export interface DashboardKpi {
  key: string;
  label: string;
  value: string;
  icon: KpiIcon;
  tone: KpiTone;
  /** Small line under the label, e.g. "118 present" */
  hint?: string;
}

export interface DashboardRow {
  id: string;
  title: string;
  subtitle: string;
  right?: string;
}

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
}

/** "Good morning" / "Good afternoon" / "Good evening" */
export const greetingFor = (date = new Date()): string => {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};
