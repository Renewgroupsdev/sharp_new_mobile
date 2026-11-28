import { LoginFormErrors } from './auth.types';

export const PASSWORD_MIN_LENGTH = 6;

export const validateEmpCode = (value: string): string | undefined => {
  const text = value.trim();
  if (!text) {
    return 'Enter your employee ID.';
  }
  if (text.length < 3) {
    return 'Employee ID must be at least 3 characters.';
  }
  return undefined;
};

export const validatePassword = (value: string): string | undefined => {
  if (!value) {
    return 'Enter your password.';
  }
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  return undefined;
};

export const validateLoginForm = (empCode: string, password: string): LoginFormErrors => ({
  empCode: validateEmpCode(empCode),
  password: validatePassword(password),
});

export const hasErrors = (errors: LoginFormErrors) => Boolean(errors.empCode || errors.password);
