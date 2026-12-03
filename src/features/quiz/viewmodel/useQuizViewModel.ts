import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import {
  Quiz,
  QuizStatus,
  GroupSummary,
  Question,
  QuestionType,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '../model/quiz.types';
import { QuizService } from '../service/quizService';

export type QuizTab = 'list' | 'groups' | 'bank' | 'settings';
export type QuizSheet = 'status' | 'course' | 'group' | 'type' | null;

const showError = (title: string, e: unknown) => AppAlert.show(title, toApiError(e).message);

/**
 * Quiz ViewModel: List / Groups / Bank tabs (view + delete). Every number
 * (marks, questions per group, groups in use) is worked out from the loaded data.
 */
export const useQuizViewModel = () => {
  const quizzesApi = useApi(QuizService.listQuizzes);
  const groupsApi = useApi(QuizService.listGroups);
  const questionsApi = useApi(QuizService.listQuestions);
  const { execute: loadQuizzes, data: quizData } = quizzesApi;
  const { execute: loadGroups, data: groupData } = groupsApi;
  const { execute: loadQuestions, data: questionData } = questionsApi;

  const [tab, setTab] = useState<QuizTab>('list');
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [groupList, setGroupList] = useState<{ id: string; name: string }[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<QuizStatus | 'all'>('all');
  const [course, setCourse] = useState('all');
  const [group, setGroup] = useState('all');
  const [type, setType] = useState<QuestionType | 'all'>('all');
  const [sheet, setSheet] = useState<QuizSheet>(null);

  const [quizId, setQuizId] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    loadQuizzes();
    loadGroups();
    loadQuestions();
  }, [loadQuizzes, loadGroups, loadQuestions]);

  useEffect(() => {
    if (quizData) {
      setQuizzes(quizData);
    }
  }, [quizData]);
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
    await Promise.all([loadQuizzes(), loadGroups(), loadQuestions()]);
    setRefreshing(false);
  }, [loadQuizzes, loadGroups, loadQuestions]);

  const changeTab = useCallback((t: QuizTab) => {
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
        usedBy: quizzes.filter(a => a.groupIds.includes(g.id)).length,
      })),
    [groupList, questions, quizzes],
  );

  /** Total marks of a quiz = marks of every question in its groups */
  const marksOf = useCallback(
    (a: Quiz) =>
      questions.filter(q => a.groupIds.includes(q.groupId)).reduce((n, q) => n + q.marks, 0),
    [questions],
  );
  const questionCountOf = useCallback(
    (a: Quiz) => questions.filter(q => a.groupIds.includes(q.groupId)).length,
    [questions],
  );

  const stats = useMemo(
    () => ({
      total: quizzes.length,
      published: quizzes.filter(a => a.status === 'published').length,
      draft: quizzes.filter(a => a.status === 'draft').length,
      closed: quizzes.filter(a => a.status === 'closed').length,
    }),
    [quizzes],
  );

  const courses = useMemo(() => Array.from(new Set(quizzes.map(a => a.course))).sort(), [quizzes]);

  const q = search.trim().toLowerCase();
  const matches = useCallback((fields: string[]) => !q || fields.some(f => f.toLowerCase().includes(q)), [q]);

  const filteredQuizzes = useMemo(
    () =>
      quizzes.filter(
        a =>
          (status === 'all' || a.status === status) &&
          (course === 'all' || a.course === course) &&
          matches([a.title, a.id, a.course, a.module, a.topic]),
      ),
    [quizzes, status, course, matches],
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

  const onDeleteQuiz = useCallback(
    (a: Quiz) =>
      AppAlert.confirm({
        title: 'Delete quiz?',
        message: `${a.title} will be removed permanently.`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () =>
          run(a.id, 'Could not delete', async () => {
            await QuizService.removeQuiz(a.id);
            setQuizzes(list => list.filter(x => x.id !== a.id));
            setQuizId(null);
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
            await QuizService.removeGroup(g.id);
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
            await QuizService.removeQuestion(qn.id);
            setQuestions(list => list.filter(x => x.id !== qn.id));
            setQuestionId(null);
          }),
      }),
    [run],
  );

  const loading =
    (quizzesApi.loading && !quizData) ||
    (groupsApi.loading && !groupData) ||
    (questionsApi.loading && !questionData);

  return {
    tab,
    setTab: changeTab,
    stats,
    counts: { list: quizzes.length, groups: groups.length, bank: questions.length },
    isInitialLoading: loading && !refreshing,
    errorMessage: !quizData && quizzesApi.error ? quizzesApi.error.message : null,
    refreshing,
    onRefresh,
    onRetry: quizzesApi.retry,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    quizzes: filteredQuizzes,
    allQuizzes: quizzes,
    groups: filteredGroups,
    allGroups: groups,
    questions: filteredQuestions,
    allQuestions: questions,
    marksOf,
    questionCountOf,
    groupName,

    status,
    setStatus: (v: string) => setStatus(v as QuizStatus | 'all'),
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
    viewingQuiz: quizzes.find(a => a.id === quizId) ?? null,
    viewingGroup: groups.find(g => g.id === groupId) ?? null,
    viewingQuestion: questions.find(x => x.id === questionId) ?? null,
    onViewQuiz: (a: Quiz) => setQuizId(a.id),
    onViewGroup: (g: GroupSummary) => setGroupId(g.id),
    onViewQuestion: (x: Question) => setQuestionId(x.id),
    closeQuiz: () => setQuizId(null),
    closeGroup: () => setGroupId(null),
    closeQuestion: () => setQuestionId(null),
    onDeleteQuiz,
    onDeleteGroup,
    onDeleteQuestion,
  };
};
