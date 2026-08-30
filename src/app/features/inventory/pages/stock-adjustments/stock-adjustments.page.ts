import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideSlidersHorizontal,
  LucidePlus,
  LucideFileText,
  LucideCheckCircle,
  LucideAlertTriangle,
} from '@lucide/angular';

import { InventoryFacade } from '../../services/inventory.facade';
import { StockAdjustment, AdjustmentType } from '../../../../core/models/inventory.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-stock-adjustments',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucidePlus,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    BadgeComponent,
    ModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Stock Adjustments & Audit Log</h1>
          <p class="page-subtitle">Track and record physical inventory reconciliation, damages, expiries, and shrinkage.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/inventory" class="btn btn-secondary">
            Stock Overview
          </a>
          <button type="button" class="btn btn-primary" (click)="openCreateModal()">
            <svg lucidePlus [size]="16"></svg>
            New Adjustment
          </button>
        </div>
      </div>

      <!-- Search & Filters -->
      <div class="card p-4 mb-4">
        <div class="max-w-md">
          <app-search-input
            placeholder="Search by reference, medicine name, batch #, reason..."
            (searchChange)="searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- Adjustments Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredAdjustments()"
        [loading]="facade.loading()"
        emptyTitle="No stock adjustments found"
        emptyDescription="All inventory reconciliations and damage adjustments will appear here."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('referenceNumber') {
              <span class="font-mono font-bold text-primary">{{ item.referenceNumber }}</span>
            }

            @case ('adjustmentDate') {
              <span class="text-sm text-secondary">{{ item.adjustmentDate | date:'medium' }}</span>
            }

            @case ('medicineName') {
              <div>
                <span class="font-semibold text-primary block">{{ item.medicineName }}</span>
                <span class="text-xs text-muted">Batch: {{ item.batchNumber }}</span>
              </div>
            }

            @case ('adjustmentType') {
              @switch (item.adjustmentType) {
                @case ('Damage') {
                  <app-badge variant="danger" size="sm">Damaged Goods</app-badge>
                }
                @case ('Expired') {
                  <app-badge variant="danger" size="sm">Expired Disposal</app-badge>
                }
                @case ('Lost') {
                  <app-badge variant="warning" size="sm">Shrinkage / Lost</app-badge>
                }
                @case ('Increase') {
                  <app-badge variant="success" size="sm">Stock Found</app-badge>
                }
                @default {
                  <app-badge variant="info" size="sm">Audit Correction</app-badge>
                }
              }
            }

            @case ('quantity') {
              <div class="text-right">
                <span
                  class="font-bold text-sm"
                  [style.color]="item.newQuantity < item.previousQuantity ? 'var(--color-danger-600)' : 'var(--color-success-600)'"
                >
                  {{ item.newQuantity < item.previousQuantity ? '-' : '+' }}{{ item.quantity }} Packs
                </span>
                <span class="text-xs text-muted block">{{ item.previousQuantity }} ➔ {{ item.newQuantity }}</span>
              </div>
            }

            @case ('reason') {
              <span class="text-sm text-secondary">{{ item.reason }}</span>
            }

            @case ('adjustedBy') {
              <span class="text-xs font-semibold px-2 py-1 bg-subtle rounded border-default">
                {{ item.adjustedBy }}
              </span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>
      </app-data-table>

      <!-- New Adjustment Modal -->
      <app-modal
        [isOpen]="modalOpen()"
        title="Record Stock Adjustment"
        subtitle="Log physical audit reconciliation, damage, or discrepancy"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="form-field">
            <label for="medSelect" class="label label-required">Select Batch</label>
            <select id="medSelect" formControlName="batchId" class="select" (change)="onBatchSelected($event)">
              <option [value]="null">Select an active batch...</option>
              @for (batch of activeBatches(); track batch.id) {
                <option [value]="batch.id">
                  {{ batch.medicineName }} — Batch: {{ batch.batchNumber }} (Current: {{ batch.currentQuantity }} Packs)
                </option>
              }
            </select>
          </div>

          @if (selectedBatch()) {
            <div class="p-3 bg-subtle rounded border-default">
              <div class="flex justify-between text-xs text-muted">
                <span>Medicine: <strong>{{ selectedBatch()?.medicineName }}</strong></span>
                <span>Current Stock: <strong class="text-primary">{{ selectedBatch()?.currentQuantity }} Packs</strong></span>
              </div>
            </div>
          }

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="adjType" class="label label-required">Adjustment Type</label>
              <select id="adjType" formControlName="adjustmentType" class="select">
                <option value="Correction">Audit Reconciliation / Count</option>
                <option value="Damage">Damaged / Broken Packaging</option>
                <option value="Expired">Expired Stock Disposal</option>
                <option value="Lost">Theft / Unaccounted Shrinkage</option>
                <option value="Increase">Found / Extra Stock</option>
              </select>
            </div>

            <div class="form-field">
              <label for="newQty" class="label label-required">New Exact Quantity</label>
              <input
                id="newQty"
                type="number"
                formControlName="newQuantity"
                class="input font-bold"
                min="0"
                placeholder="0"
              />
            </div>
          </div>

          <div class="form-field">
            <label for="reason" class="label label-required">Reason / Audit Notes</label>
            <textarea
              id="reason"
              formControlName="reason"
              class="input"
              rows="2"
              placeholder="e.g. Broken ampoules during shelf restocking"
            ></textarea>
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid"
            (click)="onSubmitAdjustment()"
          >
            Confirm Adjustment
          </button>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .p-3 { padding: 0.75rem; }
    .p-4 { padding: 1rem; }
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
    .text-right { text-align: right; }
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
  `],
})
export class StockAdjustmentsPage {
  protected readonly facade = inject(InventoryFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Inventory', route: '/inventory' },
    { label: 'Stock Adjustments' },
  ];

  protected readonly searchTerm = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly selectedBatch = signal<any | null>(null);

  protected readonly adjustments = computed(() => this.facade.adjustments());
  protected readonly activeBatches = computed(() => this.facade.batches().filter(b => b.isActive));

  protected readonly filteredAdjustments = computed(() => {
    const list = this.adjustments();
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return list;
    return list.filter(a =>
      a.referenceNumber.toLowerCase().includes(term) ||
      a.medicineName.toLowerCase().includes(term) ||
      a.batchNumber.toLowerCase().includes(term) ||
      a.reason.toLowerCase().includes(term) ||
      a.adjustedBy.toLowerCase().includes(term)
    );
  });

  protected readonly columns: ColumnDef<StockAdjustment>[] = [
    { key: 'referenceNumber', label: 'Reference #', sortable: true, width: '15%' },
    { key: 'adjustmentDate', label: 'Date & Time', sortable: true, width: '18%' },
    { key: 'medicineName', label: 'Medicine & Batch', sortable: true, width: '22%' },
    { key: 'adjustmentType', label: 'Reason Type', sortable: true, width: '15%' },
    { key: 'quantity', label: 'Adjustment', sortable: true, align: 'right', width: '12%' },
    { key: 'reason', label: 'Audit Remarks', width: '18%' },
  ];

  protected readonly form: FormGroup = this.fb.group({
    batchId: [null, [Validators.required]],
    adjustmentType: ['Correction', [Validators.required]],
    newQuantity: [0, [Validators.required, Validators.min(0)]],
    reason: ['', [Validators.required]],
  });

  openCreateModal(): void {
    this.selectedBatch.set(null);
    this.form.reset({ adjustmentType: 'Correction' });
    this.modalOpen.set(true);
  }

  onBatchSelected(e: Event): void {
    const batchId = Number((e.target as HTMLSelectElement).value);
    const batch = this.activeBatches().find(b => b.id === batchId);
    this.selectedBatch.set(batch || null);
    if (batch) {
      this.form.patchValue({ newQuantity: batch.currentQuantity });
    }
  }

  onSubmitAdjustment(): void {
    const batch = this.selectedBatch();
    if (!batch || this.form.invalid) return;

    const val = this.form.value;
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
      () => this.modalOpen.set(false)
    );
  }
}
