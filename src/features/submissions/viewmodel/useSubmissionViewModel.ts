import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { NavigationService } from '../../../navigation/navigationRef';
import { AppAlert } from '../../../shared/alert';
import {
  ASSIGNMENT_STATUS_OPTIONS,
  ATTEMPT_STATUS_OPTIONS,
  AssignmentStatus,
  AssignmentSubmission,
  AttemptStatus,
  DATE_OPTIONS,
  DateRange,
  StudentAttempts,
  SubmissionKind,
  latestAttempt,
} from '../model/submission.types';
import { SubmissionService } from '../service/submissionService';

export type SubmissionSheet = 'status' | 'date' | null;

const DAY = 24 * 60 * 60 * 1000;

/**
 * Submissions ViewModel: Quizzes / Assessments (students with attempts) and Assignments.
 * Every count comes from the loaded data; marking a long answer updates the row in place.
 */
export const useSubmissionViewModel = () => {
  const quizApi = useApi(SubmissionService.listQuizAttempts);
  const assessApi = useApi(SubmissionService.listAssessmentAttempts);
  const assignApi = useApi(SubmissionService.listAssignments);
  const { execute: loadQuiz, data: quizData } = quizApi;
  const { execute: loadAssess, data: assessData } = assessApi;
  const { execute: loadAssign, data: assignData } = assignApi;

  const [kind, setKind] = useState<SubmissionKind>('quiz');
  const [quizRows, setQuizRows] = useState<StudentAttempts[]>([]);
  const [assessRows, setAssessRows] = useState<StudentAttempts[]>([]);
  const [assignRows, setAssignRows] = useState<AssignmentSubmission[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AttemptStatus | AssignmentStatus | 'all'>('all');
  const [range, setRange] = useState<DateRange>('all');
  const [sheet, setSheet] = useState<SubmissionSheet>(null);

  const [openRows, setOpenRows] = useState<string[]>([]);
  const [viewing, setViewing] = useState<{ rowId: string; attemptId: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadQuiz();
    loadAssess();
    loadAssign();
  }, [loadQuiz, loadAssess, loadAssign]);

  useEffect(() => {
    if (quizData) {
      setQuizRows(quizData);
    }
  }, [quizData]);
  useEffect(() => {
    if (assessData) {
      setAssessRows(assessData);
    }
  }, [assessData]);
  useEffect(() => {
    if (assignData) {
      setAssignRows(assignData);
    }
  }, [assignData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadQuiz(), loadAssess(), loadAssign()]);
    setRefreshing(false);
  }, [loadQuiz, loadAssess, loadAssign]);

  const changeKind = useCallback((k: SubmissionKind) => {
    setKind(k);
    setSearch('');
    setStatus('all');
    setRange('all');
  }, []);

  const attemptRows = kind === 'quiz' ? quizRows : assessRows;

  const inRange = useCallback(
    (iso: string) => range === 'all' || Date.now() - new Date(iso).getTime() <= Number(range) * DAY,
    [range],
  );

  // ---- Quiz / assessment students ----
  const students = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attemptRows
      .filter(r => {
        const last = latestAttempt(r);
        return (
          (status === 'all' || last.status === status) &&
          inRange(last.submittedAt) &&
          (!q || `${r.student} ${r.code} ${r.title} ${r.course}`.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => latestAttempt(b).submittedAt.localeCompare(latestAttempt(a).submittedAt));
  }, [attemptRows, search, status, inRange]);

  const attemptStats = useMemo(() => {
    const all = attemptRows.flatMap(r => r.attempts);
    return {
      students: attemptRows.length,
      attempts: all.length,
      passed: all.filter(a => a.status === 'passed').length,
      failed: all.filter(a => a.status === 'failed').length,
      review: all.filter(a => a.status === 'review').length,
    };
  }, [attemptRows]);

  // ---- Assignments ----
  const assignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignRows
      .filter(
        s =>
          (status === 'all' || s.status === status) &&
          inRange(s.submitted) &&
          (!q || `${s.student} ${s.code} ${s.assignment} ${s.course} ${s.review}`.toLowerCase().includes(q)),
      )
      .sort((a, b) => b.submitted.localeCompare(a.submitted));
  }, [assignRows, search, status, inRange]);

  const assignStats = useMemo(
    () => ({
      total: assignRows.length,
      waiting: assignRows.filter(s => s.status === 'waiting').length,
      under: assignRows.filter(s => s.status === 'under_review').length,
      graded: assignRows.filter(s => s.status === 'graded').length,
    }),
    [assignRows],
  );

  const toggleRow = useCallback(
    (id: string) => setOpenRows(o => (o.includes(id) ? o.filter(x => x !== id) : [...o, id])),
    [],
  );

  const viewingRow = viewing ? attemptRows.find(r => r.id === viewing.rowId) ?? null : null;
  const viewingAttempt = viewingRow?.attempts.find(a => a.id === viewing?.attemptId) ?? null;

  /** Saves marks + feedback for one long answer. Returns true when saved. */
  const markAnswer = useCallback(
    async (answerId: string, marks: number, feedback: string) => {
      if (!viewing || (kind !== 'quiz' && kind !== 'assessment')) {
        return false;
      }
      setSaving(true);
      try {
        const updated = await SubmissionService.markAnswer(
          kind,
          viewing.rowId,
          viewing.attemptId,
          answerId,
          marks,
          feedback,
        );
        const swap = (rows: StudentAttempts[]) => rows.map(r => (r.id === updated.id ? updated : r));
        if (kind === 'quiz') {
          setQuizRows(swap);
        } else {
          setAssessRows(swap);
        }
        return true;
      } catch (e) {
        AppAlert.show('Could not save marks', toApiError(e).message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [viewing, kind],
  );

  const statusOptions = kind === 'assignment' ? ASSIGNMENT_STATUS_OPTIONS : ATTEMPT_STATUS_OPTIONS;
  const statusLabel =
    status === 'all' ? 'All status' : statusOptions.find(o => o.value === status)?.label ?? 'All status';
  const dateLabel = DATE_OPTIONS.find(o => o.value === range)?.label ?? 'All dates';

  const loading = quizApi.loading || assessApi.loading || assignApi.loading;
  const failed = quizApi.error ?? assessApi.error ?? assignApi.error;
  const hasData = !!(quizData && assessData && assignData);

  return {
    kind,
    setKind: changeKind,
    isInitialLoading: loading && !refreshing && !hasData,
    errorMessage: !hasData && failed ? failed.message : null,
    refreshing,
    onRefresh,
    onRetry: onRefresh,
    onBack: NavigationService.goBack,

    search,
    setSearch,
    status,
    setStatus,
    statusLabel,
    statusOptions: statusOptions as { value: string; label: string }[],
    range,
    setRange,
    dateLabel,
    dateOptions: DATE_OPTIONS as { value: string; label: string }[],
    sheet,
    openSheet: (s: SubmissionSheet) => setSheet(s),
    closeSheet: () => setSheet(null),

    students,
    attemptStats,
    assignments,
    assignStats,

    openRows,
    toggleRow,
    viewRow: viewingRow,
    viewAttempt: viewingAttempt,
    openAttempt: (rowId: string, attemptId: string) => setViewing({ rowId, attemptId }),
    closeAttempt: () => setViewing(null),
    markAnswer,
    saving,
  };
};
