import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideLayers,
  LucideAlertTriangle,
  LucideSlidersHorizontal,
  LucideCalendar,
  LucideEdit,
} from '@lucide/angular';

import { InventoryFacade } from '../../services/inventory.facade';
import { Batch, AdjustmentType } from '../../../../core/models/inventory.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { ExpiryStatusPipe } from '../../../../shared/pipes/expiry-status.pipe';

@Component({
  selector: 'app-batch-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideSlidersHorizontal,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    BadgeComponent,
    ModalComponent,
    CurrencyInrPipe,
    ExpiryStatusPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Batch Inventory Ledger</h1>
          <p class="page-subtitle">Granular batch-level tracking with First Expiring First Out (FEFO) lifecycle rules.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/inventory" class="btn btn-secondary">
            Stock Overview
          </a>
          <a routerLink="/inventory/adjustments" class="btn btn-primary">
            <svg lucideSlidersHorizontal [size]="16"></svg>
            Stock Adjustment History
          </a>
        </div>
      </div>

      <!-- Filters & Expiry Tabs -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterExpiryTier() === 'all'"
              (click)="facade.filterExpiryTier.set('all')"
            >
              All Batches ({{ batches().length }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterExpiryTier() === 'expired'"
              (click)="facade.filterExpiryTier.set('expired')"
            >
              Expired
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterExpiryTier() === 'critical'"
              (click)="facade.filterExpiryTier.set('critical')"
            >
              &lt; 30 Days
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterExpiryTier() === 'warning'"
              (click)="facade.filterExpiryTier.set('warning')"
            >
              30–60 Days
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterExpiryTier() === 'healthy'"
              (click)="facade.filterExpiryTier.set('healthy')"
            >
              Healthy
            </button>
          </div>
        </div>

        <div class="pt-3 max-w-md">
          <app-search-input
            placeholder="Search by batch number, medicine, supplier, rack..."
            (searchChange)="facade.searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- Batches Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredBatches()"
        [loading]="facade.loading()"
        emptyTitle="No matching batches"
        emptyDescription="Try clearing your search query or switching expiry filters."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('batchNumber') {
              <div class="flex items-center gap-2">
                <span class="font-mono font-bold text-primary">{{ item.batchNumber }}</span>
                @if (!item.isActive) {
                  <app-badge variant="neutral" size="sm">Inactive</app-badge>
                }
              </div>
            }

            @case ('medicineName') {
              <a [routerLink]="['/medicines', item.medicineId]" class="font-semibold text-primary block hover:underline">
                {{ item.medicineName }}
              </a>
            }

            @case ('supplierName') {
              <span class="text-sm text-secondary">{{ item.supplierName }}</span>
            }

            @case ('expiryDate') {
              <div>
                <span class="text-xs font-semibold block">{{ item.expiryDate }}</span>
                @switch ((item.expiryDate | expiryStatus)?.status) {
                  @case ('expired') {
                    <app-badge variant="danger" size="sm" [showDot]="true">Expired</app-badge>
                  }
                  @case ('critical') {
                    <app-badge variant="danger" size="sm" [showDot]="true">&lt; 30 Days</app-badge>
                  }
                  @case ('warning') {
                    <app-badge variant="warning" size="sm" [showDot]="true">&lt; 60 Days</app-badge>
                  }
                  @case ('attention') {
                    <app-badge variant="warning" size="sm">60-90 Days</app-badge>
                  }
                  @default {
                    <app-badge variant="success" size="sm">Good</app-badge>
                  }
                }
              </div>
            }

            @case ('currentQuantity') {
              <span
                class="font-bold text-sm"
                [style.color]="item.currentQuantity === 0 ? 'var(--color-danger-600)' : 'var(--text-primary)'"
              >
                {{ item.currentQuantity }} / {{ item.initialQuantity }}
              </span>
            }

            @case ('purchasePrice') {
              <span class="text-sm text-secondary">{{ item.purchasePrice | currencyInr }}</span>
            }

            @case ('mrp') {
              <span class="text-sm font-semibold">{{ item.mrp | currencyInr }}</span>
            }

            @case ('rackLocation') {
              <span class="text-xs font-medium px-2 py-0.5 bg-subtle rounded border-default">
                {{ item.rackLocation || '—' }}
              </span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>

        <ng-template #actionTemplate let-item>
          <div class="flex items-center justify-end gap-1">
            <button
              type="button"
              class="btn btn-sm btn-secondary"
              (click)="openAdjustModal(item)"
              title="Quick Adjust Stock"
            >
              Adjust
            </button>
          </div>
        </ng-template>
      </app-data-table>

      <!-- Quick Adjust Modal -->
      <app-modal
        [isOpen]="adjustModalOpen()"
        title="Adjust Batch Stock"
        [subtitle]="'Update stock quantity for batch ' + (selectedBatch()?.batchNumber || '')"
        (close)="adjustModalOpen.set(false)"
      >
        @if (selectedBatch()) {
          <form [formGroup]="adjustForm" class="flex flex-col gap-4">
            <div class="p-3 bg-subtle rounded border-default flex items-center justify-between">
              <div>
                <p class="font-semibold text-sm text-primary mb-0">{{ selectedBatch()?.medicineName }}</p>
                <p class="text-xs text-muted mb-0">Batch: {{ selectedBatch()?.batchNumber }} • Expiry: {{ selectedBatch()?.expiryDate }}</p>
              </div>
              <div class="text-right">
                <p class="text-xs text-muted mb-0">Current Quantity</p>
                <p class="font-bold text-lg text-primary mb-0">{{ selectedBatch()?.currentQuantity }} Packs</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="adjType" class="label label-required">Adjustment Type</label>
                <select id="adjType" formControlName="adjustmentType" class="select">
                  <option value="Correction">Stock Count Correction</option>
                  <option value="Damage">Damaged Goods</option>
                  <option value="Expired">Expired Stock Disposal</option>
                  <option value="Lost">Lost / Shrinkage</option>
                  <option value="Increase">Found Stock (Increase)</option>
                </select>
              </div>

              <div class="form-field">
                <label for="newQty" class="label label-required">New Quantity (Packs)</label>
                <input
                  id="newQty"
                  type="number"
                  formControlName="newQuantity"
                  class="input font-bold"
                  min="0"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="adjReason" class="label label-required">Audit Reason / Remarks</label>
              <textarea
                id="adjReason"
                formControlName="reason"
                class="input"
                rows="2"
                placeholder="Reason for adjusting this batch quantity..."
              ></textarea>
            </div>
          </form>
        }

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="adjustModalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="adjustForm.invalid"
            (click)="onSaveAdjustment()"
          >
            Apply Adjustment
          </button>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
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

    .p-3 { padding: 0.75rem; }
    .p-4 { padding: 1rem; }
    .pt-3 { padding-top: 0.75rem; }
    .pb-3 { padding-bottom: 0.75rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .w-full { width: 100%; }
    .block { display: block; }
    .bg-subtle { background-color: var(--bg-subtle); }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-lg { font-size: 1.125rem; }
    .text-right { text-align: right; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .border-default { border: 1px solid var(--border-default); }
    .rounded { border-radius: var(--radius-sm); }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
export class BatchListPage {
  protected readonly facade = inject(InventoryFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Inventory', route: '/inventory' },
    { label: 'Batches' },
  ];

  protected readonly adjustModalOpen = signal(false);
  protected readonly selectedBatch = signal<Batch | null>(null);

  protected readonly batches = computed(() => this.facade.batches());
  protected readonly filteredBatches = computed(() => this.facade.filteredBatches());

  protected readonly columns: ColumnDef<Batch>[] = [
    { key: 'batchNumber', label: 'Batch No.', sortable: true, width: '15%' },
    { key: 'medicineName', label: 'Medicine Formulation', sortable: true, width: '25%' },
    { key: 'supplierName', label: 'Distributor / Supplier', sortable: true, width: '18%' },
    { key: 'expiryDate', label: 'Expiry Date', sortable: true, width: '12%' },
    { key: 'currentQuantity', label: 'Stock (Curr / Init)', sortable: true, align: 'right', width: '12%' },
    { key: 'purchasePrice', label: 'Cost', sortable: true, align: 'right', width: '8%' },
    { key: 'mrp', label: 'MRP', sortable: true, align: 'right', width: '8%' },
    { key: 'rackLocation', label: 'Rack', sortable: true, width: '10%' },
  ];

  protected readonly adjustForm: FormGroup = this.fb.group({
    adjustmentType: ['Correction', [Validators.required]],
    newQuantity: [0, [Validators.required, Validators.min(0)]],
    reason: ['', [Validators.required]],
  });

  openAdjustModal(batch: Batch): void {
    this.selectedBatch.set(batch);
    this.adjustForm.patchValue({
      adjustmentType: 'Correction',
      newQuantity: batch.currentQuantity,
      reason: 'Physical inventory stock count verification',
    });
    this.adjustModalOpen.set(true);
  }

  onSaveAdjustment(): void {
    const batch = this.selectedBatch();
    if (!batch || this.adjustForm.invalid) return;

    const val = this.adjustForm.value;
    this.facade.saveAdjustment(
      batch.medicineId,
      batch.medicineName || 'Medicine',
      batch.id,
      batch.batchNumber,
      val.adjustmentType as AdjustmentType,
      batch.currentQuantity,
      Number(val.newQuantity),
      val.reason,
      'Pharmacist (Onkar)',
      () => this.adjustModalOpen.set(false)
    );
  }
}
