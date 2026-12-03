import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import { Course, CourseStatus, lessonCount, STATUS_OPTIONS } from '../model/course.types';
import { CourseService } from '../service/courseService';

export type CourseTab = 'courses' | 'categories' | 'deleted';
export type CourseSheet = 'status' | 'category' | null;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Course Management ViewModel: Courses / Categories / Deleted tabs.
 * Courses can be viewed, approved (draft -> published) and deleted (moved to Deleted).
 */
export const useCourseManagementViewModel = () => {
  const coursesApi = useApi(CourseService.list);
  const categoriesApi = useApi(CourseService.listCategories);
  const { execute: loadCourses, data: courseData } = coursesApi;
  const { execute: loadCategories, data: categories } = categoriesApi;

  const [tab, setTab] = useState<CourseTab>('courses');
  const [items, setItems] = useState<Course[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CourseStatus | 'all'>('all');
  const [category, setCategory] = useState('all');
  const [sheet, setSheet] = useState<CourseSheet>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [studentsOfId, setStudentsOfId] = useState<string | null>(null);

  useEffect(() => {
    loadCourses();
    loadCategories();
  }, [loadCourses, loadCategories]);

  useEffect(() => {
    if (courseData) {
      setItems(courseData);
    }
  }, [courseData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadCourses(), loadCategories()]);
    setRefreshing(false);
  }, [loadCourses, loadCategories]);

  const live = useMemo(() => items.filter(c => !c.deletedOn), [items]);
  const deleted = useMemo(() => items.filter(c => !!c.deletedOn), [items]);

  const stats = useMemo(
    () => ({
      courses: live.length,
      published: live.filter(c => c.status === 'published').length,
      categories: categories?.length ?? 0,
      lessons: live.reduce((n, c) => n + lessonCount(c), 0),
    }),
    [live, categories],
  );

  const categoryNames = useMemo(() => Array.from(new Set(live.map(c => c.category))).sort(), [live]);

  const q = search.trim().toLowerCase();
  const matches = useCallback(
    (fields: string[]) => !q || fields.some(f => f.toLowerCase().includes(q)),
    [q],
  );

  const filteredCourses = useMemo(
    () =>
      live.filter(
        c =>
          (status === 'all' || c.status === status) &&
          (category === 'all' || c.category === category) &&
          matches([c.title, c.code, c.category, ...c.mentors]),
      ),
    [live, status, category, matches],
  );
  const filteredDeleted = useMemo(
    () => deleted.filter(c => matches([c.title, c.code, c.category])),
    [deleted, matches],
  );
  const filteredCategories = useMemo(
    () => (categories ?? []).filter(c => matches([c.name, c.description])),
    [categories, matches],
  );

  const changeTab = useCallback((t: CourseTab) => {
    setTab(t);
    setSearch('');
  }, []);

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

  const onApprove = useCallback(
    (c: Course) =>
      AppAlert.confirm({
        title: 'Approve course?',
        message: `${c.title} will be published and visible to students.`,
        confirmText: 'Approve',
        tone: 'success',
        onConfirm: () =>
          run(c.id, 'Could not approve', async () => {
            const updated = await CourseService.approve(c.id);
            setItems(list => list.map(x => (x.id === updated.id ? updated : x)));
            setViewingId(null);
          }),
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
        onConfirm: () =>
          run(c.id, 'Could not delete', async () => {
            const updated = await CourseService.remove(c.id);
            setItems(list => list.map(x => (x.id === updated.id ? updated : x)));
            setViewingId(null);
          }),
      }),
    [run],
  );

  const loading = (coursesApi.loading && !courseData && !refreshing) || (categoriesApi.loading && !categories && !refreshing);

  return {
    tab,
    setTab: changeTab,
    stats,
    counts: { courses: live.length, categories: categories?.length ?? 0, deleted: deleted.length },
    isInitialLoading: loading,
    errorMessage: !courseData && coursesApi.error ? coursesApi.error.message : null,
    refreshing,
    onRefresh,
    onRetry: coursesApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    courses: filteredCourses,
    deleted: filteredDeleted,
    categories: filteredCategories,

    status,
    setStatus: (v: string) => setStatus(v as CourseStatus | 'all'),
    statusLabel: STATUS_OPTIONS.find(s => s.value === status)?.label ?? 'Status',
    statusOptions: STATUS_OPTIONS,
    category,
    setCategory,
    categoryLabel: category === 'all' ? 'All categories' : category,
    categoryOptions: [
      { value: 'all', label: 'All categories' },
      ...categoryNames.map(c => ({ value: c, label: c })),
    ],
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),

    busyId,
    viewing: items.find(c => c.id === viewingId) ?? null,
    onView: (c: Course) => setViewingId(c.id),
    closeView: () => setViewingId(null),
    onApprove,
    onDelete,

    studentsOf: items.find(c => c.id === studentsOfId) ?? null,
    onStudents: (c: Course) => setStudentsOfId(c.id),
    closeStudents: () => setStudentsOfId(null),
  };
};
