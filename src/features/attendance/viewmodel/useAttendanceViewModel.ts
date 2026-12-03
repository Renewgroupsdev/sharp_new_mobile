import { useCallback, useEffect, useMemo, useState } from 'react';

import { TabDef, fieldErrors, filterLabel, filterOptions, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { todayISO } from '../../../core/utils/dateUtils';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import {
  AttendanceQuery,
  AttendanceReport,
  MarkValue,
  UnmarkedStudent,
  canMark,
} from '../model/attendance.types';
import { AttendanceService } from '../service/attendanceService';

export type AttendanceTab = 'reports' | 'manual';
type Scope = AttendanceTab;
/** What the mark sheet is open for */
export type MarkTarget =
  | { kind: 'single'; student: UnmarkedStudent }
  | { kind: 'bulk'; count: number }
  | null;

const SEARCH_DELAY = 350;

/** First field error ("remark: ...") if the server sent one, else its message */
const errorText = (e: unknown) =>
  Object.values(fieldErrors(e)).find(Boolean) || toApiError(e).message;

const showError = (title: string, e: unknown) => AppAlert.show(title, errorText(e));

const useDebounced = (value: string) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), SEARCH_DELAY);
    return () => clearTimeout(t);
  }, [value]);
  return debounced;
};

/**
 * Attendance ViewModel: staff review student reports (Reports tab) and mark
 * attendance for students who did not report (Manual tab, single or bulk).
 * Stats, filters, tabs, row buttons, staff list and quick reasons all come from the server.
 */
