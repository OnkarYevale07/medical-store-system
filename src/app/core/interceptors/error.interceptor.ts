import { HttpHandlerFn, HttpInterceptorFn, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../services/toast.service';
import { mapHttpStatusToErrorCode, ERROR_MESSAGES } from '../models/error.model';

/**
 * Error interceptor — centralized HTTP error handling.
 *
 * WHY CENTRALIZE ERROR HANDLING?
 *   Without this, every service/component would need try/catch or
 *   individual catchError() calls, leading to inconsistent error UX.
 *   This interceptor:
 *   1. Maps HTTP errors to AppError codes
 *   2. Shows user-friendly toasts automatically
 *   3. Handles 401 (session expired) by logging out
 *   4. Re-throws the error so individual services can handle it if needed
 *
 * WHAT IT HANDLES:
 *   400 → Validation error toast
 *   401 → Force logout + toast
 *   403 → "Permission denied" toast
 *   404 → "Not found" toast
 *   500 → "Server error" toast
 *   Network error → "No connection" toast
 */
export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const errorCode = mapHttpStatusToErrorCode(error.status);
      const userMessage = ERROR_MESSAGES[errorCode];

      // Handle specific status codes
      if (error.status === 401) {
        // Session expired — log out silently
        toastService.error('Session Expired', 'Please log in again.');
        authService.logout();
      } else if (error.status === 0) {
        // Network error — no HTTP status
        toastService.error('Connection Error', 'Please check your internet connection.');
      } else if (error.status !== 400) {
        // Don't auto-toast validation errors (400) — let forms handle them inline
        toastService.error('Error', userMessage);
      }

      // Re-throw so individual services/facades can handle if needed
      return throwError(() => ({
        code: errorCode,
        message: userMessage,
        details: error.error?.errors ?? [],
        originalError: error,
      }));
    })
  );
};
