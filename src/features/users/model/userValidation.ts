import { FORM_KEYS, FormField, UserFormErrors, UserFormValues } from './user.types';

/** Does this field show for the current values? (`visible_when` of the form schema) */
export const isFieldVisible = (field: FormField, values: UserFormValues) => {
  const rules = field.visible_when;
  if (!rules) {
    return true;
  }
  return Object.entries(rules).every(([key, allowed]) => {
    const valueKey = key === 'role' ? 'role' : FORM_KEYS[key] ?? key;
    const current = (values as unknown as Record<string, unknown>)[valueKey];
    return allowed.includes(String(current ?? ''));
  });
};

/**
 * Quick checks before sending, built from the form schema (required, min / max / pattern).
 * The server stays the judge (duplicate username, email...): its 422 messages show under the fields.
 */
export const validateUserForm = (
  v: UserFormValues,
  mode: 'add' | 'edit',
  fields: FormField[],
): UserFormErrors => {
  const e: UserFormErrors = {};
  fields.forEach(f => {
    const valueKey = FORM_KEYS[f.key];
    if (!valueKey || !isFieldVisible(f, v)) {
      return;
    }
    if (valueKey === 'password' && mode === 'edit') {
      return;
    }
    const raw = v[valueKey];
    const text = Array.isArray(raw) ? raw.join(',') : String(raw ?? '').trim();
    if (!text) {
      if (f.required) {
        e[valueKey] = `${f.label} is required.`;
      }
      return;
    }
    const rules = f.validation;
    if (!rules || Array.isArray(raw)) {
      return;
    }
    if (rules.min != null && text.length < rules.min) {
      e[valueKey] = `${f.label} needs at least ${rules.min} characters.`;
    } else if (rules.max != null && text.length > rules.max) {
      e[valueKey] = `${f.label} can be at most ${rules.max} characters.`;
    } else if (rules.pattern) {
      try {
        if (!new RegExp(rules.pattern).test(text)) {
          e[valueKey] = `${f.label} is not valid.`;
        }
      } catch {
        // bad pattern from the server: let the server decide
      }
    }
  });
  return e;
};

export const hasErrors = (e: UserFormErrors) => Object.values(e).some(Boolean);