export const useAttendanceViewModel = () => {
  const reportsApi = useApi(AttendanceService.listReports);
  const unmarkedApi = useApi(AttendanceService.listUnmarked);
  const actorsApi = useApi(AttendanceService.listActors);
  const reasonsApi = useApi(AttendanceService.listReasons);
  const { execute: loadReports, data: reportList } = reportsApi;
  const { execute: loadUnmarked, data: unmarkedList } = unmarkedApi;
  const { execute: loadActors, data: actorData } = actorsApi;
  const { execute: loadReasons, data: reasons } = reasonsApi;

  const [tab, setTab] = useState<AttendanceTab>('reports');
  const [refreshing, setRefreshing] = useState(false);
  const [sheet, setSheet] = useState<{ scope: Scope; key: string } | null>(null);

  // ---- Reports tab ----
  const [search, setSearch] = useState('');
  const [reportFilters, setReportFilters] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // ---- Manual tab ----
  const [date, setDate] = useState(todayISO());
  const [dateSheet, setDateSheet] = useState(false);
  const [manualSearch, setManualSearch] = useState('');
  const [manualFilters, setManualFilters] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [actorId, setActorId] = useState('');
  const [actorSheet, setActorSheet] = useState(false);
  const [markTarget, setMarkTarget] = useState<MarkTarget>(null);
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebounced(search);
  const debouncedManualSearch = useDebounced(manualSearch);

  const reportQuery = useMemo<AttendanceQuery>(
    () => ({ search: debouncedSearch, filters: reportFilters }),
    [debouncedSearch, reportFilters],
  );
  const manualQuery = useMemo<AttendanceQuery>(
    () => ({ search: debouncedManualSearch, filters: manualFilters }),
    [debouncedManualSearch, manualFilters],
  );

  useEffect(() => {
    loadActors();
    loadReasons();
  }, [loadActors, loadReasons]);

  // Default "Acting as" comes from the server
  useEffect(() => {
    if (actorData && !actorId) {
      setActorId(actorData.defaultId);
    }
  }, [actorData, actorId]);

  const reloadReports = useCallback(() => loadReports(reportQuery), [loadReports, reportQuery]);
  const reloadUnmarked = useCallback(() => loadUnmarked(date, manualQuery), [loadUnmarked, date, manualQuery]);

  useEffect(() => {
    reloadReports();
  }, [reloadReports]);

  useEffect(() => {
    setSelected([]);
    reloadUnmarked();
  }, [reloadUnmarked]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([reloadReports(), reloadUnmarked()]);
    setRefreshing(false);
  }, [reloadReports, reloadUnmarked]);

  // ---- Filters (server built) ----
  const reportFilterDefs = reportList?.filters ?? [];
  const manualFilterDefs = (unmarkedList?.filters ?? []).filter(f => f.key !== 'date');

  const buttons = (defs: typeof reportFilterDefs, values: Record<string, string>) =>
    defs.map(f => {
      const value = values[f.key] ?? 'all';
      return { key: f.key, icon: f.icon, label: filterLabel(defs, f.key, value), active: value !== 'all' };
    });

  const setFilter = useCallback((scope: Scope, key: string, value: string) => {
    (scope === 'reports' ? setReportFilters : setManualFilters)(v => ({ ...v, [key]: value }));
  }, []);

  const sheetDefs = sheet?.scope === 'manual' ? manualFilterDefs : reportFilterDefs;
  const sheetValues = sheet?.scope === 'manual' ? manualFilters : reportFilters;
  const sheetDef = sheet ? sheetDefs.find(f => f.key === sheet.key) : undefined;

  // ---- Tabs ----
  const tabDefs: TabDef[] = reportList?.tabs.length ? reportList.tabs : unmarkedList?.tabs ?? [];
  const tabs = tabDefs
    .filter(t => t.key === 'reports' || t.key === 'manual')
    .map(t => ({ key: t.key as AttendanceTab, label: t.label, count: t.count }));

  // ---- Mutations ----
  const markReport = useCallback(
    async (r: AttendanceReport, value: MarkValue) => {
      setBusyId(r.id);
      try {
        const res = await AttendanceService.markReport(r.id, value, actorId);
        AppAlert.show('Attendance saved', res.message, undefined, { tone: 'success' });
        await loadReports(reportQuery);
      } catch (e) {
        showError('Could not mark', e);
      } finally {
        setBusyId(null);
      }
    },
    [actorId, loadReports, reportQuery],
  );

  const students = useMemo(() => unmarkedList?.items ?? [], [unmarkedList]);

  const toggleSelect = useCallback(
    (id: string) => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id])),
    [],
  );
  const allSelected = students.length > 0 && students.every(s => selected.includes(s.id));
  const toggleAll = useCallback(
    () => setSelected(allSelected ? [] : students.map(s => s.id)),
    [allSelected, students],
  );

  const submitMark = useCallback(
    async (value: MarkValue, remark: string) => {
      if (!markTarget) {
        return;
      }
      const ids = markTarget.kind === 'single' ? [markTarget.student.id] : selected;
      setSaving(true);
      try {
        const res = await AttendanceService.markManual(ids, date, value, remark, actorId);
        setMarkTarget(null);
        setSelected([]);
        AppAlert.show('Attendance saved', res.message, undefined, { tone: 'success' });
        reloadUnmarked();
        reloadReports();
      } catch (e) {
        showError('Could not save', e);
      } finally {
        setSaving(false);
      }
    },
    [markTarget, selected, date, actorId, reloadUnmarked, reloadReports],
  );

  const markAllowed: MarkValue[] =
    markTarget?.kind === 'single'
      ? (['present', 'absent'] as MarkValue[]).filter(v => canMark(markTarget.student.actions, v))
      : ['present', 'absent'];

  const reportsLoading = reportsApi.loading && !reportList && !refreshing;
  const manualLoading = unmarkedApi.loading && !unmarkedList && !refreshing;
  const caps = unmarkedList?.capabilities ?? reportList?.capabilities ?? {};

  return {
    tab,
    setTab,
    tabs,
    refreshing,
    onRefresh,
    onBack: NavigationService.goBack,

    // shared (hero numbers come from the reports response)
    stats: reportList?.stats ?? [],
    canBulkMark: caps.bulk_mark === true,

    // filter sheet
    openFilterSheet: (scope: Scope, key: string) => setSheet({ scope, key }),
    closeFilterSheet: () => setSheet(null),
    filterSheetOpen: sheet !== null,
    filterSheetTitle: sheetDef ? `Select ${sheetDef.label.toLowerCase()}` : '',
    filterSheetOptions: sheet ? filterOptions(sheetDefs, sheet.key) : [],
    filterSheetValue: sheet ? sheetValues[sheet.key] ?? 'all' : 'all',
    onFilterSheetChange: (v: string) => sheet && setFilter(sheet.scope, sheet.key, v),

    // reports
    reports: reportList?.items ?? [],
    reportsLoading,
    reportsError: !reportList && reportsApi.error ? reportsApi.error.message : null,
    retryReports: reportsApi.retry,
    search,
    setSearch,
    /** options of the server's "status" filter, shown as chips */
    statusOptions: filterOptions(reportFilterDefs, 'status'),
    status: reportFilters.status ?? 'all',
    setStatus: (v: string) => setFilter('reports', 'status', v),
    reportFilterButtons: buttons(
      reportFilterDefs.filter(f => f.key !== 'status'),
      reportFilters,
    ),
    busyId,
    markReport,

    // manual
    actorId,
    setActorId,
    actorSheet,
    setActorSheet,
    actorLabel: actorData?.items.find(a => a.id === actorId)?.label ?? 'Select staff',
    actorOptions: (actorData?.items ?? []).map(a => ({ value: a.id, label: a.label })),
    reasons: reasons ?? [],
    date,
    setDate,
    dateSheet,
    setDateSheet,
    students,
    totalUnmarked: students.length,
    manualLoading,
    manualError: !unmarkedList && unmarkedApi.error ? unmarkedApi.error.message : null,
    retryManual: unmarkedApi.retry,
    manualSearch,
    setManualSearch,
    manualFilterButtons: buttons(manualFilterDefs, manualFilters),
    selected,
    toggleSelect,
    allSelected,
    toggleAll,
    clearSelection: () => setSelected([]),
    markTarget,
    markAllowed,
    openMarkOne: (student: UnmarkedStudent) => setMarkTarget({ kind: 'single', student }),
    openMarkBulk: () => setMarkTarget({ kind: 'bulk', count: selected.length }),
    closeMark: () => setMarkTarget(null),
    submitMark,
    saving,
  };
};
