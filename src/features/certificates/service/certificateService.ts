import { ApiError } from '../../../core/api';
import { todayISO } from '../../../core/utils/dateUtils';
import { Certificate } from '../model/certificate.types';

/**
 * true  = sample data kept in memory (no certificate API yet)
 * false = real API. Replace each mock branch below with an Api call, e.g.
 *           list      -> Api.get(ENDPOINTS.CERTIFICATES)
 *           approve   -> Api.post(`${ENDPOINTS.CERTIFICATES}/${id}/approve`)
 *           reject    -> Api.post(`${ENDPOINTS.CERTIFICATES}/${id}/reject`)
 *           cancel    -> Api.post(`${ENDPOINTS.CERTIFICATES}/${id}/cancel`)
 *           remove    -> Api.delete(`${ENDPOINTS.CERTIFICATES}/${id}`)
 *           download  -> Api.get(`${ENDPOINTS.CERTIFICATES}/${id}/download`)  (PDF link / file)
 *         and map the server's fields to `Certificate`. Screens and view models stay unchanged.
 */
const USE_MOCK = true;

const seed = (
  id: string,
  studentName: string,
  studentCode: string,
  course: string,
  score: number | null,
  attendance: number | null,
  note: string,
  status: Certificate['status'],
  number: string | null,
  issuedOn: string | null,
): Certificate => ({
  id,
  studentName,
  studentCode,
  course,
  score,
  attendance,
  note,
  status,
  number,
  issuedOn,
});

let certificates: Certificate[] = [
  seed('c1', 'Priya R', 'SH2026/FCM/0412', 'Communication Skills', 100, 25, 'below min attendance', 'pending', null, null),
  seed('c2', 'Arun Kumar', 'SH2026/TCM/0405', 'Communication Skills', 82, 94, '', 'pending', null, null),
  seed('c3', 'Keerthana V', 'SH2026/FCM/0422', 'Leadership Basics', null, 5, 'override', 'issued', 'SHARP-2026-00018', '2026-11-27'),
  seed('c4', 'Mohammed Rafi', 'SH2026/AMC/0431', 'Leadership Basics', 76, 88, '', 'issued', 'SHARP-2026-00019', '2026-11-29'),
  seed('c5', 'Divya Bharathi', 'SH2026/LDC/0418', 'Digital Literacy', 41, 90, 'below min score', 'rejected', null, null),
  seed('c6', 'Karthik S', 'SH2026/MKU/0440', 'Digital Literacy', 68, 80, '', 'cancelled', null, null),
];
let nextNumber = 20;

const delay = <T>(value: () => T, signal?: AbortSignal, ms = 400) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        resolve(value());
      } catch (e) {
        reject(e);
      }
    }, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new ApiError('cancelled', 'Request cancelled.'));
    });
  });

const notReady = () => new ApiError('unknown', 'Certificate API is not configured yet.');

const change = (id: string, patch: (c: Certificate) => Certificate) => {
  const found = certificates.find(c => c.id === id);
  if (!found) {
    throw new ApiError('client', 'Certificate not found.', 404);
  }
  const updated = patch(found);
  certificates = certificates.map(c => (c.id === id ? updated : c));
  return updated;
};

export const CertificateService = {
  /** signal first, so it works directly with useApi() */
  list(signal?: AbortSignal): Promise<Certificate[]> {
    return USE_MOCK ? delay(() => [...certificates], signal, 600) : Promise.reject(notReady());
  },

  /** Approve: assigns the certificate number and issue date */
  approve(id: string): Promise<Certificate> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() =>
      change(id, c => ({
        ...c,
        status: 'issued',
        number: `SHARP-2026-${String(nextNumber++).padStart(5, '0')}`,
        issuedOn: todayISO(),
      })),
    );
  },

  reject(id: string): Promise<Certificate> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => change(id, c => ({ ...c, status: 'rejected' })));
  },

  /** Cancel an issued certificate */
  cancel(id: string): Promise<Certificate> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => change(id, c => ({ ...c, status: 'cancelled' })));
  },

  remove(id: string): Promise<void> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      change(id, c => c);
      certificates = certificates.filter(c => c.id !== id);
    }, undefined, 300);
  },

  /** Mock: pretends to prepare the PDF. Real API: return the file URL, then open / save it. */
  download(id: string): Promise<{ fileName: string }> {
    if (!USE_MOCK) {
      return Promise.reject(notReady());
    }
    return delay(() => {
      const c = change(id, x => x);
      return { fileName: `${c.number ?? c.id}.pdf` };
    }, undefined, 700);
  },
};
