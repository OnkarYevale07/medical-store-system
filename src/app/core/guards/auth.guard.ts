import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { APP_ROUTES } from '../constants/app.constants';

/**
 * Auth guard — functional style.
 *
 * WHY FUNCTIONAL GUARD?
 *   Modern Angular (v15+) prefers functional guards over class-based guards
 *   (CanActivate interface + class). Functional guards:
 *   - Are simpler (no class boilerplate)
 *   - Use `inject()` at call time, not constructor DI
 *   - Are easier to compose and test
 *
 * BEHAVIOR:
 *   - If authenticated → allow route activation
 *   - If not authenticated → redirect to /login
 *
 * INTERVIEW NOTE:
 *   AuthService uses Signals, so isAuthenticated() is a synchronous read.
 *   This guard does not need to return an Observable — it returns boolean directly.
 *   If you needed async auth checks (e.g., verify token with backend), you'd
 *   return Observable<boolean | UrlTree>.
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirect to login — UrlTree ensures clean navigation
  return router.createUrlTree([APP_ROUTES.LOGIN]);
};
