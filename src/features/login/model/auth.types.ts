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

/** One side-menu entry sent by the server (see features/dashboard/model/roleMenus.ts) */
export interface AuthMenuItem {
  key: string;
  title: string;
  description?: string;
  icon?: string;
  badge?: number | null;
  children?: AuthMenuItem[];
}

/** Bottom navigation sent by the server (same shape as navigation/dynamic/navConfig.types.ts) */
export interface AuthNav {
  dashboard?: string;
  initialTab?: string;
  tabs?: {
    key: string;
    screen: string;
    label: string;
    icon: string;
    title?: string;
    headerShown?: boolean;
  }[];
}

export interface AuthUser {
  id?: number | string;
  /** Sent on every API call as the X-Role-Id header */
  role_id?: number | string;
  /** What this role may do, e.g. "courses.view" */
  permissions?: string[];
  /** Side menu for this role */
  menu?: AuthMenuItem[];
  /** Bottom tabs for this role */
  nav?: AuthNav;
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
  role_id?: number | string;
  roles?: (AuthRole | string)[];
  user?: AuthUser;
  permissions?: string[];
  menu?: AuthMenuItem[];
  nav?: AuthNav;
  expires_in?: number;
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
  role_id?: number | string;
  roles?: (AuthRole | string)[];
  user?: AuthUser;
  permissions?: string[];
  menu?: AuthMenuItem[];
  nav?: AuthNav;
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
