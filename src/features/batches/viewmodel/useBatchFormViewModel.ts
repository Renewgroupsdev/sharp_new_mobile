import { useCallback, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

import { toApiError } from '../../../core/api';
import { formatDate } from '../../../core/utils/dateUtils';
import {
  Batch,
  BatchFormErrors,
  BatchFormValues,
  STATUS_FORM_OPTIONS,
  suggestBatchName,
} from '../model/batch.types';
import { hasErrors, validateBatchForm } from '../model/batchValidation';
import { BatchService } from '../service/batchService';

export type FormPicker = 'start' | 'end' | 'status' | null;

const fromBatch = (b: Batch): BatchFormValues => ({
  name: b.name,
  startDate: b.startDate,
  endDate: b.endDate,
  seats: String(b.seats),
  mentors: String(b.mentors),
  status: b.status,
  instituteIds: b.instituteIds,
  courseIds: b.courseIds,
});

interface Args {
  mode: 'add' | 'edit';
  batch?: Batch;
  /** Every batch, for the duplicate-name check and the name suggestion */
  existing: Batch[];
  onSaved: (batch: Batch, mode: 'add' | 'edit') => void;
}

/** Add / Edit batch form: values, validation, pickers and submit */
export const useBatchFormViewModel = ({ mode, batch, existing, onSaved }: Args) => {
  const [values, setValues] = useState<BatchFormValues>(() =>
    batch
      ? fromBatch(batch)
      : {
          name: '',
          startDate: '',
          endDate: '',
          seats: '60',
          mentors: '0',
          status: 'upcoming',
          instituteIds: [],
          courseIds: [],
        },
  );
  const [errors, setErrors] = useState<BatchFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [picker, setPicker] = useState<FormPicker>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const others = useMemo(() => existing.filter(b => b.id !== batch?.id), [existing, batch]);
  const students = batch?.students ?? 0;

  /** Change one field; after the first submit, re-check as the user types */
  const set = useCallback(
    <K extends keyof BatchFormValues>(key: K, value: BatchFormValues[K]) => {
      let next = { ...values, [key]: value };
      // A start date after the end date makes the old end date invalid: clear it
      if (key === 'startDate' && next.endDate && next.endDate < (value as string)) {
        next = { ...next, endDate: '' };
      }
      setValues(next);
      if (submitted) {
        setErrors(validateBatchForm(next, others, students));
      }
      setSaveError(null);
    },
    [values, submitted, others, students],
  );

  const onSubmit = useCallback(async () => {
    if (saving) {
      return;
    }
    setSubmitted(true);
    const e = validateBatchForm(values, others, students);
    setErrors(e);
    if (hasErrors(e)) {
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      const saved =
        mode === 'add' ? await BatchService.create(values) : await BatchService.update(batch!.id, values);
      onSaved(saved, mode);
    } catch (err) {
      setSaveError(toApiError(err).message);
    } finally {
      setSaving(false);
    }
  }, [saving, values, others, students, mode, batch, onSaved]);

  return {
    mode,
    values,
    errors,
    saving,
    saveError,
    set,
    onSubmit,

    namePlaceholder: suggestBatchName(existing),
    startText: formatDate(values.startDate),
    endText: formatDate(values.endDate),
    statusOptions: STATUS_FORM_OPTIONS,
    statusText: STATUS_FORM_OPTIONS.find(s => s.value === values.status)?.label ?? '',

    picker,
    openPicker: setPicker,
    closePicker: () => setPicker(null),
  };
};
