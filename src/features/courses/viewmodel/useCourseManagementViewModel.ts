import { useCallback, useEffect, useMemo, useState } from 'react';

import { filterLabel, filterOptions, FilterDef, StatDef, TabDef, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { iconFor } from '../../dashboard/model/roleMenus';
import { Course } from '../model/course.types';
import { CourseService, MutationResult } from '../service/courseService';

export type CourseTab = string;
export type CourseSheet = 'status' | 'category' | null;

const SEARCH_DEBOUNCE_MS = 350;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Course Management ViewModel: tabs, stats, filters, rows and capabilities all come from the server.
 * Search and filters are sent as query params; row buttons follow each row's `actions`.
 */
export const useCourseManagementViewModel = () => {
  const coursesApi = useApi(CourseService.list);
  const categoriesApi = useApi(CourseService.listCategories);
  const detailApi = useApi(CourseService.detail);
  const studentsApi = useApi(CourseService.students);
  const { execute: loadCourses, data: courseData } = coursesApi;
  const { execute: loadCategories, data: categoryData } = categoriesApi;
  const { execute: loadDetail, data: detail } = detailApi;
  const { execute: loadStudents, data: students } = studentsApi;

  const [tab, setTab] = useState<CourseTab>('courses');
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [sheet, setSheet] = useState<CourseSheet>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [studentsOf, setStudentsOf] = useState<Course | null>(null);

  // Tabs / stats / filters stay on screen while another tab is loading
  const [tabs, setTabs] = useState<TabDef[]>([]);
  const [stats, setStats] = useState<StatDef[]>([]);
  const [filters, setFilters] = useState<FilterDef[]>([]);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(() => {
    if (tab === 'categories') {
      return loadCategories({ search: query });
    }
    return loadCourses({ search: query, status, category, deleted: tab === 'deleted' });
  }, [tab, query, status, category, loadCourses, loadCategories]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (courseData?.tabs) {
      setTabs(courseData.tabs);
    }
    if (courseData?.stats) {
      setStats(courseData.stats);
    }
    if (courseData?.filters) {
      setFilters(courseData.filters);
    }
  }, [courseData]);

  useEffect(() => {
    if (categoryData?.tabs) {
      setTabs(categoryData.tabs);
    }
  }, [categoryData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const changeTab = useCallback((t: CourseTab) => {
    setTab(t);
    setSearch('');
    setQuery('');
  }, []);

  const run = useCallback(
    async (id: string, errorTitle: string, task: () => Promise<MutationResult>) => {
      setBusyId(id);
      try {
        const { message } = await task();
        setViewingId(null);
        AppAlert.show('Done', message, undefined, { tone: 'success' });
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
    (c: Course) =>
      AppAlert.confirm({
        title: 'Approve course?',
        message: `${c.title} will be published and visible to students.`,
        confirmText: 'Approve',
        tone: 'success',
        onConfirm: () => run(c.id, 'Could not approve', () => CourseService.approve(c.id)),
      }),
    [run],
  );

  const onDelete = useCallback(
    (c: Course) =>
      AppAlert.confirm({
        title: 'Delete course?',
        message: `${c.title} (${c.code}) will move to the Deleted tab.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () => run(c.id, 'Could not delete', () => CourseService.remove(c.id)),
      }),
    [run],
  );

  const onRestore = useCallback(
    (c: Course) =>
      AppAlert.confirm({
        title: 'Restore course?',
        message: `${c.title} (${c.code}) will move back to Courses.`,
        confirmText: 'Restore',
        tone: 'success',
        onConfirm: () => run(c.id, 'Could not restore', () => CourseService.restore(c.id)),
      }),
    [run],
  );

  const onView = useCallback(
    (c: Course) => {
      setViewingId(c.id);
      loadDetail(c.id);
    },
    [loadDetail],
  );

  const onStudents = useCallback(
    (c: Course) => {
      setStudentsOf(c);
      loadStudents(c.id);
    },
    [loadStudents],
  );

  const courses = useMemo(() => courseData?.items ?? [], [courseData]);
  const categories = useMemo(() => categoryData?.items ?? [], [categoryData]);

  const onCategories = tab === 'categories';
  const activeApi = onCategories ? categoriesApi : coursesApi;
  const hasData = onCategories ? !!categoryData : !!courseData;

  const viewing = viewingId
    ? detail && detail.id === viewingId
      ? detail
      : courses.find(c => c.id === viewingId) ?? null
    : null;

  return {
    tab,
    setTab: changeTab,
    tabs: tabs.map(t => ({ key: t.key, label: t.label, count: t.count })),
    stats: stats.map(s => ({
      key: s.key,
      Icon: iconFor(s.icon),
      label: s.label,
      value: s.value,
      filled: s.filled,
    })),
    capabilities: courseData?.capabilities ?? {},
    isInitialLoading: activeApi.loading && !hasData && !refreshing,
    listLoading: activeApi.loading && !refreshing,
    errorMessage: !hasData && activeApi.error ? activeApi.error.message : null,
    refreshing,
    onRefresh,
    onRetry: activeApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    // Courses and Deleted share one endpoint: drop stale rows of the other tab while it loads.
    courses: onCategories ? [] : courses.filter(c => (tab === 'deleted') === !!c.deletedOn),
    categories,

    status,
    setStatus,
    statusLabel: filterLabel(filters, 'status', status) || 'Status',
    statusOptions: filterOptions(filters, 'status'),
    hasStatusFilter: filters.some(f => f.key === 'status'),
    category,
    setCategory,
    categoryLabel: filterLabel(filters, 'category', category) || 'Category',
    categoryOptions: filterOptions(filters, 'category'),
    hasCategoryFilter: filters.some(f => f.key === 'category'),
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),

    busyId,
    viewing,
    onView,
    closeView: () => setViewingId(null),
    onApprove,
    onDelete,
    onRestore,

    studentsOf,
    students: students ?? [],
    studentsLoading: studentsApi.loading,
    studentsError: studentsApi.error ? studentsApi.error.message : null,
    onStudents,
    closeStudents: () => setStudentsOf(null),
  };
};
