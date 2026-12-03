import { useCallback, useEffect, useMemo, useState } from 'react';

import { useApi } from '../../../core/hooks/useApi';
import { AppAlert } from '../../../shared/alert';
import { Assignment, AssignmentSettings } from '../model/assignment.types';
import { rangeMessage, wholeNumber } from '../model/common.types';
import { errorText } from '../service/mappers';
import { AssignmentService } from '../service/assignmentService';

/**
 * Settings tab ViewModel. Values AND the list of switches / answer-sheet options / limits come from
 * the server (`values` + `schema`) for the chosen assignment; the draft is edited and saved back.
 */
export const useAssignmentSettingsViewModel = (assignments: Assignment[], canEdit: boolean) => {
  const api = useApi(AssignmentService.getSettings);
  const { execute, data, loading, error } = api;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AssignmentSettings | null>(null);
  const [timeText, setTimeText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // The chosen assignment disappears (deleted) or none chosen yet -> pick the first one
  useEffect(() => {
    if (assignments.length === 0) {
      setSelectedId(null);
    } else if (!selectedId || !assignments.some(a => a.id === selectedId)) {
      setSelectedId(assignments[0].id);
    }
  }, [assignments, selectedId]);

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
    }
  }, [data]);

  const schema = data?.schema ?? null;
  const rule = schema?.timePerQuestion ?? { min: 1, max: 999, label: '' };
  const minutes = wholeNumber(timeText, rule.min, rule.max);
  const timeValid = minutes !== null;

  const current = useMemo(
    () => (draft && timeValid ? { ...draft, timePerQuestion: minutes } : draft),
    [draft, timeValid, minutes],
  );
  const dirty = !!data && !!current && JSON.stringify(current) !== JSON.stringify(data.values);

  const toggle = useCallback((key: string) => {
    setDraft(d => (d ? { ...d, switches: { ...d.switches, [key]: !d.switches[key] } } : d));
  }, []);

  const setAnswerSheet = useCallback((mode: string) => {
    setDraft(d => (d ? { ...d, answerSheet: mode } : d));
  }, []);

  const onSave = useCallback(async () => {
    if (!selectedId || !current || !timeValid) {
      return;
    }
    setSaving(true);
    try {
      const { message } = await AssignmentService.saveSettings(selectedId, current);
      // Reload so "unsaved changes" is measured against what the server now holds
      await execute(selectedId);
      AppAlert.show('Settings saved', message, undefined, { tone: 'success' });
    } catch (e) {
      AppAlert.show('Could not save', errorText(e));
    } finally {
      setSaving(false);
    }
  }, [selectedId, current, timeValid, execute]);

  return {
    selectedId,
    setSelectedId,
    selected: assignments.find(a => a.id === selectedId) ?? null,
    options: assignments.map(a => ({ value: a.id, label: a.title })),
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
    timeValid,
    timeError: rangeMessage(rule),
    toggle,
    setAnswerSheet,
    dirty,
    saving,
    onSave,
  };
};
