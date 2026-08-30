import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucidePackage,
  LucideLayers,
  LucideAlertTriangle,
  LucideArrowRight,
  LucideSlidersHorizontal,
  LucidePlus,
} from '@lucide/angular';

import { InventoryFacade } from '../../services/inventory.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { ExpiryStatusPipe } from '../../../../shared/pipes/expiry-status.pipe';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucidePackage,
    LucideLayers,
    LucideArrowRight,
    LucideSlidersHorizontal,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    CurrencyInrPipe,
    ExpiryStatusPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Inventory Stock Overview</h1>
          <p class="page-subtitle">Track real-time stock levels, batch aggregations, storage locations, and valuations.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/inventory/batches" class="btn btn-secondary">
            <svg lucideLayers [size]="16"></svg>
            Batch Ledger
          </a>
          <a routerLink="/inventory/adjustments" class="btn btn-primary">
            <svg lucideSlidersHorizontal [size]="16"></svg>
            Adjust Stock
          </a>
        </div>
      </div>

      <!-- Inventory KPI Stats -->
      <div class="inventory-stats-grid">
        <app-stat-card
          title="Total Stock Units"
          [value]="stats().totalPacks + ' Packs'"
          subtitle="Across all medicines"
          [icon]="LucidePackageIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
        />
        <app-stat-card
          title="Purchase Valuation"
          [value]="stats().totalValuation | currencyInr"
          subtitle="At actual purchase cost"
          [icon]="LucideLayersIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
        />
        <app-stat-card
          title="Retail Potential"
          [value]="stats().totalRetailValuation | currencyInr"
          subtitle="Valuation at MRP"
          [icon]="LucideLayersIcon"
          iconBg="rgba(139, 92, 246, 0.12)"
          iconColor="#7c3aed"
        />
        <app-stat-card
          title="Low Stock Items"
          [value]="stats().lowStockCount"
          subtitle="Reorder needed"
          [icon]="LucideAlertTriangleIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
        />
      </div>

      <!-- Search & Filters -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="max-w-md w-full">
            <app-search-input
              placeholder="Search by medicine, brand, generic, rack location..."
              (searchChange)="facade.searchTerm.set($event)"
            />
          </div>

          <div class="flex items-center gap-2">
            <a routerLink="/inventory/batches" class="btn btn-sm btn-secondary">
              View All Batches ({{ totalBatches() }})
            </a>
            <a routerLink="/expiry" class="btn btn-sm btn-secondary text-danger">
              Expiry Alerts
            </a>
          </div>
        </div>
      </div>

      <!-- Stock Table -->
      <app-data-table
        [columns]="columns"
        [data]="stockList()"
        [loading]="facade.loading()"
        emptyTitle="No inventory matches"
        emptyDescription="Try clearing your search query."
        (rowClick)="onViewMedicine($event)"
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div class="flex items-center gap-3">
                <div class="stock-icon-box">
                  <svg lucidePackage [size]="16"></svg>
                </div>
                <div>
                  <a [routerLink]="['/medicines', item.id]" class="font-semibold text-primary block hover:underline" (click)="$event.stopPropagation()">
                    {{ item.brandName }}
                  </a>
                  <span class="text-xs text-muted">{{ item.genericName }} • {{ item.strength }}</span>
                </div>
              </div>
            }

            @case ('categoryName') {
              <span class="text-sm text-secondary">{{ item.categoryName }}</span>
            }

            @case ('rackLocation') {
              <span class="text-xs font-semibold px-2 py-1 bg-subtle rounded border-default">
                {{ item.rackLocation }}
              </span>
            }

            @case ('activeBatchCount') {
              <span class="text-sm font-semibold">
                {{ item.activeBatchCount }} {{ item.activeBatchCount === 1 ? 'Batch' : 'Batches' }}
              </span>
            }

            @case ('nearestExpiry') {
              @if (item.nearestExpiry) {
                <div>
                  <span class="text-xs font-medium block">{{ item.nearestExpiry }}</span>
                  @switch ((item.nearestExpiry | expiryStatus)?.status) {
                    @case ('critical') {
                      <app-badge variant="danger" size="sm">&lt; 30 Days</app-badge>
                    }
                    @case ('warning') {
                      <app-badge variant="warning" size="sm">&lt; 60 Days</app-badge>
                    }
                    @default {
                      <app-badge variant="success" size="sm">OK</app-badge>
                    }
                  }
                </div>
              } @else {
                <span class="text-xs text-muted">—</span>
              }
            }

            @case ('totalPacks') {
              @if (item.totalPacks === 0) {
                <app-badge variant="danger" size="sm" [showDot]="true">Out of Stock</app-badge>
              } @else if (item.totalPacks <= item.minStockLevel) {
                <app-badge variant="warning" size="sm" [showDot]="true">
                  {{ item.totalPacks }} Packs (Low)
                </app-badge>
              } @else {
                <span class="font-bold text-sm text-success">
                  {{ item.totalPacks }} Packs
                </span>
              }
            }

            @case ('totalValuation') {
              <span class="font-semibold text-sm">{{ item.totalValuation | currencyInr }}</span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>

        <ng-template #actionTemplate let-item>
          <div class="flex items-center justify-end gap-1">
            <a
              [routerLink]="['/medicines', item.id]"
              class="btn-icon-action"
              title="View Medicine & Batches"
            >
              <svg lucideArrowRight [size]="15"></svg>
            </a>
          </div>
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`
    .inventory-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .stock-icon-box {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background-color: var(--status-info-bg);
      color: var(--color-brand-600);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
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
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .w-full { width: 100%; }
    .block { display: block; }
    .bg-subtle { background-color: var(--bg-subtle); }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .text-success { color: var(--color-success-600); }
    .text-danger { color: var(--color-danger-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .flex { display: flex; }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .rounded { border-radius: var(--radius-sm); }
    .border-default { border: 1px solid var(--border-default); }
    .hover\\:underline:hover { text-decoration: underline; }
  `],
})
export class InventoryListPage {
  protected readonly facade = inject(InventoryFacade);
  private readonly router = inject(Router);

  protected readonly LucidePackageIcon = LucidePackage;
  protected readonly LucideLayersIcon = LucideLayers;
  protected readonly LucideAlertTriangleIcon = LucideAlertTriangle;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Inventory', route: '/inventory' },
    { label: 'Stock Overview' },
  ];

  protected readonly stats = computed(() => this.facade.overviewStats());
  protected readonly stockList = computed(() => this.facade.medicineStockList());
  protected readonly totalBatches = computed(() => this.facade.batches().length);

  protected readonly columns: ColumnDef<any>[] = [
    { key: 'name', label: 'Medicine & Formulation', sortable: true, width: '28%' },
    { key: 'categoryName', label: 'Category', sortable: true, width: '16%' },
    { key: 'rackLocation', label: 'Rack Location', sortable: true, width: '14%' },
    { key: 'activeBatchCount', label: 'Batches', sortable: true, width: '10%' },
    { key: 'nearestExpiry', label: 'Nearest Expiry', sortable: true, width: '12%' },
    { key: 'totalPacks', label: 'Current Stock', sortable: true, align: 'right', width: '10%' },
    { key: 'totalValuation', label: 'Stock Valuation', sortable: true, align: 'right', width: '10%' },
  ];

  onViewMedicine(item: { id: number }): void {
    this.router.navigate(['/medicines', item.id]);
  }
}
