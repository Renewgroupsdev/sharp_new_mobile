import { Api, ApiEnvelope, cleanParams, ListData, unwrap } from '../../../core/api';
import { Certificate, CertificateStatus } from '../model/certificate.types';

// Paths are relative: the API client adds `{role_id}/` in front.
const CERTIFICATES = 'certificates';

interface RawCertificate {
  id: string;
  student_name: string;
  student_code?: string;
  course?: string;
  score?: number | null;
  attendance?: number | null;
  note?: string | null;
  status: string;
  status_label?: string;
  number?: string | null;
  issued_on?: string | null;
  actions?: string[];
}

const mapCertificate = (r: RawCertificate): Certificate => ({
  id: String(r.id),
  studentName: r.student_name,
  studentCode: r.student_code ?? '',
  course: r.course ?? '',
  score: r.score ?? null,
  attendance: r.attendance ?? null,
  note: r.note ?? '',
  status: r.status as CertificateStatus,
  statusLabel: r.status_label ?? '',
  number: r.number ?? null,
  issuedOn: r.issued_on ?? null,
  actions: r.actions ?? [],
});

export interface CertificateQuery {
  search?: string;
  status?: string;
  course?: string;
}

/** List body from the server: items plus stats, filters, tabs and capabilities */
export type CertificateList = ListData<Certificate> & { total: number };

export interface MutationResult {
  message: string;
}

export interface DownloadResult {
  message: string;
  url: string;
  fileName: string;
}

export const CertificateService = {
  /** signal first, so it works directly with useApi() */
  async list(signal: AbortSignal, query: CertificateQuery = {}): Promise<CertificateList> {
    const res = await Api.get<ApiEnvelope<ListData<RawCertificate>>>(CERTIFICATES, {
      params: cleanParams({
        search: query.search,
        status: query.status,
        course: query.course,
        per_page: 100,
      }),
      signal,
    });
    const data = unwrap(res);
    const items = (data.items ?? []).map(mapCertificate);
    return { ...data, items, total: res.meta?.pagination?.total ?? items.length };
  },

  /** Approve: the server assigns the certificate number and issue date */
  async approve(id: string): Promise<MutationResult> {
    const res = await Api.post<ApiEnvelope<{ item: RawCertificate }>>(`${CERTIFICATES}/${id}/approve`);
    unwrap(res);
    return { message: res.message };
  },

  async reject(id: string, reason = ''): Promise<MutationResult> {
    const res = await Api.post<ApiEnvelope<{ item: RawCertificate }>>(`${CERTIFICATES}/${id}/reject`, {
      reason,
    });
    unwrap(res);
    return { message: res.message };
  },

  /** Cancel an issued certificate */
  async cancel(id: string, reason = ''): Promise<MutationResult> {
    const res = await Api.post<ApiEnvelope<{ item: RawCertificate }>>(`${CERTIFICATES}/${id}/cancel`, {
      reason,
    });
    unwrap(res);
    return { message: res.message };
  },

  async remove(id: string): Promise<MutationResult> {
    const res = await Api.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(`${CERTIFICATES}/${id}`);
    unwrap(res);
    return { message: res.message };
  },

  /** PDF link of an issued certificate */
  async download(id: string): Promise<DownloadResult> {
    const res = await Api.get<ApiEnvelope<{ url: string; file_name: string }>>(`${CERTIFICATES}/${id}/download`);
    const data = unwrap(res);
    return { message: res.message, url: data.url, fileName: data.file_name };
  },
};
