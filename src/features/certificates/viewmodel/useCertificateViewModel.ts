import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';

import { filterLabel, filterOptions, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { Certificate } from '../model/certificate.types';
import { CertificateService, MutationResult } from '../service/certificateService';

const SEARCH_DEBOUNCE_MS = 350;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);
const showDone = (message: string) => AppAlert.show('Done', message, undefined, { tone: 'success' });

/**
 * Certificate ViewModel. Stats, filters, rows and capabilities come from the server;
 * search and filters are sent as query params; row buttons follow each row's `actions`.
 */
export const useCertificateViewModel = () => {
  const listApi = useApi(CertificateService.list);
  const { execute, data, loading, error } = listApi;

  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [course, setCourse] = useState('all');
  const [sheet, setSheet] = useState<'status' | 'course' | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(() => execute({ search: query, status, course }), [execute, query, status, course]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const items = useMemo(() => data?.items ?? [], [data]);

  const hasFilters = query !== '' || status !== 'all' || course !== 'all';
  const clearFilters = useCallback(() => {
    setSearch('');
    setQuery('');
    setStatus('all');
    setCourse('all');
  }, []);

  /** Run an action on one certificate: spinner, success alert with the server message, reload */
  const run = useCallback(
    async (id: string, errorTitle: string, task: () => Promise<MutationResult>) => {
      setBusyId(id);
      try {
        const { message } = await task();
        setPreviewId(null);
        showDone(message);
        await load();
      } catch (e) {
        showError(errorTitle, e);
      } finally {
        setBusyId(null);
      }
    },
    [load],
  );

  const onApprove = useCallback(
    (c: Certificate) =>
      AppAlert.confirm({
        title: 'Approve certificate?',
        message: `${c.studentName} will receive a ${c.course} certificate.`,
        confirmText: 'Approve',
        tone: 'success',
        onConfirm: () => run(c.id, 'Could not approve', () => CertificateService.approve(c.id)),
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
        onConfirm: () => run(c.id, 'Could not reject', () => CertificateService.reject(c.id)),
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
        onConfirm: () => run(c.id, 'Could not cancel', () => CertificateService.cancel(c.id)),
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
        onConfirm: () => run(c.id, 'Could not delete', () => CertificateService.remove(c.id)),
      }),
    [run],
  );

  const onDownload = useCallback(
    async (c: Certificate) => {
      setBusyId(c.id);
      try {
        const { message, url, fileName } = await CertificateService.download(c.id);
        AppAlert.show('Download ready', message || `${fileName} is ready.`, undefined, { tone: 'success' });
        if (url) {
          Linking.openURL(url).catch(() => undefined);
        }
      } catch (e) {
        showError('Could not download', e);
      } finally {
        setBusyId(null);
      }
    },
    [],
  );

  return {
    certificates: items,
    total: data?.total ?? items.length,
    stats: data?.stats ?? [],
    capabilities: data?.capabilities ?? {},
    isInitialLoading: loading && !data && !refreshing,
    listLoading: loading && !refreshing,
    errorMessage: !data && error ? error.message : null,
    refreshing,
    onRefresh,
    onRetry: listApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    status,
    setStatus,
    statusLabel: filterLabel(data?.filters, 'status', status) || 'Status',
    statusOptions: filterOptions(data?.filters, 'status'),
    hasStatusFilter: !!data?.filters?.some(f => f.key === 'status'),
    course,
    setCourse,
    courseLabel: filterLabel(data?.filters, 'course', course) || 'Course',
    courseOptions: filterOptions(data?.filters, 'course'),
    hasCourseFilter: !!data?.filters?.some(f => f.key === 'course'),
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
