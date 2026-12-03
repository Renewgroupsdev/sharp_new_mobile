import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { AppAlert } from '../../../shared/alert';
import { AnswerSheetMode, SETTING_OPTIONS } from '../../assignments/model/assignment.types';
import { Quiz, QuizSettings, GroupSummary } from '../model/quiz.types';
import { QuizService } from '../service/quizService';

type SwitchKey = (typeof SETTING_OPTIONS)[number]['key'];

const wholeNumber = (text: string, min: number, max: number) => {
  const n = Number.parseInt(text, 10);
  return Number.isInteger(n) && n >= min && n <= max && String(n) === text.trim() ? n : null;
};

/**
 * Settings tab ViewModel: loads the settings of the chosen quiz (nothing hard-coded),
 * edits a draft and saves it back. Pass % and the time box are validated.
 */
export const useQuizSettingsViewModel = (quizzes: Quiz[], groups: GroupSummary[]) => {
  const api = useApi(QuizService.getSettings);
  const { execute, data, loading, error } = api;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<QuizSettings | null>(null);
  const [timeText, setTimeText] = useState('');
  const [passText, setPassText] = useState('');
  const [perStudentText, setPerStudentText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (quizzes.length === 0) {
      setSelectedId(null);
    } else if (!selectedId || !quizzes.some(a => a.id === selectedId)) {
      setSelectedId(quizzes[0].id);
    }
  }, [quizzes, selectedId]);

  useEffect(() => {
    if (selectedId) {
      setDraft(null);
      execute(selectedId);
    }
  }, [selectedId, execute]);

  useEffect(() => {
    if (data) {
      setDraft(data);
      setTimeText(String(data.timePerQuestion));
      setPassText(String(data.passPercent));
      setPerStudentText(String(data.questionsPerStudent));
    }
  }, [data]);

  const minutes = wholeNumber(timeText, 1, 999);
  const pass = wholeNumber(passText, 1, 100);
  const perStudent = wholeNumber(perStudentText, 0, 999);
  const valid = minutes !== null && pass !== null && perStudent !== null;

  const current = useMemo(
    () =>
      draft && valid
        ? {
            ...draft,
            timePerQuestion: minutes as number,
            passPercent: pass as number,
            questionsPerStudent: perStudent as number,
          }
        : draft,
    [draft, valid, minutes, pass, perStudent],
  );
  const dirty = !!data && !!current && JSON.stringify(current) !== JSON.stringify(data);

  const toggle = useCallback((key: SwitchKey) => setDraft(d => (d ? { ...d, [key]: !d[key] } : d)), []);
  const setAnswerSheet = useCallback(
    (mode: AnswerSheetMode) => setDraft(d => (d ? { ...d, answerSheet: mode } : d)),
    [],
  );
  const toggleGroup = useCallback(
    (id: string) =>
      setDraft(d =>
        d
          ? { ...d, groupIds: d.groupIds.includes(id) ? d.groupIds.filter(x => x !== id) : [...d.groupIds, id] }
          : d,
      ),
    [],
  );

  /** Total marks of the groups ticked in the draft */
  const totalMarks = useMemo(
    () => groups.filter(g => draft?.groupIds.includes(g.id)).reduce((n, g) => n + g.marks, 0),
    [groups, draft],
  );

  const onSave = useCallback(async () => {
    if (!selectedId || !current || !valid) {
      return;
    }
    setSaving(true);
    try {
      const saved = await QuizService.saveSettings(selectedId, current);
      setDraft(saved);
      await execute(selectedId);
      AppAlert.show('Settings saved', 'The quiz settings were updated.', undefined, { tone: 'success' });
    } catch (e) {
      AppAlert.show('Could not save', toApiError(e).message);
    } finally {
      setSaving(false);
    }
  }, [selectedId, current, valid, execute]);

  return {
    selectedId,
    setSelectedId,
    selected: quizzes.find(a => a.id === selectedId) ?? null,
    options: quizzes.map(a => ({ value: a.id, label: a.title })),
    pickerOpen,
    openPicker: () => setPickerOpen(true),
    closePicker: () => setPickerOpen(false),

    loading: loading && !draft,
    errorMessage: !draft && error ? error.message : null,
    retry: api.retry,
    settings: draft,
    timeText,
    setTimeText,
    timeValid: minutes !== null,
    passText,
    setPassText,
    passValid: pass !== null,
    perStudentText,
    setPerStudentText,
    perStudentValid: perStudent !== null,
    totalMarks,
    toggle,
    setAnswerSheet,
    toggleGroup,
    dirty,
    valid,
    saving,
    onSave,
  };
};
