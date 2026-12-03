import { Api, ENDPOINTS, unwrap } from '../../../core/api';
import type { ApiEnvelope } from '../../../core/api';
import { DashboardData } from '../model/dashboard.types';

/**
 * GET dashboard: the server builds the dashboard for the role in the token
 * (the X-Role-Id header is added by the API client). See docs/api/01-auth-dashboard-profile.md.
 */
export const DashboardService = {
  /** signal first, so it works directly with useApi() */
  async get(signal?: AbortSignal): Promise<DashboardData> {
    const res = await Api.get<ApiEnvelope<DashboardData>>(ENDPOINTS.DASHBOARD, { signal });
    const data = unwrap(res);
    return {
      ...data,
      kpis: data.kpis ?? [],
      attention: data.attention ?? [],
      activity: data.activity ?? [],
      quick_actions: data.quick_actions ?? [],
    };
  },
};
