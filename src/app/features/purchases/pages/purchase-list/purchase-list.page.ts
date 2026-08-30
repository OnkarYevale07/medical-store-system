import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideShoppingCart,
  LucidePlus,
  LucideEye,
  LucideClock,
  LucideCheckCircle,
  LucideLayers,
} from '@lucide/angular';

import { PurchaseFacade } from '../../services/purchase.facade';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../../core/models/purchase.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { PERMISSIONS } from '../../../../core/constants/permission.constants';

@Component({
  selector: 'app-purchase-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucidePlus,
    LucideEye,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    CurrencyInrPipe,
    HasPermissionDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Purchase Orders & Procurement</h1>
          <p class="page-subtitle">Create POs, track vendor fulfillment, approve stock inwarding, and generate batch ledgers.</p>
        </div>
        <a
          routerLink="/purchases/new"
          class="btn btn-primary"
          *hasPermission="permissions.PURCHASE_CREATE"
        >
          <svg lucidePlus [size]="16"></svg>
          Create Purchase Order
        </a>
      </div>

      <!-- KPI Stats -->
      <div class="purchase-stats-grid">
        <app-stat-card
          title="Total Orders"
          [value]="stats().totalOrders"
          subtitle="All-time purchase orders"
          [icon]="LucideShoppingCartIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
        />
        <app-stat-card
          title="Awaiting Delivery"
          [value]="stats().pendingArrival"
          subtitle="Pending or approved POs"
          [icon]="LucideClockIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
          [clickable]="true"
          (click)="onFilterStatus('Pending Approval')"
        />
        <app-stat-card
          title="Stock Inwarded"
          [value]="stats().receivedCount"
          subtitle="Received & stocked in inventory"
          [icon]="LucideCheckCircleIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
          [clickable]="true"
          (click)="onFilterStatus('Received')"
        />
        <app-stat-card
          title="Total Procurement Value"
          [value]="stats().totalPurchasedValue | currencyInr"
          subtitle="Received stock cost"
          [icon]="LucideLayersIcon"
          iconBg="rgba(139, 92, 246, 0.12)"
          iconColor="#7c3aed"
        />
      </div>

      <!-- Filters & Status Tabs -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'all'"
              (click)="onFilterStatus('all')"
            >
              All Orders ({{ stats().totalOrders }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Draft'"
              (click)="onFilterStatus('Draft')"
            >
              Drafts
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Pending Approval'"
              (click)="onFilterStatus('Pending Approval')"
            >
              Pending Approval
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Approved'"
              (click)="onFilterStatus('Approved')"
            >
              Approved
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Received'"
              (click)="onFilterStatus('Received')"
            >
              Received
            </button>
          </div>
        </div>

        <div class="pt-3 max-w-md">
          <app-search-input
            placeholder="Search by PO number, supplier, invoice..."
            (searchChange)="facade.searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- Purchase Orders Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredPurchases()"
        [loading]="facade.loading()"
        emptyTitle="No purchase orders found"
        emptyDescription="Create a purchase order to replenish medicine inventory."
        (rowClick)="onViewPurchase($event)"
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('poNumber') {
              <div class="flex items-center gap-2">
                <a [routerLink]="['/purchases', item.id]" class="font-mono font-bold text-primary hover:underline" (click)="$event.stopPropagation()">
                  {{ item.poNumber }}
                </a>
              </div>
            }

            @case ('supplierName') {
              <span class="font-semibold text-primary block">{{ item.supplierName }}</span>
            }

            @case ('orderDate') {
              <span class="text-sm text-secondary">{{ item.orderDate }}</span>
            }

            @case ('expectedDeliveryDate') {
              <span class="text-sm text-muted">{{ item.expectedDeliveryDate || '—' }}</span>
            }

            @case ('items') {
              <span class="font-medium text-sm">{{ item.items.length }} Medicines</span>
            }

            @case ('status') {
              @switch (item.status) {
                @case ('Received') {
                  <app-badge variant="success" size="sm" [showDot]="true">Received</app-badge>
                }
                @case ('Approved') {
                  <app-badge variant="info" size="sm">Approved</app-badge>
                }
                @case ('Pending Approval') {
                  <app-badge variant="warning" size="sm">Pending</app-badge>
                }
                @case ('Draft') {
                  <app-badge variant="neutral" size="sm">Draft</app-badge>
                }
                @default {
                  <app-badge variant="danger" size="sm">Cancelled</app-badge>
                }
              }
            }

            @case ('grandTotal') {
              <span class="font-bold text-sm text-primary">{{ item.grandTotal | currencyInr }}</span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>

        <ng-template #actionTemplate let-item>
          <div class="flex items-center justify-end gap-1">
            <a
              [routerLink]="['/purchases', item.id]"
              class="btn-icon-action"
              title="View Purchase Order"
            >
              <svg lucideEye [size]="15"></svg>
            </a>
          </div>
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`
    .purchase-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .filter-tabs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      overflow-x: auto;
    }

    .filter-tab {
      padding: 0.375rem 0.875rem;
      border-radius: 9999px;
      font-size: 0.8125rem;
      font-weight: 600;
      border: 1px solid var(--border-default);
      background: none;
      color: var(--text-secondary);
      cursor: pointer;
      white-space: nowrap;
      transition: all 150ms ease;

      &:hover {
        background-color: var(--bg-subtle);
        color: var(--text-primary);
      }
    }

    .filter-tab--active {
      background-color: var(--color-brand-600) !important;
      border-color: var(--color-brand-600) !important;
      color: white !important;
    }

    .btn-icon-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 6px;
      border: 1px solid var(--border-default);
      background-color: var(--bg-surface);
      color: var(--text-secondary);
      cursor: pointer;
      text-decoration: none;
      transition: all 150ms;

      &:hover {
        background-color: var(--bg-subtle);
        color: var(--color-brand-600);
        border-color: var(--color-brand-400);
      }
    }

    .p-4 { padding: 1rem; }
    .pt-3 { padding-top: 0.75rem; }
    .pb-3 { padding-bottom: 0.75rem; }
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .block { display: block; }
    .bg-subtle { background-color: var(--bg-subtle); }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .border-default { border: 1px solid var(--border-default); }
    .rounded { border-radius: var(--radius-sm); }
    .flex { display: flex; }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .hover\\:underline:hover { text-decoration: underline; }
  `],
})
export class PurchaseListPage {
  protected readonly facade = inject(PurchaseFacade);
  private readonly router = inject(Router);

  protected readonly permissions = PERMISSIONS;
  protected readonly LucideShoppingCartIcon = LucideShoppingCart;
  protected readonly LucideClockIcon = LucideClock;
  protected readonly LucideCheckCircleIcon = LucideCheckCircle;
  protected readonly LucideLayersIcon = LucideLayers;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Purchases', route: '/purchases' },
  ];

  protected readonly stats = computed(() => this.facade.stats());
  protected readonly filteredPurchases = computed(() => this.facade.filteredPurchases());

  protected readonly columns: ColumnDef<PurchaseOrder>[] = [
    { key: 'poNumber', label: 'PO Number', sortable: true, width: '16%' },
    { key: 'supplierName', label: 'Supplier / Distributor', sortable: true, width: '24%' },
    { key: 'orderDate', label: 'Order Date', sortable: true, width: '12%' },
    { key: 'expectedDeliveryDate', label: 'Expected Delivery', sortable: true, width: '14%' },
    { key: 'items', label: 'Medicines', width: '12%' },
    { key: 'status', label: 'Status', sortable: true, width: '10%' },
    { key: 'grandTotal', label: 'Grand Total', sortable: true, align: 'right', width: '12%' },
  ];

  onFilterStatus(status: PurchaseOrderStatus | 'all'): void {
    this.facade.filterStatus.set(status);
  }

  onViewPurchase(po: PurchaseOrder): void {
    this.router.navigate(['/purchases', po.id]);
  }
}
