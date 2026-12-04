import { getSessionUser } from '../../features/login/model/sessionUser';
import { API_CONFIG } from './config';
import { TokenStorage } from './tokenStorage';

/** "http://192.168.0.210:8000/api/mobile" -> "http://192.168.0.210:8000" */
const origin = () => {
  const m = API_CONFIG.BASE_URL.match(/^(https?:\/\/[^/]+)/i);
  return m ? m[1] : '';
};

/** Host of a link: "http://user@HOST:8000/x" -> "host" (no port) */
const hostOf = (url: string) =>
  (url.match(/^https?:\/\/(?:[^/@]*@)?([^/:?#]+)/i)?.[1] ?? '').toLowerCase();

/**
 * Hosts only the server's own machine / network can reach, so a phone cannot open them:
 * localhost, 127.x, 10.x, 192.168.x, 172.16-31.x, 0.0.0.0, a name with no dot (laravel),
 * and *.test / *.local / *.localhost / *.internal (local dev domains).
 */
const isPrivateHost = (host: string) =>
  host === '' ||
  !host.includes('.') ||
  /^(127|10|0)\./.test(host) ||
  /^192\.168\./.test(host) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
  /\.(test|local|localhost|internal|lan)$/.test(host);

/**
 * Makes ANY file link from the API loadable on the phone (dev, live, localhost, relative):
 *  - "/storage/x.jpg", "storage/x.jpg"      -> API origin + path
 *  - "//host/x.jpg"                         -> https://host/x.jpg
 *  - "http://localhost|127.0.0.1|192.168.x.x|app.test/..." (server's own address)
 *                                           -> same path on the API origin
 *  - public links (https://crm.example.com/..., a CDN, S3) -> unchanged
 *  - file://, content://, data:             -> unchanged
 * Spaces and special characters are encoded.
 */
export const resolveMediaUrl = (raw?: string | null): string | undefined => {
  if (!raw) {
    return undefined;
  }
  const url = raw.trim();
  if (!url || /^(file|content|data|blob|asset):/i.test(url)) {
    return url || undefined;
  }
  const base = origin();
  let full = url;
  if (url.startsWith('//')) {
    full = `https:${url}`;
  }
  if (/^https?:\/\//i.test(full)) {
    const host = hostOf(full);
    // Same host as the API: keep. A private host that is not the API's: use the API origin.
    if (base && host !== hostOf(base) && isPrivateHost(host)) {
      full = full.replace(/^https?:\/\/[^/]+/i, base);
    }
  } else if (base) {
    full = `${base}/${full.replace(/^\/+/, '')}`;
  }
  return encodeUrl(full);
};

/** Chrome fixes spaces / brackets / non-ASCII in a link by itself; the phone's image loader does not */
const encodeUrl = (url: string): string => {
  try {
    return encodeURI(decodeURI(url));
  } catch {
    return url.replace(/ /g, '%20');
  }
};

/**
 * Image source for <Image>. Files served by the API itself (like .../messages/47/file) are
 * private: the browser opens them with its login cookie, the app must send the token.
 */
export const mediaSource = (uri: string): { uri: string; headers?: Record<string, string> } => {
  const base = origin();
  const token = TokenStorage.get();
  if (!base || !token || !uri.startsWith(base)) {
    return { uri };
  }
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  const roleId = getSessionUser()?.role_id;
  if (roleId !== undefined && roleId !== null && roleId !== '') {
    headers['X-Role-Id'] = String(roleId);
  }
  return { uri, headers };
};
