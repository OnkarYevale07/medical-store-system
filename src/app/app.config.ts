import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

/**
 * Application-level providers configuration.
 *
 * WHY withComponentInputBinding?
 *   Route params (`:id`) are automatically bound to @Input() on components.
 *   No need to inject ActivatedRoute manually in most cases.
 *
 * WHY withInterceptors (functional)?
 *   Modern Angular functional interceptors work with provideHttpClient's
 *   `withInterceptors([...])`. This avoids the deprecated class-based
 *   HTTP_INTERCEPTORS multi-provider pattern.
 *
 * WHY provideAnimationsAsync?
 *   Loads Angular animations lazily — only when first needed.
 *   Reduces initial bundle size. Required for Angular Material components.
 *
 * WHY provideZoneChangeDetection with coalescing?
 *   Batches multiple Zone.js change detection runs into one.
 *   Performance improvement when many events fire simultaneously.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),

    provideRouter(
      routes,
      withComponentInputBinding(), // Route params → @Input()
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
    ),

    provideHttpClient(
      withInterceptors([
        authInterceptor,
        errorInterceptor,
      ])
    ),

    provideAnimationsAsync(),
  ],
};
