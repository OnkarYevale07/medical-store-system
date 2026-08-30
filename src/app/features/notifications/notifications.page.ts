import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideAlertTriangle,
  LucideClock,
  LucidePackage,
  LucideArrowRight,
} from '@lucide/angular';

import { MockDatabaseService } from '../../core/mock-data/mock-database.service';
import { daysUntil } from '../../core/utils/date.utils';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideAlertTriangle,
    LucideClock,
    LucidePackage,
    LucideArrowRight,
    BreadcrumbsComponent,
    BadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Notification & Compliance Alert Center</h1>
          <p class="page-subtitle">Real-time alerts for expiring batches, low inventory stock, and pending prescription audits.</p>
        </div>
      </div>

      <!-- Notifications Feed -->
      <div class="notifications-list flex flex-col gap-3">

        <!-- Critical Expiry Alerts -->
        @for (b of criticalBatches(); track b.id) {
          <div class="card p-4 notif-card notif-card-danger">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3">
                <div class="notif-icon notif-icon-danger">
                  <svg lucideAlertTriangle [size]="20"></svg>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h4 class="font-bold text-sm text-primary mb-0">{{ b.medicineName }}</h4>
                    <app-badge variant="danger" size="sm">CRITICAL EXPIRY</app-badge>
                  </div>
                  <p class="text-xs text-secondary mt-1 mb-0">
                    Batch <strong>{{ b.batchNumber }}</strong> expires on <strong>{{ b.expiryDate }}</strong>
                    ({{ getDaysText(b.expiryDate) }}). Available stock: <strong>{{ b.currentQuantity }} packs</strong>.
                  </p>
                </div>
              </div>
              <a routerLink="/expiry-management" class="btn btn-sm btn-secondary">
                Quarantine / Return
                <svg lucideArrowRight [size]="14"></svg>
              </a>
            </div>
          </div>
        }

        <!-- Low Stock Alerts -->
        @for (m of lowStockMedicines(); track m.id) {
          <div class="card p-4 notif-card notif-card-warning">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3">
                <div class="notif-icon notif-icon-warning">
                  <svg lucidePackage [size]="20"></svg>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h4 class="font-bold text-sm text-primary mb-0">{{ m.name }}</h4>
                    <app-badge variant="warning" size="sm">LOW STOCK</app-badge>
                  </div>
                  <p class="text-xs text-secondary mt-1 mb-0">
                    Current inventory is <strong>{{ m.totalStock || 0 }} packs</strong> (Reorder point: {{ m.minStockLevel }} packs).
                  </p>
                </div>
              </div>
              <a routerLink="/purchases/new" class="btn btn-sm btn-primary">
                Order Stock
                <svg lucideArrowRight [size]="14"></svg>
              </a>
            </div>
          </div>
        }

        <!-- Pending Online Orders -->
        @for (o of pendingOrders(); track o.id) {
          <div class="card p-4 notif-card notif-card-info">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3">
                <div class="notif-icon notif-icon-info">
                  <svg lucideClock [size]="20"></svg>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h4 class="font-bold text-sm text-primary mb-0">New Digital Order: {{ o.orderNumber }}</h4>
                    <app-badge variant="info" size="sm">ONLINE ORDER</app-badge>
                  </div>
                  <p class="text-xs text-secondary mt-1 mb-0">
                    Customer <strong>{{ o.customerName }}</strong> ordered {{ o.items.length }} items.
                    Fulfillment: {{ o.deliveryType }}.
                  </p>
                </div>
              </div>
              <a [routerLink]="['/online-orders', o.id]" class="btn btn-sm btn-secondary">
                Review & Pack
                <svg lucideArrowRight [size]="14"></svg>
              </a>
            </div>
          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    .notif-card {
      border-left-width: 4px;
      transition: all 150ms ease;
    }

    .notif-card-danger {
      border-left-color: var(--color-danger-600);
    }
    .notif-card-warning {
      border-left-color: var(--color-warning-500);
    }
    .notif-card-info {
      border-left-color: var(--color-brand-600);
    }

    .notif-icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .notif-icon-danger {
      background-color: var(--status-danger-bg);
      color: var(--color-danger-600);
    }
    .notif-icon-warning {
      background-color: var(--status-warning-bg);
      color: var(--color-warning-700);
    }
    .notif-icon-info {
      background-color: rgba(51, 153, 240, 0.12);
      color: var(--color-brand-600);
    }

    .p-4 { padding: 1rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mb-0 { margin-bottom: 0; }
    .font-bold { font-weight: 700; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-primary { color: var(--text-primary); }
    .text-secondary { color: var(--text-secondary); }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .items-start { align-items: flex-start; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
  `],
})
export class NotificationsPage {
  private readonly db = inject(MockDatabaseService);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Notifications', route: '/notifications' },
  ];

  protected readonly criticalBatches = computed(() =>
    this.db.enrichedBatches().filter(b => {
      const d = daysUntil(new Date(b.expiryDate));
      return b.isActive && b.currentQuantity > 0 && d <= 45;
    })
  );

  protected readonly lowStockMedicines = computed(() =>
    this.db.enrichedMedicines().filter(m => m.isActive && (m.totalStock || 0) <= m.minStockLevel)
  );

  protected readonly pendingOrders = computed(() =>
    this.db.onlineOrders().filter(o => o.status === 'New' || o.status === 'Under Review')
  );

  getDaysText(expDate: string): string {
    const d = daysUntil(new Date(expDate));
    if (d < 0) return `${Math.abs(d)} days EXPIRED`;
    if (d === 0) return 'Expires TODAY';
    return `${d} days remaining`;
  }
}
