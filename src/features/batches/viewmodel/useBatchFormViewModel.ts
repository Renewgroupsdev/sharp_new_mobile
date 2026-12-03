import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

import { fieldErrors, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { formatDate } from '../../../core/utils/dateUtils';
import { Batch, BatchFormErrors, BatchFormValues } from '../model/batch.types';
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

const EMPTY: BatchFormValues = {
  name: '',
  startDate: '',
  endDate: '',
  seats: '60',
  mentors: '0',
  status: 'upcoming',
  instituteIds: [],
  courseIds: [],
};

/** Server error keys (snake_case) -> form keys */
const ERROR_KEYS: Record<string, keyof BatchFormValues> = {
  name: 'name',
  start_date: 'startDate',
  end_date: 'endDate',
  seats: 'seats',
  mentors: 'mentors',
  status: 'status',
  institute_ids: 'instituteIds',
  course_ids: 'courseIds',
};

const serverErrors = (err: unknown): BatchFormErrors => {
  const out: BatchFormErrors = {};
  Object.entries(fieldErrors(err)).forEach(([k, msg]) => {
    const key = ERROR_KEYS[k];
    if (key && msg) {
      out[key] = msg;
    }
  });
  return out;
};

interface Args {
  mode: 'add' | 'edit';
  batch?: Batch;
  onSaved: (batch: Batch, mode: 'add' | 'edit', message: string) => void;
}

/** Add / Edit batch form: server schema (options, rules), values, validation, pickers and submit */
export const useBatchFormViewModel = ({ mode, batch, onSaved }: Args) => {
  const [values, setValues] = useState<BatchFormValues>(() =>
    batch ? fromBatch(batch) : EMPTY,
  );
  const [errors, setErrors] = useState<BatchFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [picker, setPicker] = useState<FormPicker>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Form schema (rules, suggested name, status / institute / course options) comes from the server
  const { execute: loadSchema, data: schema } = useApi(BatchService.form);
  useEffect(() => {
    loadSchema(batch?.id);
  }, [loadSchema, batch?.id]);
  const fields = useMemo(() => schema?.fields ?? [], [schema]);
  const field = useCallback(
    (key: string) => fields.find(f => f.key === key),
    [fields],
  );
  const optionsOf = useCallback(
    (key: string) =>
      (field(key)?.options ?? []).map(o => ({
        value: o.value,
        label: o.label,
      })),
    [field],
  );

  const students = batch?.students ?? 0;

  /** Change one field; after the first submit, re-check as the user types */
  const set = useCallback(
    <K extends keyof BatchFormValues>(key: K, value: BatchFormValues[K]) => {
      let next = { ...values, [key]: value };
      // A start date after the end date makes the old end date invalid: clear it
      if (
        key === 'startDate' &&
        next.endDate &&
        next.endDate < (value as string)
      ) {
        next = { ...next, endDate: '' };
      }
      setValues(next);
      if (submitted) {
        setErrors(validateBatchForm(next, fields, students));
      }
      setSaveError(null);
    },
    [values, submitted, fields, students],
  );

  const onSubmit = useCallback(async () => {
    if (saving) {
      return;
    }
    setSubmitted(true);
    const e = validateBatchForm(values, fields, students);
    setErrors(e);
    if (hasErrors(e)) {
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      const saved =
        mode === 'add'
          ? await BatchService.create(values, schema)
          : await BatchService.update(batch!.id, values, schema);
      onSaved(saved.batch, mode, saved.message);
    } catch (err) {
      setErrors(prev => ({ ...prev, ...serverErrors(err) }));
      setSaveError(toApiError(err).message);
    } finally {
      setSaving(false);
    }
  }, [saving, values, fields, students, schema, mode, batch, onSaved]);

  const statusOptions = optionsOf('status');

  return {
    mode,
    values,
    errors,
    saving,
    saveError,
    set,
    onSubmit,

    namePlaceholder:
      field('name')?.suggested || field('name')?.placeholder || 'SHARP Batch',
    startText: formatDate(values.startDate),
    endText: formatDate(values.endDate),
    statusOptions,
    statusText: statusOptions.find(s => s.value === values.status)?.label ?? '',
    instituteOptions: optionsOf('institute_ids'),
    courseOptions: optionsOf('course_ids'),

    picker,
    openPicker: setPicker,
    closePicker: () => setPicker(null),
  };
};
