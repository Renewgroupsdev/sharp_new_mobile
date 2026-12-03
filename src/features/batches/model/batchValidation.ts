import { BatchFormErrors, BatchFormValues, FormField } from './batch.types';

/** Form schema keys (snake_case) -> text form values */
const KEY_MAP: Record<string, keyof BatchFormValues> = {
  name: 'name',
  start_date: 'startDate',
  end_date: 'endDate',
  seats: 'seats',
  mentors: 'mentors',
};

/**
 * Quick checks before sending: schema rules (required, min / max / pattern) plus the date order
 * and "seats cannot go below students already assigned". The server stays the judge:
 * its 422 messages show under the fields.
 */
export const validateBatchForm = (
  v: BatchFormValues,
  fields: FormField[],
  students = 0,
): BatchFormErrors => {
  const e: BatchFormErrors = {};

  fields.forEach(f => {
    const key = KEY_MAP[f.key];
    if (!key) {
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
    const numeric = f.type === 'number';
    const size = numeric ? Number(text) : text.length;
    if (rules.min != null && size < rules.min) {
      e[key] = numeric
        ? `${f.label} must be ${rules.min} or more.`
        : `${f.label} needs at least ${rules.min} characters.`;
    } else if (rules.max != null && size > rules.max) {
      e[key] = numeric
        ? `${f.label} can be at most ${rules.max}.`
        : `${f.label} can be at most ${rules.max} characters.`;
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

  if (!e.endDate && v.startDate && v.endDate && v.endDate < v.startDate) {
    e.endDate = 'End date must be on or after the start date.';
  }
  if (!e.seats && v.seats.trim() && Number(v.seats) < students) {
    e.seats = `${students} students are already assigned.`;
  }
  return e;
};

export const hasErrors = (e: BatchFormErrors) => Object.values(e).some(Boolean);
