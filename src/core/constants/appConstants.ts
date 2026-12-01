/**
 * LIMITS AND SETTINGS YOU MAY WANT TO CHANGE LATER: keep them in this file.
 * Screens read these values, so changing a number here changes the whole app
 * (validation, error messages and the hints shown on screen).
 */

/** Gallery upload limits. Sizes are in MB. */
export const GALLERY_UPLOAD = {
  /** Most files in one upload */
  MAX_FILES: 20,
  /** Largest photo allowed, in MB */
  MAX_IMAGE_MB: 2,
  /** Largest video allowed, in MB */
  MAX_VIDEO_MB: 5,
} as const;

/** Chat limits (message length and attachment sizes, in MB) */
export const CHAT_ATTACHMENT = {
  /** Longest text message, in characters */
  MAX_MESSAGE_CHARS: 2000,
  /** Largest photo, in MB */
  MAX_IMAGE_MB: 5,
  /** Largest video, in MB */
  MAX_VIDEO_MB: 25,
  /** Largest document (PDF, Word, Excel...), in MB */
  MAX_FILE_MB: 10,
} as const;

/** Chat pinning: how many messages can be pinned at the same time in one chat */
export const CHAT_PINS = {
  MAX_PINNED_PER_CHAT: 5,
} as const;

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
