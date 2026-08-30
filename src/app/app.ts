import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';

/**
 * Root AppComponent — minimal orchestrator.
 *
 * WHY SO MINIMAL?
 *   The shell layout (sidebar, header, content) lives in ShellComponent.
 *   The app root only needs to:
 *   1. Bootstrap ThemeService (so it registers the OS media query listener)
 *   2. Render the router outlet (which loads login or shell)
 *
 * INTERVIEW NOTE:
 *   AppComponent uses OnPush. Because it only contains a router-outlet,
 *   it has no dynamic template expressions to recalculate. OnPush means
 *   Angular won't run change detection here unless inputs change.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<router-outlet />`,
})
export class App {
  /**
   * Injecting ThemeService here ensures it is created at app startup,
   * triggering its constructor which:
   *  1. Reads the stored theme from localStorage
   *  2. Registers the `(prefers-color-scheme)` media query listener
   *  3. Applies the correct `light` or `dark` class via effect()
   */
  private readonly themeService = inject(ThemeService);
}
