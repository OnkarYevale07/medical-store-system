import {
  ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, Input, Output,
  ViewChild, computed, inject, signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService, NotificationType } from '../../core/services/notification.service';
import { ThemeService } from '../../core/services/theme.service';
import { MockDatabaseService } from '../../core/mock-data/mock-database.service';
import { APP_ROUTES } from '../../core/constants/app.constants';
import { RelativeDatePipe } from '../../shared/pipes/relative-date.pipe';
import {
  LucideMenu, LucideSearch, LucideBell, LucideSun, LucideMoon, LucideMonitor,
  LucideLogOut, LucideChevronDown, LucideUser, LucideSettings, LucideCheckCheck,
  LucideAlertTriangle, LucideShoppingBag, LucideClipboardCheck, LucideFileText,
  LucidePill, LucideUsers, LucideTruck, LucideReceipt, LucideArrowRight, LucideX,
  LucideIconBase,
} from '@lucide/angular';
import { Type } from '@angular/core';

export interface GlobalSearchResult {
  category: 'Medicine' | 'Customer' | 'Supplier' | 'Invoice' | 'Order';
  title: string;
  subtitle: string;
  meta?: string;
  route: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink, RelativeDatePipe, NgComponentOutlet,
    LucideMenu, LucideSearch, LucideBell, LucideSun, LucideMoon, LucideMonitor,
    LucideLogOut, LucideChevronDown, LucideUser, LucideSettings, LucideCheckCheck,
    LucidePill, LucideUsers, LucideTruck, LucideReceipt, LucideArrowRight, LucideX,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="app-header" [class.sidebar-collapsed]="sidebarCollapsed">
      <!-- Mobile hamburger -->
      <button class="header__icon-btn" (click)="openMobileSidebar.emit()" aria-label="Open navigation menu">
        <svg lucideMenu [size]="20"></svg>
      </button>

      <!-- Global Omnisearch -->
      <div class="header__search-wrapper">
        <div class="header__search" [class.header__search--active]="searchFocused() || searchQuery().length > 0">
          <svg lucideSearch class="header__search-icon" [size]="16"></svg>
          <input
            #globalSearchInput
            type="search"
            class="header__search-input"
            placeholder="Search medicines, customers, suppliers, invoices... (Ctrl+K)"
            aria-label="Global search"
            [ngModel]="searchQuery()"
            (ngModelChange)="onSearchInput($event)"
            (focus)="onSearchFocus()"
          />
          @if (searchQuery()) {
            <button type="button" class="header__search-clear" (click)="clearSearch()" aria-label="Clear search">
              <svg lucideX [size]="14"></svg>
            </button>
          }
          <kbd class="header__search-kbd">Ctrl K</kbd>
        </div>

