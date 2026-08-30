import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideGlobe,
  LucidePackage,
  LucideTruck,
  LucideCheckCircle,
  LucideEye,
  LucideClock,
} from '@lucide/angular';

import { OrderFacade } from '../../services/order.facade';
import { OnlineOrder, OnlineOrderStatus } from '../../../../core/models/order.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideEye,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Online Orders & Digital Prescriptions</h1>
          <p class="page-subtitle">Process web store orders, review attached Rx scripts, package items, and dispatch deliveries.</p>
        </div>
      </div>

      <!-- KPI Stats -->
      <div class="order-stats-grid">
        <app-stat-card
          title="New Orders"
          [value]="stats().newCount"
          subtitle="Needs review / Rx check"
          [icon]="LucideClockIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
          [clickable]="true"
          (click)="onFilterStatus('New')"
        />
        <app-stat-card
          title="In Packaging"
          [value]="stats().processingCount"
          subtitle="Approved & being packed"
          [icon]="LucidePackageIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
          [clickable]="true"
          (click)="onFilterStatus('Processing')"
        />
        <app-stat-card
          title="Out for Delivery"
          [value]="stats().outForDeliveryCount"
          subtitle="En route / Store pickup ready"
          [icon]="LucideTruckIcon"
          iconBg="rgba(139, 92, 246, 0.12)"
          iconColor="#7c3aed"
          [clickable]="true"
          (click)="onFilterStatus('Out for Delivery')"
        />
        <app-stat-card
          title="Delivered Orders"
          [value]="stats().deliveredCount"
          subtitle="Fulfilled successfully"
          [icon]="LucideCheckCircleIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
          [clickable]="true"
          (click)="onFilterStatus('Delivered')"
        />
      </div>

      <!-- Filters & Tabs -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'all'"
              (click)="onFilterStatus('all')"
            >
              All Orders ({{ facade.orders().length }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'New'"
              (click)="onFilterStatus('New')"
            >
              New ({{ stats().newCount }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Processing'"
              (click)="onFilterStatus('Processing')"
            >
              Processing
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Out for Delivery'"
              (click)="onFilterStatus('Out for Delivery')"
            >
              Out for Delivery
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'Delivered'"
              (click)="onFilterStatus('Delivered')"
            >
              Delivered
            </button>
          </div>
        </div>

        <div class="pt-3 max-w-md">
          <app-search-input
            placeholder="Search by order ID, customer name, phone, address..."
            (searchChange)="facade.searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- Orders Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredOrders()"
        [loading]="facade.loading()"
        emptyTitle="No online orders found"
        emptyDescription="Customer orders from the online store platform will appear here."
        (rowClick)="onViewOrder($event)"
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('orderNumber') {
              <div class="flex items-center gap-2">
                <a [routerLink]="['/online-orders', item.id]" class="font-mono font-bold text-primary hover:underline" (click)="$event.stopPropagation()">
                  {{ item.orderNumber }}
                </a>
                @if (item.prescriptionUrl) {
                  <app-badge [variant]="item.isPrescriptionVerified ? 'success' : 'warning'" size="sm">
                    {{ item.isPrescriptionVerified ? 'Rx Verified' : 'Rx Attached' }}
                  </app-badge>
                }
              </div>
            }

            @case ('customerName') {
              <div>
                <span class="font-semibold text-primary block">{{ item.customerName }}</span>
                <span class="text-xs text-muted">{{ item.customerPhone }} • {{ item.deliveryType }}</span>
              </div>
            }

            @case ('createdAt') {
              <span class="text-sm text-secondary">{{ item.createdAt | date:'short' }}</span>
            }

            @case ('items') {
              <span class="font-medium text-sm">{{ item.items.length }} Medicines</span>
            }

            @case ('status') {
              @switch (item.status) {
                @case ('Delivered') {
                  <app-badge variant="success" size="sm" [showDot]="true">Delivered</app-badge>
                }
                @case ('Out for Delivery') {
                  <app-badge variant="purple" size="sm">Out for Delivery</app-badge>
                }
                @case ('Ready for Pickup') {
                  <app-badge variant="info" size="sm">Ready for Pickup</app-badge>
                }
                @case ('Processing') {
                  <app-badge variant="info" size="sm">Processing</app-badge>
                }
                @case ('Under Review') {
                  <app-badge variant="warning" size="sm">Under Review</app-badge>
                }
                @case ('New') {
                  <app-badge variant="warning" size="sm" [showDot]="true">New Order</app-badge>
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
              [routerLink]="['/online-orders', item.id]"
              class="btn-icon-action"
              title="View & Process Order"
            >
              <svg lucideEye [size]="15"></svg>
            </a>
          </div>
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`
    .order-stats-grid {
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
    .flex { display: flex; }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .hover\\:underline:hover { text-decoration: underline; }
  `],
})
export class OrderListPage {
  protected readonly facade = inject(OrderFacade);
  private readonly router = inject(Router);

  protected readonly LucideClockIcon = LucideClock;
  protected readonly LucidePackageIcon = LucidePackage;
  protected readonly LucideTruckIcon = LucideTruck;
  protected readonly LucideCheckCircleIcon = LucideCheckCircle;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Online Orders', route: '/online-orders' },
  ];

  protected readonly stats = computed(() => this.facade.stats());
  protected readonly filteredOrders = computed(() => this.facade.filteredOrders());

  protected readonly columns: ColumnDef<OnlineOrder>[] = [
    { key: 'orderNumber', label: 'Order # & Rx', sortable: true, width: '22%' },
    { key: 'customerName', label: 'Customer Details', sortable: true, width: '24%' },
    { key: 'createdAt', label: 'Order Date', sortable: true, width: '14%' },
    { key: 'items', label: 'Medicines', width: '12%' },
    { key: 'status', label: 'Fulfillment Status', sortable: true, width: '14%' },
    { key: 'grandTotal', label: 'Total Amount', sortable: true, align: 'right', width: '14%' },
  ];

  onFilterStatus(status: OnlineOrderStatus | 'all'): void {
    this.facade.filterStatus.set(status);
  }

  onViewOrder(order: OnlineOrder): void {
    this.router.navigate(['/online-orders', order.id]);
  }
}
