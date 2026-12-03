import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { todayISO } from '../../../core/utils/dateUtils';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import {
  actorLabel,
  AttendanceReport,
  AttendanceStatus,
  MarkValue,
  UnmarkedStudent,
} from '../model/attendance.types';
import { AttendanceService } from '../service/attendanceService';

export type AttendanceTab = 'reports' | 'manual';
/** What the mark sheet is open for */
export type MarkTarget =
  | { kind: 'single'; student: UnmarkedStudent }
  | { kind: 'bulk'; count: number }
  | null;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Attendance ViewModel: staff review student reports (Reports tab) and mark
 * attendance for students who did not report (Manual tab, single or bulk).
 */
export const useAttendanceViewModel = () => {
  const reportsApi = useApi(AttendanceService.listReports);
  const unmarkedApi = useApi(AttendanceService.listUnmarked);
  const actorsApi = useApi(AttendanceService.listActors);
  const { execute: loadActors, data: actors } = actorsApi;
  const { execute: loadReports, data: reportData } = reportsApi;
  const { execute: loadUnmarked, data: unmarkedData } = unmarkedApi;

  const [tab, setTab] = useState<AttendanceTab>('reports');
  const [refreshing, setRefreshing] = useState(false);

  // Local copies so marking updates the screen instantly
  const [reports, setReports] = useState<AttendanceReport[]>([]);
  const [unmarked, setUnmarked] = useState<UnmarkedStudent[]>([]);

  // ---- Reports tab ----
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AttendanceStatus | 'all'>('all');
  const [batch, setBatch] = useState('all');
  const [batchSheet, setBatchSheet] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // ---- Manual tab ----
  const [date, setDate] = useState(todayISO());
  const [dateSheet, setDateSheet] = useState(false);
  const [manualSearch, setManualSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [actorId, setActorId] = useState('');
  const [actorSheet, setActorSheet] = useState(false);
  const [markTarget, setMarkTarget] = useState<MarkTarget>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadReports();
    loadActors();
  }, [loadReports, loadActors]);

  // Default "Acting as" = first staff member in the list
  useEffect(() => {
    if (actors && actors.length > 0 && !actorId) {
      setActorId(actors[0].id);
    }
  }, [actors, actorId]);

  useEffect(() => {
    setSelected([]);
    loadUnmarked(date);
  }, [loadUnmarked, date]);

  useEffect(() => {
    if (reportData) {
      setReports(reportData);
    }
  }, [reportData]);

  useEffect(() => {
    if (unmarkedData) {
      setUnmarked(unmarkedData);
    }
  }, [unmarkedData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadReports(), loadUnmarked(date)]);
    setRefreshing(false);
  }, [loadReports, loadUnmarked, date]);

  // ---- Reports: stats + filtered list ----
  const today = todayISO();
  const stats = useMemo(() => {
    const t = reports.filter(r => r.date === today);
    return {
      reports: t.length,
      pending: t.filter(r => r.status === 'pending').length,
      present: t.filter(r => r.status === 'present').length,
      absent: t.filter(r => r.status === 'absent').length,
    };
  }, [reports, today]);

  const batches = useMemo(() => Array.from(new Set(reports.map(r => r.batch))).sort(), [reports]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter(r => {
      if (status !== 'all' && r.status !== status) {
        return false;
      }
      if (batch !== 'all' && r.batch !== batch) {
        return false;
      }
      return !q || [r.name, r.code, r.college].some(f => f.toLowerCase().includes(q));
    });
  }, [reports, search, status, batch]);

  const markReport = useCallback(
    async (r: AttendanceReport, value: MarkValue) => {
    setBusyId(r.id);
    try {
      const updated = await AttendanceService.markReport(r.id, value, actorId);
      setReports(list => list.map(x => (x.id === updated.id ? updated : x)));
    } catch (e) {
      showError('Could not mark', e);
    } finally {
      setBusyId(null);
    }
    },
    [actorId],
  );

  // ---- Manual: filtered list + selection ----
  const manualFiltered = useMemo(() => {
    const q = manualSearch.trim().toLowerCase();
    return q
      ? unmarked.filter(s => [s.name, s.code, s.college, s.batch].some(f => f.toLowerCase().includes(q)))
      : unmarked;
  }, [unmarked, manualSearch]);

  const toggleSelect = useCallback(
    (id: string) => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id])),
    [],
  );
  const allSelected = manualFiltered.length > 0 && manualFiltered.every(s => selected.includes(s.id));
  const toggleAll = useCallback(
    () => setSelected(allSelected ? [] : manualFiltered.map(s => s.id)),
    [allSelected, manualFiltered],
  );

  const submitMark = useCallback(
    async (value: MarkValue, remark: string) => {
      if (!markTarget) {
        return;
      }
      const ids = markTarget.kind === 'single' ? [markTarget.student.id] : selected;
      setSaving(true);
      try {
        await AttendanceService.markManual(ids, date, value, remark, actorId);
        setUnmarked(list => list.filter(s => !ids.includes(s.id)));
        setSelected(sel => sel.filter(id => !ids.includes(id)));
        setMarkTarget(null);
        loadReports();
        AppAlert.show(
          'Attendance saved',
          `${ids.length} student${ids.length > 1 ? 's' : ''} marked ${value}.`,
          undefined,
          { tone: 'success' },
        );
      } catch (e) {
        showError('Could not save', e);
      } finally {
        setSaving(false);
      }
    },
    [markTarget, selected, date, loadReports, actorId],
  );

  const reportsLoading = reportsApi.loading && !reportData && !refreshing;
  const manualLoading = unmarkedApi.loading && !unmarkedData && !refreshing;

  return {
    tab,
    setTab,
    refreshing,
    onRefresh,
    onBack: NavigationService.goBack,

    // reports
    stats,
    reports: filtered,
    reportsLoading,
    reportsError: !reportData && reportsApi.error ? reportsApi.error.message : null,
    retryReports: reportsApi.retry,
    search,
    setSearch,
    status,
    setStatus,
    batch,
    setBatch,
    batchLabel: batch === 'all' ? 'All batches' : batch,
    batchOptions: [{ value: 'all', label: 'All batches' }, ...batches.map(b => ({ value: b, label: b }))],
    batchSheet,
    setBatchSheet,
    busyId,
    markReport,

    // manual
    actorId,
    setActorId,
    actorSheet,
    setActorSheet,
    actorLabel: (actors ?? []).map(actorLabel)[(actors ?? []).findIndex(a => a.id === actorId)] ?? 'Select staff',
    actorOptions: (actors ?? []).map(a => ({ value: a.id, label: actorLabel(a) })),
    date,
    setDate,
    dateSheet,
    setDateSheet,
    students: manualFiltered,
    totalUnmarked: unmarked.length,
    manualLoading,
    manualError: !unmarkedData && unmarkedApi.error ? unmarkedApi.error.message : null,
    retryManual: unmarkedApi.retry,
    manualSearch,
    setManualSearch,
    selected,
    toggleSelect,
    allSelected,
    toggleAll,
    clearSelection: () => setSelected([]),
    markTarget,
    openMarkOne: (student: UnmarkedStudent) => setMarkTarget({ kind: 'single', student }),
    openMarkBulk: () => setMarkTarget({ kind: 'bulk', count: selected.length }),
    closeMark: () => setMarkTarget(null),
    submitMark,
    saving,
  };
};
