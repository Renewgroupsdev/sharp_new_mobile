import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { AppAlert } from '../../../shared/alert';
import { AnswerSheetMode, SETTING_OPTIONS } from '../../assignments/model/assignment.types';
import { Assessment, AssessmentSettings, GroupSummary } from '../model/assessment.types';
import { AssessmentService } from '../service/assessmentService';

type SwitchKey = (typeof SETTING_OPTIONS)[number]['key'];

const wholeNumber = (text: string, min: number, max: number) => {
  const n = Number.parseInt(text, 10);
  return Number.isInteger(n) && n >= min && n <= max && String(n) === text.trim() ? n : null;
};

/**
 * Settings tab ViewModel: loads the settings of the chosen assessment (nothing hard-coded),
 * edits a draft and saves it back. Pass % and the time box are validated.
 */
export const useAssessmentSettingsViewModel = (assessments: Assessment[], groups: GroupSummary[]) => {
  const api = useApi(AssessmentService.getSettings);
  const { execute, data, loading, error } = api;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AssessmentSettings | null>(null);
  const [timeText, setTimeText] = useState('');
  const [passText, setPassText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (assessments.length === 0) {
      setSelectedId(null);
    } else if (!selectedId || !assessments.some(a => a.id === selectedId)) {
      setSelectedId(assessments[0].id);
    }
  }, [assessments, selectedId]);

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
    }
  }, [data]);

  const minutes = wholeNumber(timeText, 1, 999);
  const pass = wholeNumber(passText, 1, 100);
  const valid = minutes !== null && pass !== null;

  const current = useMemo(
    () =>
      draft && valid ? { ...draft, timePerQuestion: minutes as number, passPercent: pass as number } : draft,
    [draft, valid, minutes, pass],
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
      const saved = await AssessmentService.saveSettings(selectedId, current);
      setDraft(saved);
      await execute(selectedId);
      AppAlert.show('Settings saved', 'The assessment settings were updated.', undefined, { tone: 'success' });
    } catch (e) {
      AppAlert.show('Could not save', toApiError(e).message);
    } finally {
      setSaving(false);
    }
  }, [selectedId, current, valid, execute]);

  return {
    selectedId,
    setSelectedId,
    selected: assessments.find(a => a.id === selectedId) ?? null,
    options: assessments.map(a => ({ value: a.id, label: a.title })),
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
