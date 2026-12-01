import { Institute, InstituteFormErrors, InstituteFormValues } from './institute.types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Accepts mobiles and landlines: "+91 452 2300000", "98430 00007", "0452-2300000" */
const phoneDigits = (v: string) => v.replace(/[\s\-()+]/g, '');

/**
 * Checks the Create / Edit institute form.
 * `others` = every other institute, for the duplicate-name check.
 */
export const validateInstituteForm = (
  v: InstituteFormValues,
  others: Institute[],
): InstituteFormErrors => {
  const e: InstituteFormErrors = {};

  const name = v.name.trim();
  if (!name) {
    e.name = 'Enter the college / institute name.';
  } else if (name.length < 3) {
    e.name = 'Name is too short.';
  } else if (others.some(i => i.name.trim().toLowerCase() === name.toLowerCase())) {
    e.name = 'This institute already exists.';
  }

  if (!v.city.trim()) {
    e.city = 'Enter the city.';
  }

  if (!v.principal.trim()) {
    e.principal = 'Enter the principal / point of contact.';
  }

  const phone = v.phone.trim();
  if (!phone) {
    e.phone = 'Enter the phone number.';
  } else if (!/^\d{10,13}$/.test(phoneDigits(phone))) {
    e.phone = 'Enter a valid phone number (10–13 digits).';
  }

  const email = v.email.trim();
  if (!email) {
    e.email = 'Enter the email address.';
  } else if (!EMAIL_RE.test(email)) {
    e.email = 'Enter a valid email address.';
  }

  return e;
};

export const hasErrors = (e: InstituteFormErrors) => Object.values(e).some(Boolean);
