import { ChangeDetectionStrategy, Component, computed, inject, Type } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgComponentOutlet } from '@angular/common';
import {
  LucideTrendingUp,
  LucideTrendingDown,
  LucidePackage,
  LucideAlertTriangle,
  LucideClock,
  LucideShoppingCart,
  LucideBarChart3,
  LucideArrowRight,
  LucidePill,
  LucideUsers,
  LucideIconBase,
} from '@lucide/angular';
import { CurrencyInrPipe } from '../../shared/pipes/currency-inr.pipe';
import { RelativeDatePipe } from '../../shared/pipes/relative-date.pipe';
import { AuthService } from '../../core/auth/auth.service';
import { formatCurrencyCompact } from '../../core/utils/currency.utils';
import { APP_ROUTES } from '../../core/constants/app.constants';

interface KpiCard {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: Type<LucideIconBase>;
  iconBg: string;
  iconColor: string;
  route: string;
}

interface RecentSale {
  id: number;
  invoice: string;
  customer: string;
  items: number;
  total: number;
  time: Date;
  method: string;
}

interface LowStockItem {
  id: number;
  name: string;
  stock: number;
  reorderLevel: number;
  unit: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    NgComponentOutlet,
    CurrencyInrPipe,
    RelativeDatePipe,
    LucideTrendingUp,
    LucideTrendingDown,
    LucideAlertTriangle,
    LucideShoppingCart,
    LucideBarChart3,
    LucideArrowRight,
    LucidePill,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">

      <!-- Page header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Good {{ greeting() }}, {{ firstName() }} 👋</h1>
          <p class="page-subtitle">Here's what's happening at your store today.</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="badge badge-success">● Store Open</span>
          <span class="text-sm" style="color: var(--text-muted)">{{ today }}</span>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="dashboard-kpi-grid">
        @for (card of kpiCards; track card.title) {
          <a [routerLink]="card.route" class="stat-card stat-card--link">
            <div class="stat-card__header">
              <div class="stat-card__icon" [style.background]="card.iconBg" [style.color]="card.iconColor">
                <ng-container *ngComponentOutlet="card.icon" />
              </div>
              <span class="stat-card__change" [class.positive]="card.change > 0" [class.negative]="card.change < 0">
                @if (card.change > 0) {
                  <svg lucideTrendingUp [size]="12"></svg>
                  +{{ card.change }}%
                } @else if (card.change < 0) {
                  <svg lucideTrendingDown [size]="12"></svg>
                  {{ card.change }}%
                }
              </span>
            </div>
            <div class="stat-card__body">
              <p class="stat-card__value">{{ card.value }}</p>
              <p class="stat-card__title">{{ card.title }}</p>
              <p class="stat-card__sub">{{ card.changeLabel }}</p>
            </div>
          </a>
        }
      </div>

      <!-- Charts Row -->
      <div class="dashboard-charts-row">
        <!-- Sales Trend (placeholder) -->
        <div class="card dashboard-chart-card">
          <div class="dashboard-chart-header">
            <div>
              <h3 class="section-title" style="margin: 0">Sales Trend</h3>
              <p class="text-sm" style="color: var(--text-muted); margin: 0">Last 30 days</p>
            </div>
            <svg lucideBarChart3 [size]="20" style="color: var(--text-muted)"></svg>
          </div>
          <div class="dashboard-chart-placeholder">
            <div class="dashboard-chart-bars">
              @for (bar of chartBars; track $index) {
                <div class="chart-bar-wrapper">
                  <div class="chart-bar" [style.height.%]="bar"></div>
                </div>
              }
            </div>
            <p class="dashboard-chart-label">Sales trend analysis</p>
          </div>
        </div>

