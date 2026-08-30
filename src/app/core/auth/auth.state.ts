import { Permission } from '../constants/permission.constants';

/**
 * User roles in the system.
 * Must match the Role enum in the future .NET API.
 */
export type UserRole = 'Admin' | 'Pharmacist' | 'Cashier' | 'Manager';

/**
 * Authenticated user model.
 * This is what's stored in memory after login.
 * Subset of the full User entity — only what's needed for auth context.
 */
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  storeId: number;
  storeName: string;
}

/**
 * Auth state shape managed by AuthService.
 */
export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  permissions: Permission[];
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Login request DTO — matches backend expectations.
 */
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Login response DTO — mirrors what the .NET API will return.
 */
export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  permissions: Permission[];
}

/**
 * Stored session shape in localStorage.
 */
export interface StoredSession {
  user: AuthUser;
  token: string;
  permissions: Permission[];
  expiresAt: string;
}
