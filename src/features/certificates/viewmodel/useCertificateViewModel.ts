import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { Certificate, CertificateStatus, STATUS_OPTIONS } from '../model/certificate.types';
import { CertificateService } from '../service/certificateService';

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Certificate ViewModel: list, search + filters, stats and the actions.
 *   Pending -> preview, approve, reject, delete
 *   Issued  -> view, download, cancel
 */
export const useCertificateViewModel = () => {
  const listApi = useApi(CertificateService.list);
  const { execute, data, loading, error } = listApi;

  const [items, setItems] = useState<Certificate[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CertificateStatus | 'all'>('all');
  const [course, setCourse] = useState('all');
  const [sheet, setSheet] = useState<'status' | 'course' | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    execute();
  }, [execute]);

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await execute();
    setRefreshing(false);
  }, [execute]);

  const courses = useMemo(() => Array.from(new Set(items.map(c => c.course))).sort(), [items]);

  const stats = useMemo(
    () => ({
      total: items.length,
      pending: items.filter(c => c.status === 'pending').length,
      issued: items.filter(c => c.status === 'issued').length,
      cancelled: items.filter(c => c.status === 'cancelled' || c.status === 'rejected').length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(c => {
      if (status !== 'all' && c.status !== status) {
        return false;
      }
      if (course !== 'all' && c.course !== course) {
        return false;
      }
      return !q || [c.studentName, c.studentCode, c.course, c.number ?? ''].some(f => f.toLowerCase().includes(q));
    });
  }, [items, search, status, course]);

  const hasFilters = search.trim() !== '' || status !== 'all' || course !== 'all';
  const clearFilters = useCallback(() => {
    setSearch('');
    setStatus('all');
    setCourse('all');
  }, []);

  /** Run an action on one certificate with a busy spinner and error alert */
  const run = useCallback(async (id: string, errorTitle: string, task: () => Promise<void>) => {
    setBusyId(id);
    try {
      await task();
    } catch (e) {
      showError(errorTitle, e);
    } finally {
      setBusyId(null);
    }
  }, []);

  const replace = (updated: Certificate) =>
    setItems(list => list.map(x => (x.id === updated.id ? updated : x)));

  const onApprove = useCallback(
    (c: Certificate) =>
      AppAlert.confirm({
        title: 'Approve certificate?',
        message: `${c.studentName} will receive a ${c.course} certificate.`,
        confirmText: 'Approve',
        tone: 'success',
        onConfirm: () =>
          run(c.id, 'Could not approve', async () => {
            replace(await CertificateService.approve(c.id));
            setPreviewId(null);
          }),
      }),
    [run],
  );

  const onReject = useCallback(
    (c: Certificate) =>
      AppAlert.confirm({
        title: 'Reject certificate?',
        message: `${c.studentName}'s ${c.course} certificate will be rejected.`,
        confirmText: 'Reject',
        destructive: true,
        onConfirm: () =>
          run(c.id, 'Could not reject', async () => {
            replace(await CertificateService.reject(c.id));
            setPreviewId(null);
          }),
      }),
    [run],
  );

  const onCancel = useCallback(
    (c: Certificate) =>
      AppAlert.confirm({
        title: 'Cancel certificate?',
        message: `${c.number ?? 'This certificate'} will no longer be valid.`,
        confirmText: 'Cancel certificate',
        cancelText: 'Keep',
        destructive: true,
        onConfirm: () =>
          run(c.id, 'Could not cancel', async () => {
            replace(await CertificateService.cancel(c.id));
            setPreviewId(null);
          }),
      }),
    [run],
  );

  const onDelete = useCallback(
    (c: Certificate) =>
      AppAlert.confirm({
        title: 'Delete certificate?',
        message: `${c.studentName}'s ${c.course} request will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(c.id, 'Could not delete', async () => {
            await CertificateService.remove(c.id);
            setItems(list => list.filter(x => x.id !== c.id));
            setPreviewId(null);
          }),
      }),
    [run],
  );

  const onDownload = useCallback(
    (c: Certificate) =>
      run(c.id, 'Could not download', async () => {
        const { fileName } = await CertificateService.download(c.id);
        AppAlert.show('Download ready', `${fileName} is ready.`, undefined, { tone: 'success' });
      }),
    [run],
  );

  return {
    certificates: filtered,
    totalCount: items.length,
    stats,
    isInitialLoading: loading && !data && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    onRetry: listApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    status,
    setStatus: (v: string) => setStatus(v as CertificateStatus | 'all'),
    statusLabel: STATUS_OPTIONS.find(s => s.value === status)?.label ?? 'Status',
    statusOptions: STATUS_OPTIONS,
    course,
    setCourse,
    courseLabel: course === 'all' ? 'All courses' : course,
    courseOptions: [{ value: 'all', label: 'All courses' }, ...courses.map(c => ({ value: c, label: c }))],
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    hasFilters,
    clearFilters,

    busyId,
    preview: items.find(c => c.id === previewId) ?? null,
    onPreview: (c: Certificate) => setPreviewId(c.id),
    closePreview: () => setPreviewId(null),
    onApprove,
    onReject,
    onCancel,
    onDelete,
    onDownload,
  };
};