        <!-- Global Search Results Dropdown Overlay -->
        @if (searchOpen() && searchQuery().trim().length > 0) {
          <div class="header__search-dropdown" role="listbox">
            @if (searchResults().length === 0) {
              <div class="p-4 text-center text-muted text-sm">
                No results found for "<strong>{{ searchQuery() }}</strong>"
              </div>
            } @else {
              <div class="header__search-results-list">
                @for (res of searchResults(); track res.route + res.title) {
                  <div
                    class="header__search-item"
                    role="option"
                    (click)="onSelectSearchResult(res)"
                  >
                    <div class="header__search-item-icon" [class]="'header__search-item-icon--' + res.category.toLowerCase()">
                      @switch (res.category) {
                        @case ('Medicine') { <svg lucidePill [size]="16"></svg> }
                        @case ('Customer') { <svg lucideUsers [size]="16"></svg> }
                        @case ('Supplier') { <svg lucideTruck [size]="16"></svg> }
                        @default { <svg lucideReceipt [size]="16"></svg> }
                      }
                    </div>

                    <div class="header__search-item-content">
                      <div class="flex items-center gap-2">
                        <span class="header__search-item-title">{{ res.title }}</span>
                        <span class="header__search-item-cat">{{ res.category }}</span>
                      </div>
                      <span class="header__search-item-sub">{{ res.subtitle }}</span>
                    </div>

                    @if (res.meta) {
                      <span class="header__search-item-meta">{{ res.meta }}</span>
                    }
                    <svg lucideArrowRight [size]="14" class="header__search-item-arrow"></svg>
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>

      <div class="header__actions">
        <!-- Theme toggle -->
        <button class="header__icon-btn" (click)="onThemeToggle()" [attr.title]="'Theme: ' + themeService.theme()">
          @switch (themeService.theme()) {
            @case ('light')  { <svg lucideSun [size]="18"></svg> }
            @case ('dark')   { <svg lucideMoon [size]="18"></svg> }
            @case ('system') { <svg lucideMonitor [size]="18"></svg> }
          }
        </button>

        <!-- Notifications -->
        <div class="header__dropdown-wrapper">
          <button class="header__icon-btn header__notif-btn" (click)="onToggleNotifications()" aria-label="Notifications">
            <svg lucideBell [size]="18"></svg>
            @if (notificationService.unreadCount() > 0) {
              <span class="header__notif-badge">
                {{ notificationService.unreadCount() > 9 ? '9+' : notificationService.unreadCount() }}
              </span>
            }
          </button>

          @if (notifOpen()) {
            <div class="header__dropdown header__notif-panel" role="dialog">
              <div class="header__dropdown-header">
                <span class="header__dropdown-title">Notifications</span>
                @if (notificationService.unreadCount() > 0) {
                  <button class="header__text-btn" (click)="onMarkAllRead()">
                    <svg lucideCheckCheck [size]="14"></svg>
                    Mark all read
                  </button>
                }
              </div>
              <div class="header__notif-list">
                @for (notif of notificationService.notifications().slice(0, 6); track notif.id) {
                  <div class="header__notif-item" [class.header__notif-item--unread]="!notif.isRead" (click)="onNotifClick(notif.id)">
                    <span class="header__notif-icon" [class]="getNotifIconClass(notif.type)">
                      <ng-container *ngComponentOutlet="getNotifIcon(notif.type)" />
                    </span>
                    <div class="header__notif-body">
                      <p class="header__notif-title">{{ notif.title }}</p>
                      <p class="header__notif-msg">{{ notif.message }}</p>
                      <p class="header__notif-time">{{ notif.createdAt | relativeDate }}</p>
                    </div>
                    @if (!notif.isRead) { <span class="header__notif-dot"></span> }
                  </div>
                }
              </div>
              <div class="header__dropdown-footer">
                <a [routerLink]="notificationsRoute" class="header__text-btn" (click)="notifOpen.set(false)">View all</a>
              </div>
            </div>
          }
        </div>

        <!-- User menu -->
        <div class="header__dropdown-wrapper">
          <button class="header__user-btn" (click)="onToggleUserMenu()" aria-label="User menu">
            <div class="header__user-avatar">{{ userInitials() }}</div>
            <div class="header__user-info">
              <span class="header__user-name">{{ currentUser()?.name }}</span>
              <span class="header__user-role">{{ currentUser()?.role }}</span>
            </div>
            <svg lucideChevronDown [size]="14" style="color: var(--text-muted)"></svg>
          </button>

          @if (userMenuOpen()) {
            <div class="header__dropdown header__user-panel" role="menu">
              <div class="header__user-panel-header">
                <div class="header__user-avatar header__user-avatar--lg">{{ userInitials() }}</div>
                <div>
                  <p style="font-weight: 600; font-size: 0.875rem; color: var(--text-primary); margin: 0">{{ currentUser()?.name }}</p>
                  <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0">{{ currentUser()?.email }}</p>
                </div>
              </div>
              <div class="header__dropdown-divider"></div>
              <a routerLink="/settings" class="header__menu-item" role="menuitem" (click)="userMenuOpen.set(false)">
                <svg lucideUser [size]="16"></svg> Profile
              </a>
              <a routerLink="/settings" class="header__menu-item" role="menuitem" (click)="userMenuOpen.set(false)">
                <svg lucideSettings [size]="16"></svg> Settings
              </a>
              <div class="header__dropdown-divider"></div>
              <button class="header__menu-item header__menu-item--danger" role="menuitem" (click)="onLogout()">
                <svg lucideLogOut [size]="16"></svg> Sign out
              </button>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .app-header { position: fixed; top: 0; right: 0; left: var(--sidebar-width); height: var(--header-height); background-color: var(--header-bg); border-bottom: 1px solid var(--header-border); z-index: 30; display: flex; align-items: center; padding: 0 1.25rem; gap: 0.75rem; transition: left 200ms ease; }
    .app-header.sidebar-collapsed { left: var(--sidebar-collapsed-width); }
    @media (max-width: 1023px) { .app-header, .app-header.sidebar-collapsed { left: 0 !important; } }
    
    .header__search-wrapper { position: relative; flex: 1; max-width: 520px; }
    .header__search { display: flex; align-items: center; gap: 0.5rem; background-color: var(--bg-subtle); border: 1px solid var(--border-default); border-radius: 0.625rem; padding: 0 0.75rem; transition: all 150ms ease; }
    .header__search--active, .header__search:focus-within { border-color: var(--color-brand-500); box-shadow: 0 0 0 3px rgba(51,153,240,0.12); background-color: var(--bg-surface); }
    .header__search-icon { color: var(--text-muted); flex-shrink: 0; }
    .header__search-input { flex: 1; background: none; border: none; outline: none; font-size: 0.875rem; color: var(--text-primary); height: 38px; min-width: 0; &::placeholder { color: var(--text-muted); } }
    .header__search-kbd { font-size: 0.6875rem; color: var(--text-muted); background: var(--bg-muted); border: 1px solid var(--border-default); border-radius: 4px; padding: 2px 5px; white-space: nowrap; }
    .header__search-clear { border: none; background: none; color: var(--text-muted); cursor: pointer; padding: 2px; display: flex; align-items: center; justify-content: center; &:hover { color: var(--text-primary); } }

    /* Floating Search Dropdown */
    .header__search-dropdown { position: absolute; top: calc(100% + 0.5rem); left: 0; right: 0; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: 0.875rem; box-shadow: var(--shadow-modal); z-index: 60; max-height: 420px; overflow-y: auto; }
    .header__search-results-list { padding: 0.375rem; display: flex; flex-direction: column; gap: 0.25rem; }
    .header__search-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.625rem 0.75rem; border-radius: var(--radius-md); cursor: pointer; transition: background 150ms; }
    .header__search-item:hover { background: var(--bg-subtle); }
    .header__search-item-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .header__search-item-icon--medicine { background: rgba(51,153,240,0.12); color: var(--color-brand-600); }
    .header__search-item-icon--customer { background: rgba(34,197,94,0.12); color: var(--color-success-600); }
    .header__search-item-icon--supplier { background: rgba(139,92,246,0.12); color: #7c3aed; }
    .header__search-item-icon--invoice  { background: rgba(245,158,11,0.12); color: var(--color-warning-700); }
    .header__search-item-content { flex: 1; min-width: 0; }
    .header__search-item-title { font-size: 0.8125rem; font-weight: 700; color: var(--text-primary); }
    .header__search-item-cat { font-size: 0.6875rem; padding: 0.1rem 0.35rem; border-radius: 4px; background: var(--bg-subtle); color: var(--text-muted); font-weight: 600; }
    .header__search-item-sub { font-size: 0.75rem; color: var(--text-secondary); display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .header__search-item-meta { font-size: 0.75rem; font-weight: 700; color: var(--color-brand-600); }
    .header__search-item-arrow { color: var(--text-muted); }

    .header__actions { display: flex; align-items: center; gap: 0.25rem; margin-left: auto; }
    .header__icon-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 0.5rem; border: none; background: none; color: var(--text-secondary); cursor: pointer; transition: all 150ms ease; position: relative; &:hover { background: var(--bg-subtle); color: var(--text-primary); } }
    .header__notif-btn { position: relative; }
    .header__notif-badge { position: absolute; top: 4px; right: 4px; min-width: 16px; height: 16px; padding: 0 3px; background: var(--color-danger-500); color: white; font-size: 0.625rem; font-weight: 700; border-radius: 9999px; display: flex; align-items: center; justify-content: center; }
    .header__user-btn { display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0.5rem; border-radius: 0.5rem; border: none; background: none; cursor: pointer; transition: background 150ms ease; &:hover { background: var(--bg-subtle); } }
    .header__user-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400)); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; flex-shrink: 0; }
    .header__user-avatar--lg { width: 40px; height: 40px; font-size: 0.875rem; }
    .header__user-info { display: flex; flex-direction: column; align-items: flex-start; }
    .header__user-name { font-size: 0.8125rem; font-weight: 600; color: var(--text-primary); white-space: nowrap; }
    .header__user-role { font-size: 0.6875rem; color: var(--text-muted); }
    .header__dropdown-wrapper { position: relative; }
    .header__dropdown { position: absolute; top: calc(100% + 0.5rem); right: 0; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: 0.875rem; box-shadow: var(--shadow-modal); z-index: 50; overflow: hidden; }
    .header__dropdown-header { display: flex; align-items: center; justify-content: space-between; padding: 0.875rem 1rem 0.75rem; border-bottom: 1px solid var(--border-default); }
    .header__dropdown-title { font-size: 0.9375rem; font-weight: 600; color: var(--text-primary); }
    .header__dropdown-footer { padding: 0.625rem 1rem; border-top: 1px solid var(--border-default); text-align: center; }
    .header__dropdown-divider { height: 1px; background: var(--border-default); margin: 0.25rem 0; }
    .header__text-btn { display: inline-flex; align-items: center; gap: 0.375rem; font-size: 0.8125rem; color: var(--color-brand-600); background: none; border: none; cursor: pointer; padding: 0; text-decoration: none; font-weight: 500; }
    .header__text-btn:hover { color: var(--color-brand-700); }
    .header__notif-panel { width: 380px; }
    .header__notif-list { max-height: 360px; overflow-y: auto; }
    .header__notif-item { display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.875rem 1rem; cursor: pointer; transition: background 150ms; border-bottom: 1px solid var(--border-subtle); }
    .header__notif-item:last-child { border-bottom: none; }
    .header__notif-item:hover { background: var(--bg-subtle); }
    .header__notif-item--unread { background: rgba(51,153,240,0.04); }
    .header__notif-icon { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; margin-top: 2px; }
    .header__notif-icon--danger  { background: var(--status-danger-bg);  color: var(--status-danger-text); }
    .header__notif-icon--warning { background: var(--status-warning-bg); color: var(--status-warning-text); }
    .header__notif-icon--info    { background: var(--status-info-bg);    color: var(--status-info-text); }
    .header__notif-icon--success { background: var(--status-success-bg); color: var(--status-success-text); }
    .header__notif-body { flex: 1; min-width: 0; }
    .header__notif-title { font-size: 0.8125rem; font-weight: 600; color: var(--text-primary); margin: 0 0 0.125rem; }
    .header__notif-msg { font-size: 0.75rem; color: var(--text-secondary); margin: 0 0 0.25rem; line-height: 1.4; }
    .header__notif-time { font-size: 0.6875rem; color: var(--text-muted); margin: 0; }
    .header__notif-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color-brand-500); flex-shrink: 0; margin-top: 6px; }
    .header__user-panel { width: 240px; }
    .header__user-panel-header { display: flex; align-items: center; gap: 0.75rem; padding: 1rem; }
    .header__menu-item { display: flex; align-items: center; gap: 0.625rem; padding: 0.625rem 1rem; font-size: 0.875rem; font-weight: 500; color: var(--text-primary); text-decoration: none; background: none; border: none; width: 100%; text-align: left; cursor: pointer; transition: background 150ms; }
    .header__menu-item:hover { background: var(--bg-subtle); }
    .header__menu-item--danger { color: var(--color-danger-600); }
    .header__menu-item--danger:hover { background: var(--status-danger-bg); }

    .p-4 { padding: 1rem; }
    .text-center { text-align: center; }
    .text-muted { color: var(--text-muted); }
    .text-sm { font-size: 0.875rem; }
    .flex { display: flex; }
    .items-center { align-items: center; }
    .gap-2 { gap: 0.5rem; }
  `],
})
export class HeaderComponent {
  @Input() sidebarCollapsed = false;
  @Output() openMobileSidebar = new EventEmitter<void>();

  @ViewChild('globalSearchInput') searchInputEl?: ElementRef<HTMLInputElement>;

  protected readonly authService = inject(AuthService);
  protected readonly notificationService = inject(NotificationService);
  protected readonly themeService = inject(ThemeService);
  private readonly db = inject(MockDatabaseService);
  protected readonly router = inject(Router);

  protected readonly notificationsRoute = APP_ROUTES.NOTIFICATIONS;
  protected readonly notifOpen = signal(false);
  protected readonly userMenuOpen = signal(false);

  // Global Omnisearch signals
  protected readonly searchQuery = signal('');
  protected readonly searchOpen = signal(false);
  protected readonly searchFocused = signal(false);

  protected readonly currentUser = computed(() => this.authService.currentUser());
  protected readonly userInitials = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return '?';
    return user.name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  });

  // Dynamic live search across Medicines, Customers, Suppliers, Invoices, Orders
  protected readonly searchResults = computed<GlobalSearchResult[]>(() => {
    const term = this.searchQuery().toLowerCase().trim();
    if (!term) return [];

    const results: GlobalSearchResult[] = [];

    // 1. Search Medicines
    const meds = this.db.enrichedMedicines();
    for (const m of meds) {
      if (
        m.name.toLowerCase().includes(term) ||
        m.brandName.toLowerCase().includes(term) ||
        m.genericName.toLowerCase().includes(term) ||
        m.code.toLowerCase().includes(term)
      ) {
        results.push({
          category: 'Medicine',
          title: m.brandName,
          subtitle: `${m.genericName} • ${m.packSize}`,
          meta: `₹${m.saleRate || m.mrp}`,
          route: `/medicines/${m.id}`,
        });
      }
      if (results.length >= 8) break;
    }

    // 2. Search Customers
    const custs = this.db.customers();
    for (const c of custs) {
      if (
        c.name.toLowerCase().includes(term) ||
        c.phone.includes(term) ||
        (c.city || '').toLowerCase().includes(term)
      ) {
        results.push({
          category: 'Customer',
          title: c.name,
          subtitle: `${c.phone} • ${c.city}`,
          meta: `${c.loyaltyPoints} Pts`,
          route: `/customers/${c.id}`,
        });
      }
      if (results.length >= 12) break;
    }

    // 3. Search Suppliers
    const supps = this.db.suppliers();
    for (const s of supps) {
      if (
        s.name.toLowerCase().includes(term) ||
        s.city.toLowerCase().includes(term) ||
        s.code.toLowerCase().includes(term)
      ) {
        results.push({
          category: 'Supplier',
          title: s.name,
          subtitle: `${s.contactPerson} • ${s.city}`,
          meta: s.code,
          route: `/suppliers/${s.id}`,
        });
      }
      if (results.length >= 15) break;
    }

    // 4. Search Invoices
    const sales = this.db.sales();
    for (const inv of sales) {
      if (
        inv.invoiceNumber.toLowerCase().includes(term) ||
        inv.customerName.toLowerCase().includes(term)
      ) {
        results.push({
          category: 'Invoice',
          title: inv.invoiceNumber,
          subtitle: `${inv.customerName} • ${inv.paymentMethod}`,
          meta: `₹${inv.grandTotal}`,
          route: `/pos/sales/${inv.id}`,
        });
      }
      if (results.length >= 18) break;
    }

    return results.slice(0, 10);
  });

  @HostListener('window:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchInputEl?.nativeElement.focus();
      this.searchOpen.set(true);
    } else if (event.key === 'Escape') {
      this.searchOpen.set(false);
      this.notifOpen.set(false);
      this.userMenuOpen.set(false);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.header__search-wrapper')) {
      this.searchOpen.set(false);
      this.searchFocused.set(false);
    }
    if (!target.closest('.header__dropdown-wrapper')) {
      this.notifOpen.set(false);
      this.userMenuOpen.set(false);
    }
  }

  onSearchInput(val: string): void {
    this.searchQuery.set(val);
    this.searchOpen.set(val.trim().length > 0);
  }

  onSearchFocus(): void {
    this.searchFocused.set(true);
    if (this.searchQuery().trim().length > 0) {
      this.searchOpen.set(true);
    }
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.searchOpen.set(false);
  }

  onSelectSearchResult(res: GlobalSearchResult): void {
    this.searchOpen.set(false);
    this.searchQuery.set('');
    this.router.navigateByUrl(res.route);
  }

  onThemeToggle(): void { this.themeService.toggleTheme(); }
  onToggleNotifications(): void { this.notifOpen.update(v => !v); this.userMenuOpen.set(false); }
  onToggleUserMenu(): void { this.userMenuOpen.update(v => !v); this.notifOpen.set(false); }
  onMarkAllRead(): void { this.notificationService.markAllAsRead(); }
  onNotifClick(id: number): void { this.notificationService.markAsRead(id); this.notifOpen.set(false); }
  onLogout(): void { this.authService.logout(); }

  getNotifIconClass(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      LOW_STOCK: 'header__notif-icon header__notif-icon--warning',
      EXPIRY_ALERT: 'header__notif-icon header__notif-icon--danger',
      NEW_ORDER: 'header__notif-icon header__notif-icon--info',
      ORDER_UPDATE: 'header__notif-icon header__notif-icon--info',
      PURCHASE_APPROVED: 'header__notif-icon header__notif-icon--success',
      PURCHASE_RECEIVED: 'header__notif-icon header__notif-icon--success',
      SYSTEM: 'header__notif-icon header__notif-icon--info',
      PRESCRIPTION_REVIEW: 'header__notif-icon header__notif-icon--warning',
    };
    return map[type] ?? 'header__notif-icon header__notif-icon--info';
  }

  getNotifIcon(type: NotificationType): Type<LucideIconBase> {
    const map: Record<NotificationType, Type<LucideIconBase>> = {
      LOW_STOCK: LucideAlertTriangle,
      EXPIRY_ALERT: LucideAlertTriangle,
      NEW_ORDER: LucideShoppingBag,
      ORDER_UPDATE: LucideShoppingBag,
      PURCHASE_APPROVED: LucideClipboardCheck,
      PURCHASE_RECEIVED: LucideClipboardCheck,
      SYSTEM: LucideBell,
      PRESCRIPTION_REVIEW: LucideFileText,
    };
    return map[type] ?? LucideBell;
  }
}
