import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

/**
 * Auth interceptor — functional style (Angular 15+).
 *
 * WHY FUNCTIONAL INTERCEPTOR?
 *   Modern Angular prefers functional interceptors (vs. class-based) because:
 *   - They work with `provideHttpClient(withInterceptors([...]))`
 *   - `inject()` works at function call time, no constructor needed
 *   - Easier to tree-shake (not a class instance)
 *
 * WHAT IT DOES:
 *   Attaches the current auth token as a Bearer token to every outgoing request.
 *   When the real .NET API is connected, this token will be validated by JwtBearer middleware.
 *
 * NOTE:
 *   Do NOT validate JWT on the frontend. Only the backend validates tokens.
 *   Frontend only reads the token to include it in requests.
 */
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  // Skip auth header for requests that don't need it
  if (!token || req.url.includes('/auth/login')) {
    return next(req);
  }

  const authenticatedReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
      'Content-Type': req.headers.get('Content-Type') ?? 'application/json',
      'Accept': 'application/json',
    },
  });

  return next(authenticatedReq);
};
