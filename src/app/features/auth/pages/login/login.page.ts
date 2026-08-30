import {
  ChangeDetectionStrategy, Component, OnInit, computed, inject, signal,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { APP_NAME, APP_ROUTES } from '../../../../core/constants/app.constants';
import {
  LucideEye,
  LucideEyeOff,
  LucidePill,
  LucideLock,
  LucideMail,
  LucideAlertCircle,
  LucideChevronRight,
} from '@lucide/angular';

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideEye,
    LucideEyeOff,
    LucidePill,
    LucideLock,
    LucideMail,
    LucideAlertCircle,
    LucideChevronRight,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="login-page">
      <!-- Left panel — branding -->
      <div class="login-panel login-panel--brand">
        <div class="login-brand">
          <div class="login-brand__icon">
            <svg lucidePill [size]="40"></svg>
          </div>
          <h1 class="login-brand__name">{{ appName }}</h1>
          <p class="login-brand__subtitle">Medical Store Management System</p>
        </div>

        <div class="login-features">
          @for (feature of features; track feature.title) {
            <div class="login-feature">
              <div class="login-feature__dot"></div>
              <div>
                <p class="login-feature__title">{{ feature.title }}</p>
                <p class="login-feature__desc">{{ feature.desc }}</p>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Right panel — login form -->
      <div class="login-panel login-panel--form">
        <div class="login-form-wrapper">
          <div class="login-form-header">
            <h2 class="login-form-title">Welcome back</h2>
            <p class="login-form-subtitle">Sign in to your account to continue</p>
          </div>

          <!-- Demo credentials info -->
          <div class="login-demo-info">
            <svg lucideAlertCircle [size]="14"></svg>
            <span>Demo: <strong>admin&#64;medistore.com</strong> / <strong>Admin&#64;123</strong></span>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="login-form" id="login-form">

            <!-- Email -->
            <div class="form-field">
              <label for="email" class="label label-required">Email address</label>
              <div class="input-icon-wrapper">
                <svg lucideMail class="input-icon" [size]="16"></svg>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  class="input input--icon-left"
                  placeholder="you@medistore.com"
                  autocomplete="email"
                  [class.input--error]="emailInvalid()"
                />
              </div>
              @if (emailInvalid()) {
                <p class="form-error" role="alert">
                  {{ emailError() }}
                </p>
              }
            </div>

            <!-- Password -->
            <div class="form-field">
              <div class="form-field-row">
                <label for="password" class="label label-required">Password</label>
                <a href="#" class="form-forgot-link">Forgot password?</a>
              </div>
              <div class="input-icon-wrapper">
                <svg lucideLock class="input-icon" [size]="16"></svg>
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  class="input input--icon-left input--icon-right"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  [class.input--error]="passwordInvalid()"
                />
                <button
                  type="button"
                  class="input-icon input-icon--right input-icon--btn"
                  (click)="togglePasswordVisibility()"
                  [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                >
                  @if (showPassword()) {
                    <svg lucideEyeOff [size]="16"></svg>
                  } @else {
                    <svg lucideEye [size]="16"></svg>
                  }
                </button>
              </div>
              @if (passwordInvalid()) {
                <p class="form-error" role="alert">Password is required</p>
              }
            </div>

            <!-- Auth error -->
            @if (authError()) {
              <div class="login-auth-error" role="alert">
                <svg lucideAlertCircle [size]="16"></svg>
                {{ authError() }}
              </div>
            }

            <!-- Submit -->
            <button
              type="submit"
              class="btn btn-primary btn-lg login-submit-btn"
              [disabled]="isLoading()"
              id="login-submit-btn"
            >
              @if (isLoading()) {
                <span class="loading-spinner"></span>
                Signing in...
              } @else {
                Sign in
                <svg lucideChevronRight [size]="18"></svg>
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
    }

    .login-panel--brand {
      display: none;
      flex-direction: column;
      justify-content: space-between;
      padding: 3rem;
      background: linear-gradient(145deg, #0f172a 0%, #1e3a5f 50%, #1a7be5 100%);
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
      }
    }

    @media (min-width: 1024px) {
      .login-panel--brand { display: flex; width: 45%; }
    }

    .login-brand {
      position: relative;
      text-align: center;
    }

    .login-brand__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      background: rgba(255,255,255,0.15);
      border-radius: 20px;
      color: white;
      margin-bottom: 1.25rem;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.2);
    }

    .login-brand__name {
      font-size: 2.25rem;
      font-weight: 800;
      color: white;
      margin: 0 0 0.5rem;
    }

    .login-brand__subtitle {
      font-size: 1rem;
      color: rgba(255,255,255,0.7);
      margin: 0;
    }

    .login-features {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .login-feature {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }

    .login-feature__dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--color-brand-400);
      margin-top: 6px;
      flex-shrink: 0;
    }

    .login-feature__title {
      font-size: 0.9375rem;
      font-weight: 600;
      color: white;
      margin: 0 0 0.25rem;
    }

    .login-feature__desc {
      font-size: 0.8125rem;
      color: rgba(255,255,255,0.65);
      margin: 0;
    }

    .login-panel--form {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1.5rem;
      background-color: var(--bg-app);
    }

    .login-form-wrapper {
      width: 100%;
      max-width: 420px;
    }

    .login-form-header {
      margin-bottom: 1.75rem;
    }

    .login-form-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .login-form-subtitle {
      font-size: 0.9375rem;
      color: var(--text-secondary);
      margin: 0;
    }

    .login-demo-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 0.875rem;
      background: var(--status-info-bg);
      color: var(--status-info-text);
      border-radius: 0.5rem;
      font-size: 0.8125rem;
      margin-bottom: 1.5rem;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.125rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
    }

    .form-field-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.375rem;
    }

    .form-forgot-link {
      font-size: 0.8125rem;
      color: var(--color-brand-600);
      text-decoration: none;
      font-weight: 500;

      &:hover { text-decoration: underline; }
    }

    .input-icon-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      color: var(--text-muted);
      pointer-events: none;
      display: flex;

      &:first-child { left: 0.75rem; }
    }

    .input--icon-left  { padding-left: 2.5rem; }
    .input--icon-right { padding-right: 2.5rem; }

    .input--error {
      border-color: var(--color-danger-500) !important;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
    }

    .input-icon--right {
      left: auto;
      right: 0.75rem;
      pointer-events: all;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
      height: 100%;
      color: var(--text-muted);
      transition: color 150ms;
      &:hover { color: var(--text-primary); }
    }

    .input-icon--btn { pointer-events: all; }

    .form-error {
      font-size: 0.75rem;
      color: var(--color-danger-600);
      margin: 0.375rem 0 0;
    }

    .login-auth-error {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 0.875rem;
      background: var(--status-danger-bg);
      color: var(--status-danger-text);
      border-radius: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .login-submit-btn {
      width: 100%;
      margin-top: 0.25rem;
      justify-content: center;
    }

    .loading-spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `],
})
export class LoginPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly appName = APP_NAME;
  protected readonly showPassword = signal(false);

  protected readonly isLoading = computed(() => this.authService.isLoading());
  protected readonly authError = computed(() => this.authService.authError());

  protected readonly form: FormGroup = this.fb.group({
    email: ['admin@medistore.com', [Validators.required, Validators.email]],
    password: ['Admin@123', Validators.required],
    rememberMe: [false],
  });

  protected readonly features = [
    { title: 'Inventory Management', desc: 'Track medicines, batches, and stock levels in real-time' },
    { title: 'POS & Billing', desc: 'Fast, keyboard-optimized point-of-sale with invoice generation' },
    { title: 'Expiry Management', desc: 'Automated alerts for expired and near-expiry medicines' },
    { title: 'Online Orders', desc: 'Manage prescription uploads and customer online orders' },
  ];

  protected readonly emailInvalid = computed(() => {
    const ctrl = this.form.get('email');
    return !!(ctrl?.invalid && (ctrl.touched || ctrl.dirty));
  });

  protected readonly passwordInvalid = computed(() => {
    const ctrl = this.form.get('password');
    return !!(ctrl?.invalid && (ctrl.touched || ctrl.dirty));
  });

  protected readonly emailError = computed(() => {
    const ctrl = this.form.get('email');
    if (ctrl?.errors?.['required']) return 'Email is required';
    if (ctrl?.errors?.['email']) return 'Enter a valid email address';
    return '';
  });

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate([APP_ROUTES.DASHBOARD]);
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.value as LoginForm;
    this.authService.login({ email, password }).subscribe({
      next: () => this.router.navigate([APP_ROUTES.DASHBOARD]),
      error: () => {},
    });
  }
}
