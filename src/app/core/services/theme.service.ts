import { Injectable, computed, signal, effect } from '@angular/core';
import { STORAGE_KEYS } from '../constants/app.constants';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

/**
 * ThemeService — manages light/dark/system theme.
 *
 * WHY SIGNALS?
 *   Theme is global, synchronous UI state. Signals are perfect:
 *   - `resolvedTheme()` is a computed signal derived from `theme()` + system preference.
 *   - Components can read `themeService.resolvedTheme()` reactively without subscriptions.
 *   - `effect()` applies the CSS class to the document when the theme changes.
 *
 * HOW DARK MODE WORKS:
 *   - Tailwind v4 uses `darkMode: 'class'` strategy.
 *   - This service adds/removes the `dark` class on <html>.
 *   - All Tailwind `dark:` utilities and our CSS custom property overrides activate.
 *
 * SYSTEM PREFERENCE:
 *   - Listens to `(prefers-color-scheme: dark)` media query.
 *   - When theme is 'system', resolvedTheme follows OS preference automatically.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // The user's chosen theme preference
  private readonly _theme = signal<ThemeMode>(this.loadTheme());

  // The actual applied theme (light or dark) after resolving 'system'
  private readonly _systemPreference = signal<ResolvedTheme>(
    this.mediaQuery.matches ? 'dark' : 'light'
  );

  /** Current user preference: 'light' | 'dark' | 'system' */
  readonly theme = computed(() => this._theme());

  /** The actually applied theme — what components use for conditional logic */
  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const mode = this._theme();
    if (mode === 'system') return this._systemPreference();
    return mode;
  });

  readonly isDark = computed(() => this.resolvedTheme() === 'dark');

  constructor() {
    // Apply theme class to <html> whenever resolvedTheme changes
    effect(() => {
      this.applyTheme(this.resolvedTheme());
    });

    // Listen for OS dark mode changes
    this.mediaQuery.addEventListener('change', (e) => {
      this._systemPreference.set(e.matches ? 'dark' : 'light');
    });
  }

  /**
   * Sets the theme preference and persists it.
   */
  setTheme(mode: ThemeMode): void {
    this._theme.set(mode);
    localStorage.setItem(STORAGE_KEYS.THEME, mode);
  }

  /**
   * Cycles through light → dark → system.
   */
  toggleTheme(): void {
    const next: Record<ThemeMode, ThemeMode> = {
      light: 'dark',
      dark: 'system',
      system: 'light',
    };
    this.setTheme(next[this._theme()]);
  }

  private applyTheme(theme: ResolvedTheme): void {
    const html = document.documentElement;
    html.classList.remove('light', 'dark');
    html.classList.add(theme);
  }

  private loadTheme(): ThemeMode {
    const stored = localStorage.getItem(STORAGE_KEYS.THEME) as ThemeMode | null;
    if (stored && ['light', 'dark', 'system'].includes(stored)) {
      return stored;
    }
    return 'system'; // Default to system preference
  }
}
