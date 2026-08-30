import {
  ChangeDetectionStrategy, Component, EventEmitter, Input, Output,
  computed, inject, Type,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { APP_NAME, APP_ROUTES } from '../../core/constants/app.constants';
import { PERMISSIONS, Permission } from '../../core/constants/permission.constants';
import {
  LucideLayoutDashboard, LucidePill, LucideTags, LucideFactory, LucideTruck,
  LucidePackage, LucideAlertTriangle, LucideShoppingCart, LucideCreditCard,
  LucideBarChart3, LucideUsers, LucideShieldCheck, LucideSettings,
  LucideBell, LucideReceipt, LucideRefreshCcw, LucideFileText,
  LucideChevronLeft, LucideChevronRight, LucideStore, LucideUser,
  LucideClipboardList, LucideIconBase,
} from '@lucide/angular';

interface NavItem {
  label: string;
  route: string;
  icon: Type<LucideIconBase>;
  permission?: Permission;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

/**
 * SidebarComponent — main navigation sidebar.
 * Uses @lucide/angular v1.37 with NgComponentOutlet for dynamic icon rendering.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink, RouterLinkActive, NgComponentOutlet,
    LucidePill, LucideChevronLeft, LucideChevronRight,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="sidebar"
      [class.collapsed]="collapsed"
      [class.mobile-open]="mobileOpen"
      role="navigation"
      aria-label="Main navigation"
    >
      <!-- Brand / Logo -->
      <div class="sidebar__brand">
        <a [routerLink]="dashboardRoute" class="sidebar__logo-link">
          <div class="sidebar__logo-icon">
            <svg lucidePill [size]="22"></svg>
          </div>
          @if (!collapsed) {
            <div class="sidebar__logo-text">
              <span class="sidebar__app-name">{{ appName }}</span>
              <span class="sidebar__app-subtitle">Medical Store</span>
            </div>
          }
        </a>
        <button
          class="sidebar__collapse-btn"
          (click)="onToggleCollapse()"
          [attr.aria-label]="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          @if (collapsed) {
            <svg lucideChevronRight [size]="16"></svg>
          } @else {
            <svg lucideChevronLeft [size]="16"></svg>
          }
        </button>
      </div>

      <!-- Navigation -->
      <nav class="sidebar__nav">
        @for (group of visibleNavGroups(); track group.group) {
          @if (!collapsed) {
            <p class="sidebar__group-label">{{ group.group }}</p>
          }
          @for (item of group.items; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="sidebar__nav-item--active"
              class="sidebar__nav-item"
              [class.sidebar__nav-item--collapsed]="collapsed"
              [attr.title]="collapsed ? item.label : null"
              [attr.aria-label]="item.label"
              (click)="onNavItemClick()"
            >
              <span class="sidebar__nav-icon">
                <ng-container *ngComponentOutlet="item.icon" />
              </span>
              @if (!collapsed) {
                <span class="sidebar__nav-label">{{ item.label }}</span>
              }
            </a>
          }
        }
      </nav>

      <!-- User info at bottom -->
      <div class="sidebar__footer">
        @if (currentUser()) {
          <div class="sidebar__user" [class.sidebar__user--collapsed]="collapsed">
            <div class="sidebar__user-avatar">{{ userInitials() }}</div>
            @if (!collapsed) {
              <div class="sidebar__user-info">
                <span class="sidebar__user-name">{{ currentUser()?.name }}</span>
                <span class="sidebar__user-role">{{ currentUser()?.role }}</span>
              </div>
            }
          </div>
        }
      </div>
    </aside>
  `,
  styles: [`
    .sidebar__brand { display: flex; align-items: center; justify-content: space-between; padding: 1.125rem 1rem 1rem; border-bottom: 1px solid var(--sidebar-border); flex-shrink: 0; min-height: var(--header-height); }
    .sidebar__logo-link { display: flex; align-items: center; gap: 0.75rem; text-decoration: none; overflow: hidden; }
    .sidebar__logo-icon { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400)); border-radius: 10px; color: white; flex-shrink: 0; }
    .sidebar__logo-text { display: flex; flex-direction: column; overflow: hidden; }
    .sidebar__app-name { font-size: 1rem; font-weight: 700; color: white; white-space: nowrap; line-height: 1.2; }
    .sidebar__app-subtitle { font-size: 0.6875rem; color: var(--sidebar-text); white-space: nowrap; }
    .sidebar__collapse-btn { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; background: rgba(255,255,255,0.06); border: 1px solid var(--sidebar-border); border-radius: 6px; color: var(--sidebar-text); cursor: pointer; flex-shrink: 0; transition: all 150ms ease; &:hover { background: rgba(255,255,255,0.12); color: white; } }
    .sidebar__nav { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 0.75rem 0.5rem; display: flex; flex-direction: column; gap: 1px; &::-webkit-scrollbar { width: 0; } }
    .sidebar__group-label { font-size: 0.6875rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--sidebar-text); padding: 0.75rem 0.75rem 0.375rem; margin: 0; opacity: 0.6; }
    .sidebar__nav-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.5625rem 0.75rem; border-radius: 0.5rem; text-decoration: none; color: var(--sidebar-text); font-size: 0.875rem; font-weight: 500; transition: all 150ms ease; white-space: nowrap; cursor: pointer; }
    .sidebar__nav-item:hover { background-color: var(--sidebar-item-hover-bg); color: white; }
    .sidebar__nav-item--active { background-color: var(--sidebar-item-active-bg) !important; color: var(--sidebar-text-active) !important; }
    .sidebar__nav-item--collapsed { justify-content: center; padding: 0.5625rem; }
    .sidebar__nav-icon { display: flex; align-items: center; flex-shrink: 0; color: var(--sidebar-text); transition: color 150ms ease; }
    .sidebar__nav-item--active .sidebar__nav-icon { color: var(--color-brand-400); }
    .sidebar__nav-label { flex: 1; overflow: hidden; text-overflow: ellipsis; }
    .sidebar__footer { flex-shrink: 0; padding: 0.75rem 0.5rem; border-top: 1px solid var(--sidebar-border); }
    .sidebar__user { display: flex; align-items: center; gap: 0.75rem; padding: 0.625rem 0.5rem; border-radius: 0.5rem; }
    .sidebar__user--collapsed { justify-content: center; }
    .sidebar__user-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400)); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; flex-shrink: 0; }
    .sidebar__user-info { display: flex; flex-direction: column; overflow: hidden; }
    .sidebar__user-name { font-size: 0.8125rem; font-weight: 600; color: white; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sidebar__user-role { font-size: 0.75rem; color: var(--sidebar-text); }
  `],
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() toggleCollapse = new EventEmitter<void>();
  @Output() closeMobile = new EventEmitter<void>();

  protected readonly authService = inject(AuthService);
  protected readonly appName = APP_NAME;
  protected readonly dashboardRoute = APP_ROUTES.DASHBOARD;

  protected readonly currentUser = computed(() => this.authService.currentUser());

  protected readonly userInitials = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return '?';
    return user.name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  });

  private readonly navGroups: NavGroup[] = [
    { group: 'Overview', items: [{ label: 'Dashboard', route: APP_ROUTES.DASHBOARD, icon: LucideLayoutDashboard }] },
    { group: 'Medicines', items: [
      { label: 'Medicines', route: APP_ROUTES.MEDICINES, icon: LucidePill, permission: PERMISSIONS.MEDICINE_READ },
      { label: 'Categories', route: APP_ROUTES.CATEGORIES, icon: LucideTags, permission: PERMISSIONS.CATEGORY_READ },
      { label: 'Manufacturers', route: APP_ROUTES.MANUFACTURERS, icon: LucideFactory, permission: PERMISSIONS.MANUFACTURER_READ },
    ]},
    { group: 'Inventory', items: [
      { label: 'Inventory', route: APP_ROUTES.INVENTORY, icon: LucidePackage, permission: PERMISSIONS.INVENTORY_READ },
      { label: 'Expiry', route: APP_ROUTES.EXPIRY, icon: LucideAlertTriangle, permission: PERMISSIONS.INVENTORY_READ },
      { label: 'Suppliers', route: APP_ROUTES.SUPPLIERS, icon: LucideTruck, permission: PERMISSIONS.SUPPLIER_READ },
    ]},
    { group: 'Purchasing', items: [
      { label: 'Purchase Orders', route: APP_ROUTES.PURCHASES, icon: LucideShoppingCart, permission: PERMISSIONS.PURCHASE_READ },
    ]},
    { group: 'Sales', items: [
      { label: 'POS Billing', route: APP_ROUTES.POS, icon: LucideCreditCard, permission: PERMISSIONS.POS_ACCESS },
      { label: 'Sales', route: APP_ROUTES.SALES, icon: LucideReceipt, permission: PERMISSIONS.SALES_READ },
      { label: 'Returns', route: APP_ROUTES.RETURNS, icon: LucideRefreshCcw, permission: PERMISSIONS.SALES_RETURN },
      { label: 'Customers', route: APP_ROUTES.CUSTOMERS, icon: LucideUsers, permission: PERMISSIONS.CUSTOMER_READ },
    ]},
    { group: 'Online', items: [
      { label: 'Online Orders', route: APP_ROUTES.ORDERS, icon: LucideStore, permission: PERMISSIONS.ORDER_READ },
      { label: 'Prescriptions', route: '/prescriptions', icon: LucideFileText, permission: PERMISSIONS.PRESCRIPTION_READ },
    ]},
    { group: 'Analytics', items: [
      { label: 'Reports', route: APP_ROUTES.REPORTS, icon: LucideBarChart3, permission: PERMISSIONS.REPORTS_READ },
    ]},
    { group: 'Administration', items: [
      { label: 'Users', route: APP_ROUTES.USERS, icon: LucideUser, permission: PERMISSIONS.USER_READ },
      { label: 'Roles', route: APP_ROUTES.ROLES, icon: LucideShieldCheck, permission: PERMISSIONS.ROLE_READ },
      { label: 'Notifications', route: APP_ROUTES.NOTIFICATIONS, icon: LucideBell },
      { label: 'Settings', route: APP_ROUTES.SETTINGS, icon: LucideSettings, permission: PERMISSIONS.SETTINGS_READ },
    ]},
  ];

  protected readonly visibleNavGroups = computed(() =>
    this.navGroups
      .map(group => ({
        ...group,
        items: group.items.filter(item =>
          !item.permission || this.authService.hasPermission(item.permission)
        ),
      }))
      .filter(group => group.items.length > 0)
  );

  onToggleCollapse(): void { this.toggleCollapse.emit(); }
  onNavItemClick(): void { if (this.mobileOpen) this.closeMobile.emit(); }
}
