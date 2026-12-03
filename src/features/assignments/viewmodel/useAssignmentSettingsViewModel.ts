import { useCallback, useEffect, useMemo, useState } from 'react';

import { toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { AppAlert } from '../../../shared/alert';
import {
  AnswerSheetMode,
  Assignment,
  AssignmentSettings,
  SETTING_OPTIONS,
} from '../model/assignment.types';
import { AssignmentService } from '../service/assignmentService';

type SwitchKey = (typeof SETTING_OPTIONS)[number]['key'];

/**
 * Settings tab ViewModel. The settings are loaded for the chosen assignment (nothing is
 * hard-coded in the screen), edited as a draft, and saved back.
 */
export const useAssignmentSettingsViewModel = (assignments: Assignment[]) => {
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
      setDraft(data);
      setTimeText(String(data.timePerQuestion));
    }
  }, [data]);

  const minutes = Number.parseInt(timeText, 10);
  const timeValid = Number.isInteger(minutes) && minutes >= 1 && minutes <= 999 && String(minutes) === timeText.trim();

  const current = useMemo(
    () => (draft && timeValid ? { ...draft, timePerQuestion: minutes } : draft),
    [draft, timeValid, minutes],
  );
  const dirty = !!data && !!current && JSON.stringify(current) !== JSON.stringify(data);

  const toggle = useCallback((key: SwitchKey) => {
    setDraft(d => (d ? { ...d, [key]: !d[key] } : d));
  }, []);

  const setAnswerSheet = useCallback((mode: AnswerSheetMode) => {
    setDraft(d => (d ? { ...d, answerSheet: mode } : d));
  }, []);

  const onSave = useCallback(async () => {
    if (!selectedId || !current || !timeValid) {
      return;
    }
    setSaving(true);
    try {
      const saved = await AssignmentService.saveSettings(selectedId, current);
      setDraft(saved);
      setTimeText(String(saved.timePerQuestion));
      // Reload so "unsaved changes" is measured against what the server now holds
      await execute(selectedId);
      AppAlert.show('Settings saved', 'The assignment settings were updated.', undefined, { tone: 'success' });
    } catch (e) {
      AppAlert.show('Could not save', toApiError(e).message);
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
    timeText,
    setTimeText,
    timeValid,
    toggle,
    setAnswerSheet,
    dirty,
    saving,
    onSave,
  };
};
