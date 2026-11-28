/**
 * Extra device info sent with every login request.
 * latitude / longitude are sent as 0 only because the login API body has those
 * fields. The app does NOT use location. Remove them here and in LoginRequest
 * if the backend does not need them.
 */
export const LOGIN_DEVICE_INFO = {
  device_name: 'mobile',
  device_type: 'android',
  server: 'test',
  latitude: 0,
  longitude: 0,
} as const;
