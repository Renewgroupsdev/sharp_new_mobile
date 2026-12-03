import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

import { fieldErrors, toApiError } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import {
  FORM_KEYS,
  FormField,
  generatePassword,
  ManagedUser,
  Option,
  UserFormErrors,
  UserFormValues,
} from '../model/user.types';
import { hasErrors, isFieldVisible, validateUserForm } from '../model/userValidation';
import { UserService } from '../service/userService';

/** Which select sheet is open (form-schema key) */
export type FormPicker = 'role' | 'institute_id' | 'batch' | 'specialists' | null;

const EMPTY: UserFormValues = {
  role: '',
  instituteId: '',
  batch: '',
  name: '',
  username: '',
  password: '',
  mobile: '',
  email: '',
  specialists: [],
  shortDescription: '',
  biography: '',
};

const fromUser = (u: ManagedUser): UserFormValues => ({
  role: u.role,
  instituteId: u.instituteId ?? '',
  batch: u.batch,
  name: u.name,
  username: u.username,
  password: '',
  mobile: u.mobile,
  email: u.email,
  specialists: u.specialists,
  shortDescription: u.shortDescription,
  biography: u.biography,
});

/** Applies the schema's `values` (sent when editing) on top of the current values */
const mergeServerValues = (base: UserFormValues, server: Record<string, unknown>): UserFormValues => {
  const next = { ...base } as Record<string, unknown>;
  Object.entries(server).forEach(([key, value]) => {
    const target = FORM_KEYS[key];
    if (!target || value === undefined || value === null) {
      return;
    }
    next[target] = Array.isArray(value) ? value.map(String) : String(value);
  });
  return next as unknown as UserFormValues;
};

const optionText = (options: Option[], value: string, fallback = '') =>
  options.find(o => o.value === value)?.label ?? (value || fallback);

interface Args {
  mode: 'add' | 'edit';
  user?: ManagedUser;
  onSaved: (user: ManagedUser, mode: 'add' | 'edit', message: string) => void;
}

/** Add / Edit user form: schema + options from the server, values, validation, pickers and submit */
export const useUserFormViewModel = ({ mode, user, onSaved }: Args) => {
  const schemaApi = useApi(UserService.form);
  const { execute: loadSchema, data: schema } = schemaApi;

  const [values, setValues] = useState<UserFormValues>(() => (user ? fromUser(user) : EMPTY));
  const [errors, setErrors] = useState<UserFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [picker, setPicker] = useState<FormPicker>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    loadSchema(user?.id);
  }, [loadSchema, user?.id]);

  // When editing, the server sends the saved values with the schema
  useEffect(() => {
    if (schema?.values) {
      setValues(v => mergeServerValues(v, schema.values ?? {}));
    }
  }, [schema]);

  const fields: FormField[] = useMemo(() => schema?.fields ?? [], [schema]);
  const fieldOf = useCallback((key: string) => fields.find(f => f.key === key), [fields]);
  const visible = useCallback(
    (key: string) => {
      const f = fieldOf(key);
      return !!f && isFieldVisible(f, values);
    },
    [fieldOf, values],
  );

  /** Change one field; after the first submit, re-check as the user types */
  const set = useCallback(
    <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => {
      const next = { ...values, [key]: value };
      setValues(next);
      if (submitted) {
        setErrors(validateUserForm(next, mode, fields));
      } else if (errors[key]) {
        setErrors(e => ({ ...e, [key]: undefined }));
      }
      setSaveError(null);
    },
    [values, submitted, mode, fields, errors],
  );

  const onGeneratePassword = useCallback(() => {
    set('password', generatePassword());
    setShowPassword(true);
  }, [set]);

  const onSubmit = useCallback(async () => {
    if (saving || !schema) {
      return;
    }
    setSubmitted(true);
    const e = validateUserForm(values, mode, fields);
    setErrors(e);
    if (hasErrors(e)) {
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      const saved =
        mode === 'add'
          ? await UserService.create(values, schema)
          : await UserService.update(user!.id, values, schema);
      onSaved(saved.user, mode, saved.message);
    } catch (err) {
      // 422: show each message under its field; anything else (409...) shows the server message
      const server = fieldErrors(err);
      const mapped: UserFormErrors = {};
      Object.entries(server).forEach(([key, msg]) => {
        const target = FORM_KEYS[key];
        if (target && msg) {
          mapped[target] = msg;
        }
      });
      if (hasErrors(mapped)) {
        setErrors(mapped);
      }
      setSaveError(toApiError(err).message);
    } finally {
      setSaving(false);
    }
  }, [saving, schema, values, mode, fields, user, onSaved]);

  const optionsOf = (key: string): Option[] => fieldOf(key)?.options ?? [];
  const roleOptions = optionsOf('role');
  const instituteOptions = optionsOf('institute_id');
  const batchOptions = optionsOf('batch');
  const specialistOptions = optionsOf('specialists');

  return {
    mode,
    values,
    errors,
    saving,
    saveError,
    showPassword,
    toggleShowPassword: () => setShowPassword(v => !v),

    // schema
    loading: schemaApi.loading && !schema,
    loadError: !schema && schemaApi.error ? schemaApi.error.message : null,
    retry: schemaApi.retry,
    ready: !!schema,
    fieldOf,
    visible,

    set,
    onGeneratePassword,
    onSubmit,

    // pickers (options come from the server)
    picker,
    openPicker: setPicker,
    closePicker: () => setPicker(null),
    roleOptions,
    instituteOptions,
    batchOptions,
    specialistOptions,
    roleText: optionText(roleOptions, values.role),
    instituteText: optionText(instituteOptions, values.instituteId, 'All institutes'),
    batchText: optionText(batchOptions, values.batch, 'All batches'),
    specialistText: values.specialists.map(s => optionText(specialistOptions, s)).join(', '),
  };
};
