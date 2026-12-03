import { Api, ENDPOINTS, unwrap } from '../../../core/api';
import type { ApiEnvelope } from '../../../core/api';
import { ProfileUser } from '../model/profileModel';

export const ProfileService = {
  /** GET profile for the token's role. signal first, so it works directly with useApi(). */
  async get(signal?: AbortSignal) {
    const res = await Api.get<ApiEnvelope<{ user: ProfileUser }>>(ENDPOINTS.PROFILE, { signal });
    return unwrap(res).user;
  },
};
