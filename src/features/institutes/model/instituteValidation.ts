import { FormField, InstituteFormErrors, InstituteFormValues } from './institute.types';

/**
 * Quick checks before sending, built from the form schema (required, min / max / pattern).
 * The server stays the judge (duplicate name...): its 422 messages show under the fields.
 */
export const validateInstituteForm = (v: InstituteFormValues, fields: FormField[]): InstituteFormErrors => {
  const e: InstituteFormErrors = {};
  fields.forEach(f => {
    const key = f.key as keyof InstituteFormValues;
    if (!(key in v) || key === 'active') {
      return;
    }
    const text = String(v[key] ?? '').trim();
    if (!text) {
      if (f.required) {
        e[key] = `${f.label} is required.`;
      }
      return;
    }
    const rules = f.validation;
    if (!rules) {
      return;
    }
    if (rules.min != null && text.length < rules.min) {
      e[key] = `${f.label} needs at least ${rules.min} characters.`;
    } else if (rules.max != null && text.length > rules.max) {
      e[key] = `${f.label} can be at most ${rules.max} characters.`;
    } else if (rules.pattern) {
      try {
        if (!new RegExp(rules.pattern).test(text)) {
          e[key] = `${f.label} is not valid.`;
        }
      } catch {
        // bad pattern from the server: let the server decide
      }
    }
  });
  return e;
};

export const hasErrors = (e: InstituteFormErrors) => Object.values(e).some(Boolean);
