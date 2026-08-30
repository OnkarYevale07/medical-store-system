import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, delay, of, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ROLE_PERMISSIONS, Permission } from '../constants/permission.constants';
import { STORAGE_KEYS, APP_ROUTES } from '../constants/app.constants';
import { AuthResponse, AuthState, AuthUser, LoginRequest, StoredSession } from './auth.state';

/**
 * AuthService — Signal-based authentication state management.
 *
 * WHY SIGNALS for auth state?
 *   - Auth state (current user, permissions) is read synchronously in guards,
 *     directives, and computed values. Signals excel at synchronous reads.
 *   - Unlike RxJS BehaviorSubject, signals don't require subscription management.
 *   - Derived values (isAuthenticated, currentUser) are computed() signals,
 *     automatically recalculating only when the source signal changes.
 *
 * WHY NOT NgRx?
 *   - Auth state has very few actions: login, logout, refresh.
 *   - The overhead of NgRx (actions, reducers, effects, selectors) is not
 *     justified for this simple state machine.
 *
 * ARCHITECTURE:
 *   LoginPage → AuthService.login() → stores in Signal + localStorage
 *   Guards    → AuthService.isAuthenticated() → synchronous Signal read
 *   Components → inject(AuthService) → read currentUser() signal directly
 *
 * FUTURE API INTEGRATION:
 *   Replace the mock logic inside login() with an HttpClient call.
 *   The rest of the service remains identical.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);

  // ─── Internal state signal ───────────────────────────────────────────────
  private readonly _state = signal<AuthState>({
    user: null,
    token: null,
    permissions: [],
    isAuthenticated: false,
    isLoading: false,
    error: null,
  });

  // ─── Public computed signals ──────────────────────────────────────────────
  /** The currently logged-in user, or null */
  readonly currentUser = computed(() => this._state().user);

  /** True when a valid session exists */
  readonly isAuthenticated = computed(() => this._state().isAuthenticated);

  /** The list of permissions for the current user */
  readonly permissions = computed(() => this._state().permissions);

  /** True while a login/logout request is in flight */
  readonly isLoading = computed(() => this._state().isLoading);

  /** Current error message from last failed login */
  readonly authError = computed(() => this._state().error);

  /** The current user's role */
  readonly userRole = computed(() => this._state().user?.role ?? null);

  constructor() {
    // Restore session from localStorage on app start
    this.restoreSession();
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  /**
   * Logs in a user.
   * Currently uses mock data. Replace the inner logic with HttpClient when APIs are ready.
   *
   * Returns Observable<AuthResponse> to match the future API contract:
   *   HttpClient.post<AuthResponse>(LOGIN_URL, credentials)
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    this._state.update(s => ({ ...s, isLoading: true, error: null }));

    return this.mockLogin(request).pipe(
      tap({
        next: (response) => this.onLoginSuccess(response),
        error: (err: Error) => this.onLoginError(err.message),
      })
    );
  }

  /**
   * Logs out the current user and redirects to login.
   */
  logout(): void {
    this.clearSession();
    this._state.set({
      user: null,
      token: null,
      permissions: [],
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    this.router.navigate([APP_ROUTES.LOGIN]);
  }

  /**
   * Checks if the current user has the given permission.
   * Used by permissionGuard and hasPermission directive.
   *
   * @example
   *   if (authService.hasPermission('Medicine.Create')) { ... }
   */
  hasPermission(permission: Permission): boolean {
    return this._state().permissions.includes(permission);
  }

  /**
   * Checks if the current user has ANY of the given permissions.
   */
  hasAnyPermission(permissions: Permission[]): boolean {
    const userPermissions = this._state().permissions;
    return permissions.some(p => userPermissions.includes(p));
  }

  /**
   * Checks if the current user has ALL of the given permissions.
   */
  hasAllPermissions(permissions: Permission[]): boolean {
    const userPermissions = this._state().permissions;
    return permissions.every(p => userPermissions.includes(p));
  }

  /**
   * Returns the current auth token (for use in interceptor).
   */
  getToken(): string | null {
    return this._state().token;
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private onLoginSuccess(response: AuthResponse): void {
    this._state.set({
      user: response.user,
      token: response.accessToken,
      permissions: response.permissions,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
    this.persistSession(response);
  }

  private onLoginError(message: string): void {
    this._state.update(s => ({
      ...s,
      isLoading: false,
      error: message,
      isAuthenticated: false,
    }));
  }

  private persistSession(response: AuthResponse): void {
    const session: StoredSession = {
      user: response.user,
      token: response.accessToken,
      permissions: response.permissions,
      expiresAt: response.expiresAt,
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(session));
  }

  private restoreSession(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (!stored) return;

      const session: StoredSession = JSON.parse(stored);
      // Check if session is expired
      if (new Date(session.expiresAt) < new Date()) {
        this.clearSession();
        return;
      }

      this._state.set({
        user: session.user,
        token: session.token,
        permissions: session.permissions,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch {
      this.clearSession();
    }
  }

  private clearSession(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  // ─── Mock login — replace with HttpClient in Phase 2+ ────────────────────

  private mockLogin(request: LoginRequest): Observable<AuthResponse> {
    const mockUsers = this.getMockUsers();
    const match = mockUsers.find(
      u => u.email === request.email && u.password === request.password
    );

    if (!match) {
      return throwError(() => new Error('Invalid email or password.')).pipe(delay(800));
    }

    const response: AuthResponse = {
      user: match.user,
      accessToken: `mock-jwt-token-${match.user.role}-${Date.now()}`,
      refreshToken: `mock-refresh-${Date.now()}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24h
      permissions: ROLE_PERMISSIONS[match.user.role] ?? [],
    };

    return of(response).pipe(delay(800)); // Simulate network latency
  }

  private getMockUsers(): Array<{ email: string; password: string; user: AuthUser }> {
    return [
      {
        email: 'admin@medistore.com',
        password: 'Admin@123',
        user: {
          id: 1,
          name: 'Onkar Yevale',
          email: 'admin@medistore.com',
          role: 'Admin',
          storeId: 1,
          storeName: 'MediStore — Main Branch',
        },
      },
      {
        email: 'pharmacist@medistore.com',
        password: 'Pharma@123',
        user: {
          id: 2,
          name: 'Atul Khude',
          email: 'pharmacist@medistore.com',
          role: 'Pharmacist',
          storeId: 1,
          storeName: 'MediStore — Main Branch',
        },
      },
      {
        email: 'cashier@medistore.com',
        password: 'Cashier@123',
        user: {
          id: 3,
          name: 'Ayush Khude',
          email: 'cashier@medistore.com',
          role: 'Cashier',
          storeId: 1,
          storeName: 'MediStore — Main Branch',
        },
      },
    ];
  }
}
