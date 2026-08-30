import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucidePlus,
  LucidePill,
  LucideEye,
  LucideEdit,
  LucideTrash2,
  LucideDownload,
  LucideAlertTriangle,
  LucideShieldAlert,
  LucideCheckCircle,
  LucidePackage,
} from '@lucide/angular';

import { MedicineFacade } from '../../services/medicine.facade';
import { Medicine } from '../../../../core/models/medicine.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { PERMISSIONS } from '../../../../core/constants/permission.constants';

@Component({
  selector: 'app-medicine-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucidePlus,
    LucidePill,
    LucideEye,
    LucideEdit,
    LucideTrash2,
    LucideDownload,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    ConfirmDialogComponent,
    CurrencyInrPipe,
    HasPermissionDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">

      <!-- Breadcrumbs -->
      <app-breadcrumbs [items]="breadcrumbs" />

      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Medicine Catalog</h1>
          <p class="page-subtitle">Manage medicine inventory, pricing, batch tracking, and regulatory details.</p>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" class="btn btn-secondary" (click)="exportToCsv()">
            <svg lucideDownload [size]="16"></svg>
            Export CSV
          </button>
          <a
            routerLink="/medicines/new"
            class="btn btn-primary"
            *hasPermission="permissions.MEDICINE_CREATE"
          >
            <svg lucidePlus [size]="16"></svg>
            Add Medicine
          </a>
        </div>
      </div>

      <!-- KPI Stats Grid -->
      <div class="medicine-stats-grid">
        <app-stat-card
          title="Total Products"
          [value]="stats().totalCount"
          subtitle="Active catalog items"
          [icon]="LucidePillIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
        />
        <app-stat-card
          title="Low Stock Alert"
          [value]="stats().lowStockCount"
          subtitle="Below reorder threshold"
          [icon]="LucideAlertTriangleIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
          [clickable]="true"
          (click)="onFilterByStatus('lowStock')"
        />
        <app-stat-card
          title="Out of Stock"
          [value]="stats().outOfStockCount"
          subtitle="Zero quantity in stock"
          [icon]="LucideAlertTriangleIcon"
          iconBg="rgba(239, 68, 68, 0.12)"
          iconColor="var(--color-danger-600)"
          [clickable]="true"
          (click)="onFilterByStatus('outOfStock')"
        />
        <app-stat-card
          title="Schedule Drugs"
          [value]="stats().prescriptionCount"
          subtitle="Rx Prescription required"
          [icon]="LucideShieldAlertIcon"
          iconBg="rgba(139, 92, 246, 0.12)"
          iconColor="#7c3aed"
        />
      </div>

      <!-- Filter Controls Bar -->
      <div class="card medicine-filters-card">
        <div class="filters-top">
          <!-- Quick Status Tabs -->
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="currentStockStatus() === 'all'"
              (click)="onFilterByStatus('all')"
            >
              All Items ({{ stats().totalCount }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="currentStockStatus() === 'inStock'"
              (click)="onFilterByStatus('inStock')"
            >
              In Stock
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="currentStockStatus() === 'lowStock'"
              (click)="onFilterByStatus('lowStock')"
            >
              Low Stock ({{ stats().lowStockCount }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="currentStockStatus() === 'outOfStock'"
              (click)="onFilterByStatus('outOfStock')"
            >
              Out of Stock ({{ stats().outOfStockCount }})
            </button>
          </div>
        </div>

        <div class="filters-row">
          <!-- Search Input -->
          <div class="filters-search">
            <app-search-input
              placeholder="Search by brand name, generic formula, SKU code..."
              (searchChange)="onSearch($event)"
            />
          </div>

          <!-- Category Select -->
          <div class="filters-select">
            <select
              class="select"
              (change)="onCategoryChange($event)"
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              @for (cat of categories(); track cat.id) {
                <option [value]="cat.id">{{ cat.name }}</option>
              }
            </select>
          </div>

          <!-- Manufacturer Select -->
          <div class="filters-select">
            <select
              class="select"
              (change)="onManufacturerChange($event)"
              aria-label="Filter by manufacturer"
            >
              <option value="">All Manufacturers</option>
              @for (manu of manufacturers(); track manu.id) {
                <option [value]="manu.id">{{ manu.name }}</option>
              }
            </select>
          </div>
        </div>
      </div>

      <!-- Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="medicines()"
        [loading]="facade.loading()"
        emptyTitle="No medicines found"
        emptyDescription="Try adjusting your search query or clear category filters."
        (rowClick)="onViewDetails($event)"
      >
        <!-- Custom Cell Template -->
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div class="medicine-name-cell">
                <div class="medicine-icon-box">
                  <svg lucidePill [size]="16"></svg>
                </div>
                <div class="medicine-meta">
                  <a [routerLink]="['/medicines', item.id]" class="medicine-brand-name font-semibold" (click)="$event.stopPropagation()">
                    {{ item.brandName }}
                  </a>
                  <span class="medicine-generic-name text-xs text-muted">
                    {{ item.genericName }} • {{ item.strength }}
                  </span>
                </div>
              </div>
            }

            @case ('categoryName') {
              <span class="text-sm font-medium" style="color: var(--text-secondary)">
                {{ item.categoryName }}
              </span>
            }

            @case ('dosageForm') {
              <span class="text-xs font-semibold px-2 py-1 rounded bg-subtle text-secondary">
                {{ item.dosageForm }}
              </span>
            }

            @case ('scheduleType') {
              @if (item.scheduleType === 'Schedule H1') {
                <app-badge variant="danger" size="sm" [showDot]="true">Schedule H1</app-badge>
              } @else if (item.scheduleType === 'Schedule H') {
                <app-badge variant="warning" size="sm" [showDot]="true">Schedule H</app-badge>
              } @else if (item.requiresPrescription) {
                <app-badge variant="purple" size="sm">Rx</app-badge>
              } @else {
                <span class="text-xs text-muted">OTC</span>
              }
            }

            @case ('mrp') {
              <span class="font-medium text-sm">{{ item.mrp | currencyInr }}</span>
            }

            @case ('saleRate') {
              <span class="font-bold text-sm text-primary">{{ item.saleRate | currencyInr }}</span>
            }

            @case ('totalStock') {
              @if ((item.totalStock ?? 0) === 0) {
                <app-badge variant="danger" size="sm" [showDot]="true">Out of Stock</app-badge>
              } @else if ((item.totalStock ?? 0) <= item.minStockLevel) {
                <app-badge variant="warning" size="sm" [showDot]="true">
                  {{ item.totalStock }} {{ item.dosageForm === 'Syrup' || item.dosageForm === 'Suspension' ? 'Bottles' : 'Packs' }}
                </app-badge>
              } @else {
                <span class="font-semibold text-sm" style="color: var(--color-success-600)">
                  {{ item.totalStock }} Packs
                </span>
              }
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>

        <!-- Row Actions Template -->
        <ng-template #actionTemplate let-item>
          <div class="row-actions">
            <a
              [routerLink]="['/medicines', item.id]"
              class="btn-icon-action"
              title="View Medicine Details"
            >
              <svg lucideEye [size]="16"></svg>
            </a>
            <a
              [routerLink]="['/medicines', item.id, 'edit']"
              class="btn-icon-action"
              title="Edit Medicine"
              *hasPermission="permissions.MEDICINE_UPDATE"
            >
              <svg lucideEdit [size]="16"></svg>
            </a>
            <button
              type="button"
              class="btn-icon-action btn-icon-action--danger"
              title="Delete Medicine"
              *hasPermission="permissions.MEDICINE_DELETE"
              (click)="onConfirmDelete(item)"
            >
              <svg lucideTrash2 [size]="16"></svg>
            </button>
          </div>
        </ng-template>
      </app-data-table>

      <!-- Delete Confirmation Dialog -->
      <app-confirm-dialog
        [isOpen]="deleteModalOpen()"
        title="Delete Medicine"
        [message]="'Are you sure you want to delete ' + (selectedMedicine()?.name || 'this medicine') + '? This will remove it from the catalog.'"
        confirmText="Delete"
        type="danger"
        (confirm)="onDeleteConfirmed()"
        (cancel)="deleteModalOpen.set(false)"
      />
    </div>
  `,
  styles: [`
    .medicine-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .medicine-filters-card {
      padding: 1rem 1.25rem;
      margin-bottom: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .filters-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 0.75rem;
    }

    .filter-tabs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      overflow-x: auto;
    }

    .filter-tab {
      padding: 0.4rem 0.875rem;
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

    .filters-row {
      display: grid;
      grid-template-columns: 1fr 220px 220px;
      gap: 0.75rem;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .medicine-name-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .medicine-icon-box {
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

    .medicine-meta {
      display: flex;
      flex-direction: column;
    }

    .medicine-brand-name {
      color: var(--text-primary);
      font-size: 0.875rem;
      text-decoration: none;

      &:hover {
        color: var(--color-brand-600);
        text-decoration: underline;
      }
    }

    .medicine-generic-name {
      color: var(--text-muted);
    }

    .row-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.375rem;
    }

    .btn-icon-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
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

    .btn-icon-action--danger:hover {
      background-color: var(--status-danger-bg);
      color: var(--color-danger-600);
      border-color: var(--color-danger-500);
    }

    .bg-subtle { background-color: var(--bg-subtle); }
    .text-secondary { color: var(--text-secondary); }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--text-primary); }
    .rounded { border-radius: var(--radius-sm); }
  `],
})
export class MedicineListPage {
  protected readonly facade = inject(MedicineFacade);
  private readonly router = inject(Router);

  protected readonly permissions = PERMISSIONS;
  protected readonly LucidePillIcon = LucidePill;
  protected readonly LucideAlertTriangleIcon = LucideAlertTriangle;
  protected readonly LucideShieldAlertIcon = LucideShieldAlert;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Medicines', route: '/medicines' },
  ];

  protected readonly deleteModalOpen = signal(false);
  protected readonly selectedMedicine = signal<Medicine | null>(null);

  protected readonly stats = computed(() => this.facade.stats());
  protected readonly medicines = computed(() => this.facade.filteredMedicines());
  protected readonly categories = computed(() => this.facade.categories());
  protected readonly manufacturers = computed(() => this.facade.manufacturers());
  protected readonly currentStockStatus = computed(() => this.facade.filter().stockStatus);

  protected readonly columns: ColumnDef<Medicine>[] = [
    { key: 'name', label: 'Medicine & Formulation', sortable: true, width: '30%' },
    { key: 'categoryName', label: 'Category', sortable: true, width: '18%' },
    { key: 'dosageForm', label: 'Form', width: '10%' },
    { key: 'scheduleType', label: 'Schedule', sortable: true, width: '12%' },
    { key: 'mrp', label: 'MRP', sortable: true, align: 'right', width: '10%' },
    { key: 'saleRate', label: 'Rate', sortable: true, align: 'right', width: '10%' },
    { key: 'totalStock', label: 'Stock', sortable: true, align: 'right', width: '10%' },
  ];

  onSearch(term: string): void {
    this.facade.setSearchTerm(term);
  }

  onFilterByStatus(status: 'all' | 'inStock' | 'lowStock' | 'outOfStock'): void {
    this.facade.setStockStatus(status);
  }

  onCategoryChange(e: Event): void {
    const val = (e.target as HTMLSelectElement).value;
    this.facade.setCategoryFilter(val ? Number(val) : undefined);
  }

  onManufacturerChange(e: Event): void {
    const val = (e.target as HTMLSelectElement).value;
    this.facade.setManufacturerFilter(val ? Number(val) : undefined);
  }

  onViewDetails(medicine: Medicine): void {
    this.router.navigate(['/medicines', medicine.id]);
  }

  onConfirmDelete(medicine: Medicine): void {
    this.selectedMedicine.set(medicine);
    this.deleteModalOpen.set(true);
  }

  onDeleteConfirmed(): void {
    const med = this.selectedMedicine();
    if (med) {
      this.facade.deleteMedicine(med.id, med.name);
      this.deleteModalOpen.set(false);
      this.selectedMedicine.set(null);
    }
  }

  exportToCsv(): void {
    const items = this.medicines();
    if (items.length === 0) return;

    const headers = ['ID', 'Brand Name', 'Generic Name', 'SKU', 'Category', 'Manufacturer', 'Dosage Form', 'Strength', 'Pack Size', 'MRP', 'Sale Rate', 'Total Stock'];
    const rows = items.map(m => [
      m.id,
      `"${m.brandName}"`,
      `"${m.genericName}"`,
      m.code,
      `"${m.categoryName || ''}"`,
      `"${m.manufacturerName || ''}"`,
      m.dosageForm,
      `"${m.strength}"`,
      `"${m.packSize}"`,
      m.mrp,
      m.saleRate,
      m.totalStock ?? 0,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medistore_catalog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
