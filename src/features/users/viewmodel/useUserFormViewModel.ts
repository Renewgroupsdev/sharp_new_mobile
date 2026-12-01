import { useCallback, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

import { toApiError } from '../../../core/api';
import {
  ALL_BATCHES,
  generatePassword,
  hasProfile,
  ManagedUser,
  ROLES,
  UserFormErrors,
  UserFormValues,
} from '../model/user.types';
import { hasErrors, validateUserForm } from '../model/userValidation';
import {
  BATCHES,
  INSTITUTES,
  SPECIALISTS,
  specialistLabel,
  UserService,
} from '../service/userService';

export type FormPicker = 'role' | 'institute' | 'batch' | 'specialists' | null;

const EMPTY: UserFormValues = {
  role: '',
  instituteId: '',
  batch: ALL_BATCHES,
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

interface Args {
  mode: 'add' | 'edit';
  user?: ManagedUser;
  /** Everyone else, for duplicate username / email checks */
  existing: ManagedUser[];
  onSaved: (user: ManagedUser, mode: 'add' | 'edit') => void;
}

/** Add / Edit user form: values, validation, pickers and submit */
export const useUserFormViewModel = ({ mode, user, existing, onSaved }: Args) => {
  const [values, setValues] = useState<UserFormValues>(() => (user ? fromUser(user) : EMPTY));
  const [errors, setErrors] = useState<UserFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [picker, setPicker] = useState<FormPicker>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const others = useMemo(() => existing.filter(u => u.id !== user?.id), [existing, user]);

  /** Change one field; after the first submit, re-check as the user types */
  const set = useCallback(
    <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => {
      const next = { ...values, [key]: value };
      setValues(next);
      if (submitted) {
        setErrors(validateUserForm(next, mode, others));
      }
      setSaveError(null);
    },
    [values, submitted, mode, others],
  );

  const onGeneratePassword = useCallback(() => {
    set('password', generatePassword());
    setShowPassword(true);
  }, [set]);

  const onSubmit = useCallback(async () => {
    if (saving) {
      return;
    }
    setSubmitted(true);
    const e = validateUserForm(values, mode, others);
    setErrors(e);
    if (hasErrors(e)) {
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      const saved =
        mode === 'add'
          ? await UserService.create(values)
          : await UserService.update(user!.id, values);
      onSaved(saved, mode);
    } catch (err) {
      setSaveError(toApiError(err).message);
    } finally {
      setSaving(false);
    }
  }, [saving, values, mode, others, user, onSaved]);

  return {
    mode,
    values,
    errors,
    saving,
    saveError,
    showPassword,
    toggleShowPassword: () => setShowPassword(v => !v),

    set,
    onGeneratePassword,
    onSubmit,

    // pickers
    picker,
    openPicker: setPicker,
    closePicker: () => setPicker(null),
    roleOptions: ROLES,
    instituteOptions: [{ value: '', label: 'All institutes' }, ...INSTITUTES.map(i => ({ value: i.id, label: i.name }))],
    batchOptions: BATCHES.map(b => ({ value: b, label: b })),
    roleText: ROLES.find(r => r.value === values.role)?.label ?? '',

    // Profile section: only for OB, Mentor, Member and Institution
    showProfile: hasProfile(values.role),
    specialistOptions: SPECIALISTS,
    specialistText: values.specialists.map(specialistLabel).join(', '),
    instituteText: INSTITUTES.find(i => i.id === values.instituteId)?.name ?? 'All institutes',
  };
};
