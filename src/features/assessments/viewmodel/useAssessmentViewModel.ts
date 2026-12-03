import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import {
  Assessment,
  AssessmentStatus,
  GroupSummary,
  Question,
  QuestionType,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '../model/assessment.types';
import { AssessmentService } from '../service/assessmentService';

export type AssessmentTab = 'list' | 'groups' | 'bank' | 'settings';
export type AssessmentSheet = 'status' | 'course' | 'group' | 'type' | null;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Assessment ViewModel: List / Groups / Bank tabs (view + delete). Every number
 * (marks, questions per group, groups in use) is worked out from the loaded data.
 */
export const useAssessmentViewModel = () => {
  const assessmentsApi = useApi(AssessmentService.listAssessments);
  const groupsApi = useApi(AssessmentService.listGroups);
  const questionsApi = useApi(AssessmentService.listQuestions);
  const { execute: loadAssessments, data: assessmentData } = assessmentsApi;
  const { execute: loadGroups, data: groupData } = groupsApi;
  const { execute: loadQuestions, data: questionData } = questionsApi;

  const [tab, setTab] = useState<AssessmentTab>('list');
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [groupList, setGroupList] = useState<{ id: string; name: string }[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AssessmentStatus | 'all'>('all');
  const [course, setCourse] = useState('all');
  const [group, setGroup] = useState('all');
  const [type, setType] = useState<QuestionType | 'all'>('all');
  const [sheet, setSheet] = useState<AssessmentSheet>(null);

  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    loadAssessments();
    loadGroups();
    loadQuestions();
  }, [loadAssessments, loadGroups, loadQuestions]);

  useEffect(() => {
    if (assessmentData) {
      setAssessments(assessmentData);
    }
  }, [assessmentData]);
  useEffect(() => {
    if (groupData) {
      setGroupList(groupData);
    }
  }, [groupData]);
  useEffect(() => {
    if (questionData) {
      setQuestions(questionData);
    }
  }, [questionData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadAssessments(), loadGroups(), loadQuestions()]);
    setRefreshing(false);
  }, [loadAssessments, loadGroups, loadQuestions]);

  const changeTab = useCallback((t: AssessmentTab) => {
    setTab(t);
    setSearch('');
  }, []);

  // ---- Derived numbers ----
  const groups = useMemo<GroupSummary[]>(
    () =>
      groupList.map(g => ({
        ...g,
        questions: questions.filter(q => q.groupId === g.id).length,
        marks: questions.filter(q => q.groupId === g.id).reduce((n, q) => n + q.marks, 0),
        usedBy: assessments.filter(a => a.groupIds.includes(g.id)).length,
      })),
    [groupList, questions, assessments],
  );

  /** Total marks of an assessment = marks of every question in its groups */
  const marksOf = useCallback(
    (a: Assessment) =>
      questions.filter(q => a.groupIds.includes(q.groupId)).reduce((n, q) => n + q.marks, 0),
    [questions],
  );
  const questionCountOf = useCallback(
    (a: Assessment) => questions.filter(q => a.groupIds.includes(q.groupId)).length,
    [questions],
  );

  const stats = useMemo(
    () => ({
      total: assessments.length,
      published: assessments.filter(a => a.status === 'published').length,
      draft: assessments.filter(a => a.status === 'draft').length,
      closed: assessments.filter(a => a.status === 'closed').length,
    }),
    [assessments],
  );

  const courses = useMemo(() => Array.from(new Set(assessments.map(a => a.course))).sort(), [assessments]);

  const q = search.trim().toLowerCase();
  const matches = useCallback((fields: string[]) => !q || fields.some(f => f.toLowerCase().includes(q)), [q]);

  const filteredAssessments = useMemo(
    () =>
      assessments.filter(
        a =>
          (status === 'all' || a.status === status) &&
          (course === 'all' || a.course === course) &&
          matches([a.title, a.id, a.course, a.module, a.topic]),
      ),
    [assessments, status, course, matches],
  );
  const filteredGroups = useMemo(() => groups.filter(g => matches([g.name])), [groups, matches]);
  const filteredQuestions = useMemo(
    () =>
      questions.filter(
        qn =>
          (group === 'all' || qn.groupId === group) &&
          (type === 'all' || qn.type === type) &&
          matches([qn.text, groupList.find(g => g.id === qn.groupId)?.name ?? '']),
      ),
    [questions, group, type, matches, groupList],
  );

  const groupName = useCallback(
    (id: string) => groupList.find(g => g.id === id)?.name ?? '—',
    [groupList],
  );

  // ---- Delete ----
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

  const onDeleteAssessment = useCallback(
    (a: Assessment) =>
      AppAlert.confirm({
        title: 'Delete assessment?',
        message: `${a.title} will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(a.id, 'Could not delete', async () => {
            await AssessmentService.removeAssessment(a.id);
            setAssessments(list => list.filter(x => x.id !== a.id));
            setAssessmentId(null);
          }),
      }),
    [run],
  );

  const onDeleteGroup = useCallback(
    (g: GroupSummary) =>
      AppAlert.confirm({
        title: 'Delete question group?',
        message: `${g.name} and its ${g.questions} question${g.questions === 1 ? '' : 's'} will be removed.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(g.id, 'Could not delete', async () => {
            await AssessmentService.removeGroup(g.id);
            setGroupList(list => list.filter(x => x.id !== g.id));
            setQuestions(list => list.filter(x => x.groupId !== g.id));
            setGroupId(null);
          }),
      }),
    [run],
  );

  const onDeleteQuestion = useCallback(
    (qn: Question) =>
      AppAlert.confirm({
        title: 'Delete question?',
        message: `"${qn.text}" will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(qn.id, 'Could not delete', async () => {
            await AssessmentService.removeQuestion(qn.id);
            setQuestions(list => list.filter(x => x.id !== qn.id));
            setQuestionId(null);
          }),
      }),
    [run],
  );

  const loading =
    (assessmentsApi.loading && !assessmentData) ||
    (groupsApi.loading && !groupData) ||
    (questionsApi.loading && !questionData);

  return {
    tab,
    setTab: changeTab,
    stats,
    counts: { list: assessments.length, groups: groups.length, bank: questions.length },
    isInitialLoading: loading && !refreshing,
    errorMessage: !assessmentData && assessmentsApi.error ? assessmentsApi.error.message : null,
    refreshing,
    onRefresh,
    onRetry: assessmentsApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    assessments: filteredAssessments,
    allAssessments: assessments,
    groups: filteredGroups,
    allGroups: groups,
    questions: filteredQuestions,
    allQuestions: questions,
    marksOf,
    questionCountOf,
    groupName,

    status,
    setStatus: (v: string) => setStatus(v as AssessmentStatus | 'all'),
    statusLabel: STATUS_OPTIONS.find(s => s.value === status)?.label ?? 'Status',
    statusOptions: STATUS_OPTIONS,
    course,
    setCourse,
    courseLabel: course === 'all' ? 'All courses' : course,
    courseOptions: [{ value: 'all', label: 'All courses' }, ...courses.map(c => ({ value: c, label: c }))],
    group,
    setGroup,
    groupLabel: group === 'all' ? 'All groups' : groupName(group),
    groupOptions: [{ value: 'all', label: 'All groups' }, ...groupList.map(g => ({ value: g.id, label: g.name }))],
    type,
    setType: (v: string) => setType(v as QuestionType | 'all'),
    typeLabel: TYPE_OPTIONS.find(t => t.value === type)?.label ?? 'Type',
    typeOptions: TYPE_OPTIONS,
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),

    busyId,
    viewingAssessment: assessments.find(a => a.id === assessmentId) ?? null,
    viewingGroup: groups.find(g => g.id === groupId) ?? null,
    viewingQuestion: questions.find(x => x.id === questionId) ?? null,
    onViewAssessment: (a: Assessment) => setAssessmentId(a.id),
    onViewGroup: (g: GroupSummary) => setGroupId(g.id),
    onViewQuestion: (x: Question) => setQuestionId(x.id),
    closeAssessment: () => setAssessmentId(null),
    closeGroup: () => setGroupId(null),
    closeQuestion: () => setQuestionId(null),
    onDeleteAssessment,
    onDeleteGroup,
    onDeleteQuestion,
  };
};
