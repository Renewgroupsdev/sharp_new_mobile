/** Top numbers of the Admin dashboard */
export interface AdminSummary {
  totalBranches: number;
  totalEmployees: number;
  activeEmployees: number;
  totalLeads: number;
  todayAppointments: number;
  monthRevenue: number;
}

export interface AdminBranch {
  id: number | string;
  name: string;
  employees: number;
  revenue: number;
}

export interface AdminActivity {
  id: number | string;
  title: string;
  subtitle: string;
  /** Display text, e.g. "10:30 AM" */
  time: string;
}

export interface AdminDashboardData {
  summary: AdminSummary;
  branches: AdminBranch[];
  recentActivities: AdminActivity[];
}

/** GET ENDPOINTS.ADMIN_DASHBOARD */
export interface AdminDashboardResponse {
  success?: boolean;
  message?: string;
  data: AdminDashboardData;
}
