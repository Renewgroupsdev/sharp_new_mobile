import { useCallback, useEffect, useMemo, useState } from 'react';

import { useApi } from '../../../core/hooks/useApi';
import { AppAlert } from '../../../shared/alert';
import { rangeMessage, wholeNumber } from '../../assignments/model/common.types';
import { errorText } from '../../assignments/service/mappers';
import { Assessment, AssessmentSettings } from '../model/assessment.types';
import { AssessmentService } from '../service/assessmentService';

const PASS_RULE = { min: 1, max: 100 };

/**
 * Settings tab ViewModel: loads the settings of the chosen assessment. Values AND everything the tab
 * shows (switches, answer-sheet options, time limits, groups with marks) come from the server.
 */
export const useAssessmentSettingsViewModel = (assessments: Assessment[], canEdit: boolean) => {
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
      setDraft(data.values);
      setTimeText(String(data.values.timePerQuestion));
      setPassText(String(data.values.passPercent));
    }
  }, [data]);

  const schema = data?.schema ?? null;
  const timeRule = schema?.timePerQuestion ?? { min: 1, max: 999, label: '' };
  const minutes = wholeNumber(timeText, timeRule.min, timeRule.max);
  const pass = wholeNumber(passText, PASS_RULE.min, PASS_RULE.max);
  const valid = minutes !== null && pass !== null;

  const current = useMemo(
    () =>
      draft && valid ? { ...draft, timePerQuestion: minutes as number, passPercent: pass as number } : draft,
    [draft, valid, minutes, pass],
  );
  const dirty = !!data && !!current && JSON.stringify(current) !== JSON.stringify(data.values);

  const toggle = useCallback((key: string) => {
    setDraft(d => (d ? { ...d, switches: { ...d.switches, [key]: !d.switches[key] } } : d));
  }, []);
  const setAnswerSheet = useCallback((mode: string) => setDraft(d => (d ? { ...d, answerSheet: mode } : d)), []);
  const toggleGroup = useCallback(
    (id: string) =>
      setDraft(d =>
        d
          ? { ...d, groupIds: d.groupIds.includes(id) ? d.groupIds.filter(x => x !== id) : [...d.groupIds, id] }
          : d,
      ),
    [],
  );

  /** Total marks of the ticked groups (each group's `marks` comes from the API) */
  const totalMarks = useMemo(() => {
    if (!schema) {
      return 0;
    }
    return schema.groups.length > 0
      ? schema.groups.filter(g => draft?.groupIds.includes(g.id)).reduce((n, g) => n + g.marks, 0)
      : schema.totalMarks;
  }, [schema, draft]);

  const onSave = useCallback(async () => {
    if (!selectedId || !current || !valid) {
      return;
    }
    setSaving(true);
    try {
      const message = await AssessmentService.saveSettings(selectedId, current);
      await execute(selectedId);
      AppAlert.show('Settings saved', message, undefined, { tone: 'success' });
    } catch (e) {
      AppAlert.show('Could not save', errorText(e));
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
    schema,
    canEdit,
    timeText,
    setTimeText,
    timeValid: minutes !== null,
    timeError: rangeMessage(timeRule),
    passText,
    setPassText,
    passValid: pass !== null,
    passError: rangeMessage(PASS_RULE),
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
