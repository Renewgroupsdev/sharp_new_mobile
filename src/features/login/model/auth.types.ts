/** Body sent to ENDPOINTS.LOGIN */
export interface LoginRequest {
  emp_code: string;
  password: string;
  device_name: string;
  device_type: string;
  server: string;
  latitude: number;
  longitude: number;
}

export interface AuthBranch {
  id: number;
  name: string;
}

/** One role in a list of roles. A plain string ("Admin") is accepted too. */
export interface AuthRole {
  id?: number | string;
  role_name?: string;
  name?: string;
  role?: string;
}

export interface AuthUser {
  id?: number | string;
  emp_code?: string;
  name?: string;
  /** e.g. "Admin" */
  role_name?: string;
  role?: string;
  roles?: (AuthRole | string)[];
  branch?: AuthBranch;
}

/** The "data" object of the login response */
export interface LoginResponseData {
  token?: string;
  access_token?: string;
  refresh_token?: string;
  role?: string;
  roles?: (AuthRole | string)[];
  user?: AuthUser;
  [key: string]: unknown;
}

/** Login response. Every field is optional: AuthService.parseLoginResponse() reads what exists. */
export interface LoginResponse {
  success?: boolean | string | number;
  message?: string;
  token?: string;
  access_token?: string;
  refresh_token?: string;
  role?: string;
  roles?: (AuthRole | string)[];
  user?: AuthUser;
  data?: LoginResponseData;
}

/** What the app needs after login, read from LoginResponse */
export interface LoginSession {
  ok: boolean;
  message?: string;
  token?: string;
  refreshToken?: string;
  user?: AuthUser;
}

export interface LoginFormErrors {
  empCode?: string;
  password?: string;
}
