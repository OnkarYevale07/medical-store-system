import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { APP_ROUTES } from '../constants/app.constants';
import { Permission } from '../constants/permission.constants';

/**
 * Permission guard — functional style.
 *
 * USAGE IN ROUTES:
 *   {
 *     path: 'medicines',
 *     canActivate: [authGuard, permissionGuard],
 *     data: { permission: 'Medicine.Read' }
 *   }
 *
 * BEHAVIOR:
 *   1. Reads `data.permission` from the route.
 *   2. Checks AuthService.hasPermission(permission).
 *   3. If allowed → activate route.
 *   4. If denied → redirect to /dashboard with no error (silent 403 handling).
 *
 * WHY SEPARATE FROM authGuard?
 *   Single Responsibility Principle.
 *   authGuard handles authentication.
 *   permissionGuard handles authorization.
 *   They can be composed on any route independently.
 *
 * FUTURE:
 *   When the backend returns 403, the error interceptor will handle it.
 *   The permission guard provides a UX-level check before even making requests.
 */
export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredPermission = route.data?.['permission'] as Permission | undefined;

  // No permission requirement on this route — allow
  if (!requiredPermission) {
    return true;
  }

  if (authService.hasPermission(requiredPermission)) {
    return true;
  }

  // User is authenticated but lacks permission — redirect to dashboard (not login)
  return router.createUrlTree([APP_ROUTES.DASHBOARD]);
};

/**
 * Guard for routes that require the user to be NOT authenticated (e.g., login page).
 * Redirects authenticated users to dashboard.
 */
export const noAuthGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return router.createUrlTree([APP_ROUTES.DASHBOARD]);
  }

  return true;
};
