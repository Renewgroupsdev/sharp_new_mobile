import { ManagedUser, UserFormErrors, UserFormValues } from './user.types';

const USERNAME_RE = /^[a-z0-9.]{3,30}$/i;
const MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Checks the Add / Edit user form.
 * `others` = existing users (except the one being edited) for duplicate checks.
 */
export const validateUserForm = (
  v: UserFormValues,
  mode: 'add' | 'edit',
  others: ManagedUser[],
): UserFormErrors => {
  const e: UserFormErrors = {};

  if (!v.role) {
    e.role = 'Select a role.';
  }

  const name = v.name.trim();
  if (!name) {
    e.name = 'Enter the full name.';
  } else if (name.length < 2) {
    e.name = 'Name is too short.';
  }

  const username = v.username.trim();
  if (!username) {
    e.username = 'Enter a username.';
  } else if (!USERNAME_RE.test(username)) {
    e.username = '3–30 letters, numbers or dots.';
  } else if (others.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    e.username = 'This username is already taken.';
  }

  if (mode === 'add') {
    if (!v.password) {
      e.password = 'Enter or generate a password.';
    } else if (v.password.length < 6) {
      e.password = 'At least 6 characters.';
    }
  }

  const mobile = v.mobile.trim();
  if (!mobile) {
    e.mobile = 'Enter the mobile number.';
  } else if (!MOBILE_RE.test(mobile)) {
    e.mobile = 'Enter a valid 10-digit mobile number.';
  }

  const email = v.email.trim();
  if (!email) {
    e.email = 'Enter the email address.';
  } else if (!EMAIL_RE.test(email)) {
    e.email = 'Enter a valid email address.';
  } else if (others.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    e.email = 'This email is already used.';
  }

  return e;
};

export const hasErrors = (e: UserFormErrors) => Object.values(e).some(Boolean);