        <!-- Quick Stats -->
        <div class="card dashboard-quick-stats">
          <h3 class="section-title">Quick Overview</h3>
          <div class="quick-stats-list">
            @for (stat of quickStats; track stat.label) {
              <div class="quick-stat-item">
                <div class="quick-stat-info">
                  <div class="quick-stat-dot" [class]="'quick-stat-dot--' + stat.color"></div>
                  <span class="quick-stat-label">{{ stat.label }}</span>
                </div>
                <span class="quick-stat-value">{{ stat.value }}</span>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Tables Row -->
      <div class="dashboard-tables-row">

        <!-- Low Stock Alerts -->
        <div class="card">
          <div class="dashboard-table-header">
            <div class="flex items-center gap-2">
              <svg lucideAlertTriangle [size]="18" style="color: var(--color-warning-600)"></svg>
              <h3 class="section-title" style="margin: 0">Low Stock Alert</h3>
            </div>
            <a [routerLink]="inventoryRoute" class="dashboard-view-all">
              View all <svg lucideArrowRight [size]="14"></svg>
            </a>
          </div>

          <div class="table-container" style="border: none; border-radius: 0; box-shadow: none;">
            <table class="table" aria-label="Low stock medicines">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th class="text-right">Stock</th>
                  <th class="text-right">Reorder</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (item of lowStockItems; track item.id) {
                  <tr>
                    <td>
                      <div class="flex items-center gap-2">
                        <div class="table-icon-cell">
                          <svg lucidePill [size]="14"></svg>
                        </div>
                        {{ item.name }}
                      </div>
                    </td>
                    <td class="text-right font-medium" style="color: var(--color-danger-600)">
                      {{ item.stock }} {{ item.unit }}
                    </td>
                    <td class="text-right" style="color: var(--text-muted)">{{ item.reorderLevel }} {{ item.unit }}</td>
                    <td>
                      @if (item.stock === 0) {
                        <span class="badge badge-danger">Out of Stock</span>
                      } @else {
                        <span class="badge badge-warning">Low Stock</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Recent Sales -->
        <div class="card">
          <div class="dashboard-table-header">
            <div class="flex items-center gap-2">
              <svg lucideShoppingCart [size]="18" style="color: var(--color-brand-600)"></svg>
              <h3 class="section-title" style="margin: 0">Recent Sales</h3>
            </div>
            <a [routerLink]="salesRoute" class="dashboard-view-all">
              View all <svg lucideArrowRight [size]="14"></svg>
            </a>
          </div>

          <div class="table-container" style="border: none; border-radius: 0; box-shadow: none;">
            <table class="table" aria-label="Recent sales">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th class="text-right">Total</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                @for (sale of recentSales; track sale.id) {
                  <tr>
                    <td>
                      <a [routerLink]="'/sales/' + sale.id" class="dashboard-link">{{ sale.invoice }}</a>
                    </td>
                    <td style="color: var(--text-secondary)">{{ sale.customer }}</td>
                    <td style="color: var(--text-muted)">{{ sale.items }} items</td>
                    <td class="text-right font-semibold">{{ sale.total | currencyInr }}</td>
                    <td style="color: var(--text-muted); font-size: 0.8125rem">{{ sale.time | relativeDate }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .stat-card--link {
      text-decoration: none;
      display: block;
      cursor: pointer;

      &:hover { transform: translateY(-2px); }
    }

    .stat-card__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .stat-card__icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-card__change {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 9999px;

      &.positive { background: var(--status-success-bg); color: var(--status-success-text); }
      &.negative { background: var(--status-danger-bg);  color: var(--status-danger-text); }
    }

    .stat-card__value {
      font-size: 1.625rem;
      font-weight: 800;
      color: var(--text-primary);
      margin: 0 0 0.125rem;
      line-height: 1.2;
    }

    .stat-card__title {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-secondary);
      margin: 0 0 0.25rem;
    }

    .stat-card__sub {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin: 0;
    }

    .dashboard-charts-row {
      display: grid;
      grid-template-columns: 1fr 280px;
      gap: 1rem;
      margin-bottom: 1.5rem;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .dashboard-chart-card { padding: 1.25rem; }

    .dashboard-chart-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 1.25rem;
    }

    .dashboard-chart-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .dashboard-chart-bars {
      display: flex;
      align-items: flex-end;
      gap: 6px;
      height: 140px;
      width: 100%;
    }

    .chart-bar-wrapper {
      flex: 1;
      display: flex;
      align-items: flex-end;
      height: 100%;
    }

    .chart-bar {
      width: 100%;
      background: linear-gradient(to top, var(--color-brand-600), var(--color-brand-400));
      border-radius: 4px 4px 0 0;
      opacity: 0.8;
      transition: opacity 150ms;
      min-height: 8px;

      &:hover { opacity: 1; }
    }

    .dashboard-chart-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin: 0;
    }

    .dashboard-quick-stats { padding: 1.25rem; }

    .quick-stats-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .quick-stat-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .quick-stat-info {
      display: flex;
      align-items: center;
      gap: 0.625rem;
    }

    .quick-stat-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .quick-stat-dot--success { background: var(--color-success-500); }
    .quick-stat-dot--warning { background: var(--color-warning-500); }
    .quick-stat-dot--danger  { background: var(--color-danger-500); }
    .quick-stat-dot--info    { background: var(--color-brand-500); }

    .quick-stat-label {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .quick-stat-value {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .dashboard-tables-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .dashboard-table-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--border-default);
    }

    .dashboard-view-all {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.8125rem;
      color: var(--color-brand-600);
      text-decoration: none;
      font-weight: 500;

      &:hover { color: var(--color-brand-700); }
    }

    .dashboard-link {
      color: var(--color-brand-600);
      text-decoration: none;
      font-weight: 500;
      font-size: 0.875rem;

      &:hover { text-decoration: underline; }
    }

    .table-icon-cell {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      background: var(--status-info-bg);
      color: var(--status-info-text);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .text-right { text-align: right; }
    .text-sm    { font-size: 0.875rem; }
    .font-medium { font-weight: 500; }
    .font-semibold { font-weight: 600; }
    .flex { display: flex; }
    .items-center { align-items: center; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
  `],
})
export class DashboardPage {
  private readonly authService = inject(AuthService);

  protected readonly inventoryRoute = APP_ROUTES.INVENTORY;
  protected readonly salesRoute = APP_ROUTES.SALES;

  protected readonly today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  });

  protected readonly firstName = computed(() => {
    const user = this.authService.currentUser();
    return user?.name?.split(' ')[0] ?? 'there';
  });

  protected readonly kpiCards: KpiCard[] = [
    {
      title: "Today's Sales",
      value: formatCurrencyCompact(45820),
      change: 12.5,
      changeLabel: 'vs yesterday ₹40,720',
      icon: LucideTrendingUp,
      iconBg: 'rgba(34, 197, 94, 0.12)',
      iconColor: 'var(--color-success-600)',
      route: APP_ROUTES.SALES,
    },
    {
      title: 'Monthly Sales',
      value: formatCurrencyCompact(1234560),
      change: 8.2,
      changeLabel: 'vs last month',
      icon: LucideBarChart3,
      iconBg: 'rgba(51, 153, 240, 0.12)',
      iconColor: 'var(--color-brand-600)',
      route: APP_ROUTES.SALES,
    },
    {
      title: 'Low Stock',
      value: '18',
      change: -3,
      changeLabel: '3 more since yesterday',
      icon: LucidePackage,
      iconBg: 'rgba(245, 158, 11, 0.12)',
      iconColor: 'var(--color-warning-600)',
      route: APP_ROUTES.INVENTORY,
    },
    {
      title: 'Expiring Soon',
      value: '12',
      change: 0,
      changeLabel: 'within next 30 days',
      icon: LucideClock,
      iconBg: 'rgba(239, 68, 68, 0.12)',
      iconColor: 'var(--color-danger-600)',
      route: APP_ROUTES.EXPIRY,
    },
    {
      title: 'Pending Orders',
      value: '7',
      change: 5,
      changeLabel: '2 new since last hour',
      icon: LucideShoppingCart,
      iconBg: 'rgba(139, 92, 246, 0.12)',
      iconColor: '#7c3aed',
      route: APP_ROUTES.ORDERS,
    },
    {
      title: 'Active Customers',
      value: '1,248',
      change: 4.1,
      changeLabel: 'total registered',
      icon: LucideUsers,
      iconBg: 'rgba(236, 72, 153, 0.12)',
      iconColor: '#db2777',
      route: APP_ROUTES.CUSTOMERS,
    },
  ];

  protected readonly chartBars = [45, 62, 38, 78, 55, 90, 72, 48, 85, 60, 42, 95, 70, 55, 80, 65, 50, 75, 88, 62, 45, 70, 55, 82, 68, 90, 73, 58, 85, 92];

  protected readonly quickStats = [
    { label: 'Total Medicines', value: '1,842', color: 'info' },
    { label: 'Out of Stock', value: '6', color: 'danger' },
    { label: "Today's Bills", value: '48', color: 'success' },
    { label: 'Pending Prescriptions', value: '5', color: 'warning' },
    { label: 'Purchase Orders', value: '3 pending', color: 'info' },
  ];

  protected readonly lowStockItems: LowStockItem[] = [
    { id: 1, name: 'Paracetamol 500mg', stock: 12, reorderLevel: 50, unit: 'strips' },
    { id: 2, name: 'Amoxicillin 500mg', stock: 8, reorderLevel: 30, unit: 'caps' },
    { id: 3, name: 'Metformin 500mg', stock: 0, reorderLevel: 40, unit: 'tabs' },
    { id: 4, name: 'Pantoprazole 40mg', stock: 5, reorderLevel: 25, unit: 'tabs' },
    { id: 5, name: 'Cetirizine 10mg', stock: 18, reorderLevel: 60, unit: 'tabs' },
  ];

  protected readonly recentSales: RecentSale[] = [
    { id: 1001, invoice: 'INV-2026-1001', customer: 'Walk-in Customer', items: 3, total: 285, time: new Date(Date.now() - 15 * 60000), method: 'Cash' },
    { id: 1002, invoice: 'INV-2026-1002', customer: 'Priya Mehta', items: 1, total: 450, time: new Date(Date.now() - 45 * 60000), method: 'UPI' },
    { id: 1003, invoice: 'INV-2026-1003', customer: 'Rahul Singh', items: 5, total: 1250, time: new Date(Date.now() - 2 * 3600000), method: 'Card' },
    { id: 1004, invoice: 'INV-2026-1004', customer: 'Walk-in Customer', items: 2, total: 185, time: new Date(Date.now() - 3 * 3600000), method: 'Cash' },
    { id: 1005, invoice: 'INV-2026-1005', customer: 'Anita Kumar', items: 4, total: 2100, time: new Date(Date.now() - 5 * 3600000), method: 'UPI' },
  ];
}
