import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { STORAGE_KEYS } from '../../core/constants/app.constants';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { UiToastComponent } from '../../shared/components/ui-toast/ui-toast.component';

/**
 * ShellComponent — the main application container.
 *
 * Responsibilities:
 *  - Renders Sidebar + Header + Router Outlet
 *  - Manages sidebar collapse state (persisted in localStorage)
 *  - Manages mobile drawer state (sidebar open/closed on mobile)
 *  - Closes mobile drawer on window resize to desktop
 *
 * WHY HERE?
 *   Shell is the topmost layout component. Auth guard ensures only
 *   authenticated users reach this component. All protected routes
 *   render within Shell's router-outlet.
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, UiToastComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-shell">
      <!-- Sidebar -->
      <app-sidebar
        [collapsed]="sidebarCollapsed()"
        [mobileOpen]="mobileSidebarOpen()"
        (toggleCollapse)="onToggleCollapse()"
        (closeMobile)="onCloseMobileSidebar()"
      />

      <!-- Mobile overlay backdrop -->
      @if (mobileSidebarOpen()) {
        <div
          class="overlay-backdrop lg:hidden"
          (click)="onCloseMobileSidebar()"
          aria-hidden="true"
        ></div>
      }

      <!-- Header -->
      <app-header
        [sidebarCollapsed]="sidebarCollapsed()"
        (openMobileSidebar)="onOpenMobileSidebar()"
      />

      <!-- Main content area -->
      <main
        class="main-content"
        [class.sidebar-collapsed]="sidebarCollapsed()"
        id="main-content"
        tabindex="-1"
      >
        <router-outlet />
      </main>

      <!-- Global toast container -->
      <app-ui-toast />
    </div>
  `,
  styles: [`
    .app-shell {
      min-height: 100vh;
    }

    .main-content.sidebar-collapsed {
      margin-left: var(--sidebar-collapsed-width);
    }

    @media (max-width: 1023px) {
      .main-content,
      .main-content.sidebar-collapsed {
        margin-left: 0 !important;
      }
    }
  `],
})
export class ShellComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly themeService = inject(ThemeService);

  protected readonly sidebarCollapsed = signal(this.loadSidebarState());
  protected readonly mobileSidebarOpen = signal(false);

  ngOnInit(): void {
    // ThemeService is already bootstrapped via inject in app.ts
    // Just ensure it's referenced to trigger the effect
    void this.themeService;
  }

  onToggleCollapse(): void {
    this.sidebarCollapsed.update(v => !v);
    localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(this.sidebarCollapsed()));
  }

  onOpenMobileSidebar(): void {
    this.mobileSidebarOpen.set(true);
  }

  onCloseMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    const target = event.target as Window;
    if (target.innerWidth >= 1024 && this.mobileSidebarOpen()) {
      this.mobileSidebarOpen.set(false);
    }
  }

  private loadSidebarState(): boolean {
    return localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true';
  }
}
