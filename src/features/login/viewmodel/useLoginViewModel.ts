import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, TextInputInstance } from 'react-native';

import { DEV_SKIP_TOKEN } from '../../../core/api';
import { useApi } from '../../../core/hooks/useApi';
import { AppAlert } from '../../../shared/alert';
import { SessionStorage } from '../../../core/storage/sessionStorage';
import { LOGIN_DEVICE_INFO } from '../../../core/constants/appConstants';
import { NavPlan } from '../../../navigation/dynamic/navPlan';
import { AuthService } from '../service/authService';
import { LoginFormErrors } from '../model/auth.types';
import {
  hasErrors,
  validateEmpCode,
  validateLoginForm,
  validatePassword,
} from '../model/loginValidation';

/**
 * DEV SHORTCUT
 * true  = Log in button skips validation + API and opens the Admin dashboard directly.
 * false = normal login (validation + POST auth/login).
 * Set back to false before release.
 */
const SKIP_LOGIN = false;

/** Role used by the SKIP_LOGIN shortcut: 'superAdmin' or 'admin' */
const DEV_LOGIN_AS: keyof typeof DEV_USERS = 'superAdmin';

const DEV_USERS = {
  superAdmin: { emp_code: 'SUPERADMIN', name: 'Super Admin User', role_name: 'Super Admin' },
  admin: { emp_code: 'ADMIN', name: 'Admin User', role_name: 'Admin' },
};

/**
 * Login ViewModel: form state, validation, API call, and what happens after login.
 * The View only renders what this returns.
 */
export const useLoginViewModel = () => {
  const [empCode, setEmpCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [touched, setTouched] = useState({ empCode: false, password: false });
  // Message when the server answers "success: false"
  const [loginMessage, setLoginMessage] = useState<string | undefined>();

  const passwordRef = useRef<TextInputInstance>(null);
  const submittingRef = useRef(false);

  const login = useApi(AuthService.login);
  const { error: serverError, reset: resetServerError, execute: executeLogin } = login;

  // ---- Prefill remembered employee ID ----
  useEffect(() => {
    let active = true;
    SessionStorage.getRememberedId().then(savedId => {
      if (active && savedId) {
        setEmpCode(current => current || savedId);
        setRemember(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  /** Save or forget the employee ID, based on the checkbox */
  const persistRemembered = useCallback(
    (id: string) =>
      remember && id ? SessionStorage.saveRememberedId(id) : SessionStorage.clearRememberedId(),
    [remember],
  );

  const clearServerMessages = useCallback(() => {
    if (serverError) {
      resetServerError();
    }
    setLoginMessage(undefined);
  }, [serverError, resetServerError]);

  // ---- Change (live validation after the first blur) ----
  const onChangeEmpCode = useCallback(
    (text: string) => {
      setEmpCode(text);
      if (touched.empCode) {
        setErrors(prev => ({ ...prev, empCode: validateEmpCode(text) }));
      }
      clearServerMessages();
    },
    [touched.empCode, clearServerMessages],
  );

  const onChangePassword = useCallback(
    (text: string) => {
      setPassword(text);
      if (touched.password) {
        setErrors(prev => ({ ...prev, password: validatePassword(text) }));
      }
      clearServerMessages();
    },
    [touched.password, clearServerMessages],
  );

  // ---- Blur ----
  const onBlurEmpCode = useCallback(() => {
    setTouched(prev => ({ ...prev, empCode: true }));
    setErrors(prev => ({ ...prev, empCode: validateEmpCode(empCode) }));
  }, [empCode]);

  const onBlurPassword = useCallback(() => {
    setTouched(prev => ({ ...prev, password: true }));
    setErrors(prev => ({ ...prev, password: validatePassword(password) }));
  }, [password]);

  const toggleShowPassword = useCallback(() => setShowPassword(v => !v), []);
  const focusPassword = useCallback(() => passwordRef.current?.focus(), []);
  const toggleRemember = useCallback(() => setRemember(v => !v), []);

  const onForgotPassword = useCallback(() => {
    AppAlert.show(
      'Forgot password?',
      'Contact your administrator or HR team to reset your password.',
    );
  }, []);

  // ---- Submit ----
  const onSubmit = useCallback(async () => {
    if (submittingRef.current) {
      return; // block double taps
    }

    if (SKIP_LOGIN) {
      submittingRef.current = true;
      Keyboard.dismiss();
      try {
        const session = {
          ok: true,
          token: DEV_SKIP_TOKEN,
          user: {
            id: 1,
            ...DEV_USERS[DEV_LOGIN_AS],
            emp_code: empCode.trim() || DEV_USERS[DEV_LOGIN_AS].emp_code,
          },
        };
        await AuthService.startSession(session);
        await persistRemembered(empCode.trim());
        await NavPlan.open(session.user);
      } finally {
        submittingRef.current = false;
      }
      return;
    }

    const formErrors = validateLoginForm(empCode, password);
    setTouched({ empCode: true, password: true });
    setErrors(formErrors);
    setLoginMessage(undefined);
    if (hasErrors(formErrors)) {
      return;
    }

    Keyboard.dismiss();
    submittingRef.current = true;

    try {
      // 1. Call the login API
      const result = await executeLogin({
        username: empCode.trim(),
        password,
        ...LOGIN_DEVICE_INFO,
      });
      if (!result) {
        return; // network / server error: shown from useApi's error
      }

      // 2. Check the API said success
      const session = AuthService.parseLoginResponse(result);
      if (!session.ok) {
        setLoginMessage(session.message);
        return;
      }

      // 3. Save token + user (token is sent as Bearer on every API call)
      await AuthService.startSession(session);
      await persistRemembered(empCode.trim());

      // 4. Role -> tabs + dashboard, then open the app (clears history)
      await NavPlan.open(session.user);
    } finally {
      submittingRef.current = false;
    }
  }, [empCode, password, executeLogin, persistRemembered]);

  // ---- Errors shown on screen ----
  const isCredentialError = serverError?.type === 'unauthorized';

  const passwordError =
    errors.password ?? (isCredentialError ? 'Incorrect employee ID or password.' : undefined);

  const generalError =
    loginMessage ??
    (serverError && !isCredentialError && !serverError.isCancelled
      ? serverError.message
      : undefined);

  return {
    empCode,
    password,
    showPassword,
    remember,
    isLoading: login.loading,

    empCodeError: errors.empCode,
    passwordError,
    generalError,

    passwordRef,

    onChangeEmpCode,
    onChangePassword,
    onBlurEmpCode,
    onBlurPassword,
    toggleShowPassword,
    focusPassword,
    toggleRemember,
    onForgotPassword,
    onSubmit,
  };
};
