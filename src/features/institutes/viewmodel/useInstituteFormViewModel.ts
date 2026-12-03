import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

import { fieldErrors, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { Institute, InstituteFormErrors, InstituteFormValues } from '../model/institute.types';
import { hasErrors, validateInstituteForm } from '../model/instituteValidation';
import { InstituteService } from '../service/instituteService';

const EMPTY: InstituteFormValues = {
  name: '',
  city: '',
  principal: '',
  phone: '',
  email: '',
  active: true,
};

const fromInstitute = (i: Institute): InstituteFormValues => ({
  name: i.name,
  city: i.city,
  principal: i.principal,
  phone: i.phone,
  email: i.email,
  active: i.status === 'active',
});

interface Args {
  mode: 'add' | 'edit';
  institute?: Institute;
  /** Every institute, for the duplicate-name check and the code preview */
  existing: Institute[];
  /** Cities already used, offered as quick picks */
  cities: string[];
  onSaved: (institute: Institute, mode: 'add' | 'edit') => void;
}

/** Create / Edit institute form: values, validation and submit */
export const useInstituteFormViewModel = ({ mode, institute, cities, onSaved }: Args) => {
  const [values, setValues] = useState<InstituteFormValues>(() =>
    institute ? fromInstitute(institute) : EMPTY,
  );
  const [errors, setErrors] = useState<InstituteFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Form schema (required / min / max rules) comes from the server
  const { execute: loadSchema, data: schema } = useApi(InstituteService.form);
  useEffect(() => {
    loadSchema(institute?.id);
  }, [loadSchema, institute?.id]);
  const fields = useMemo(() => schema?.fields ?? [], [schema]);

  /** Change one field; after the first submit, re-check as the user types */
  const set = useCallback(
    <K extends keyof InstituteFormValues>(key: K, value: InstituteFormValues[K]) => {
      const next = { ...values, [key]: value };
      setValues(next);
      if (submitted) {
        setErrors(validateInstituteForm(next, fields));
      }
      setSaveError(null);
    },
    [values, submitted, fields],
  );

  // Edit shows the saved code; on add the server creates it
  const code = institute?.code ?? '';

  const onSubmit = useCallback(async () => {
    if (saving) {
      return;
    }
    setSubmitted(true);
    const e = validateInstituteForm(values, fields);
    setErrors(e);
    if (hasErrors(e)) {
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      const saved =
        mode === 'add'
          ? await InstituteService.create(values, schema)
          : await InstituteService.update(institute!.id, values, schema);
      onSaved(saved.institute, mode);
    } catch (err) {
      setErrors(prev => ({ ...prev, ...fieldErrors(err) }));
      setSaveError(toApiError(err).message);
    } finally {
      setSaving(false);
    }
  }, [saving, values, fields, schema, mode, institute, onSaved]);

  return {
    mode,
    values,
    errors,
    saving,
    saveError,
    code,
    /** Existing cities that do not match what is typed yet, as quick picks */
    citySuggestions: cities.filter(c => c.toLowerCase() !== values.city.trim().toLowerCase()),
    set,
    onSubmit,
  };
};
