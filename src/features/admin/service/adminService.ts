import { Api, ApiError, ENDPOINTS } from '../../../core/api';
import { AdminDashboardData, AdminDashboardResponse } from '../model/admin.types';

/**
 * true  = sample data (the admin dashboard API is not ready / confirmed yet)
 * false = real API: GET ENDPOINTS.ADMIN_DASHBOARD, response { success, data: AdminDashboardData }
 */
const USE_MOCK = true;

const MOCK_DATA: AdminDashboardData = {
  summary: {
    totalBranches: 6,
    totalEmployees: 48,
    activeEmployees: 44,
    totalLeads: 214,
    todayAppointments: 18,
    monthRevenue: 796000,
  },
  branches: [
    { id: 1, name: 'Chennai', employees: 12, revenue: 248000 },
    { id: 2, name: 'Bengaluru', employees: 10, revenue: 196000 },
    { id: 3, name: 'Madurai', employees: 8, revenue: 132000 },
    { id: 4, name: 'Coimbatore', employees: 7, revenue: 118000 },
  ],
  recentActivities: [
    { id: 1, title: 'New employee added', subtitle: 'Priya K · Chennai', time: '10:30 AM' },
    { id: 2, title: 'Branch target updated', subtitle: 'Bengaluru', time: '09:45 AM' },
    { id: 3, title: 'Role changed', subtitle: 'Arun M → Branch Manager', time: 'Yesterday' },
  ],
};

const mockDashboard = (signal?: AbortSignal) =>
  new Promise<AdminDashboardData>((resolve, reject) => {
    const timer = setTimeout(() => resolve(MOCK_DATA), 700);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

export const AdminService = {
  /** signal first, so it works directly with useApi() */
  async getDashboard(signal?: AbortSignal): Promise<AdminDashboardData> {
    if (USE_MOCK) {
      return mockDashboard(signal);
    }
    const res = await Api.get<AdminDashboardResponse>(ENDPOINTS.ADMIN_DASHBOARD, { signal });
    return res.data;
  },
};
