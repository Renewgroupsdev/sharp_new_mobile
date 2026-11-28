import { Api, ApiError, ENDPOINTS, isDevSession } from '../../../core/api';
import { getSessionUser } from '../../login/model/sessionUser';
import { ProfileResponse, ProfileUser } from '../model/profileModel';

/** Sample profile for the SKIP_LOGIN dev session (the fake token would get a 401) */
const devProfile = (signal?: AbortSignal) =>
  new Promise<ProfileUser>((resolve, reject) => {
    const u = getSessionUser();
    const timer = setTimeout(
      () =>
        resolve({
          id: Number(u?.id) || 1,
          emp_code: u?.emp_code ?? 'ADMIN',
          name: u?.name ?? 'Admin User',
          role_name: u?.role_name ?? 'Admin',
          email: 'admin@sharp.app',
          phone: '+91 98765 43210',
          designation: u?.role_name === 'Super Admin' ? 'Super Administrator' : 'System Administrator',
          department: 'Administration',
          branch: { id: 1, name: 'Chennai' },
          join_date: '2024-06-01',
        }),
      400,
    );
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

export const ProfileService = {
  /** signal first, so it works directly with useApi() */
  async get(signal?: AbortSignal) {
    if (isDevSession()) {
      return devProfile(signal);
    }
    const res = await Api.get<ProfileResponse>(ENDPOINTS.PROFILE, { signal });
    return res.data.user;
  },
};
