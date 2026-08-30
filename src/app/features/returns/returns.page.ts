import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideRotateCcw,
  LucidePlus,
  LucideReceipt,
  LucideCheckCircle,
  LucideAlertCircle,
} from '@lucide/angular';

import { MockDatabaseService } from '../../core/mock-data/mock-database.service';
import { ToastService } from '../../core/services/toast.service';
import { SaleReturn } from '../../core/models/sale.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../shared/components/data-table/data-table.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../shared/pipes/currency-inr.pipe';
import { positiveNumberValidator } from '../../shared/validators/form.validators';

const INITIAL_RETURNS: SaleReturn[] = [
  {
    id: 1,
    returnNumber: 'RET-2026-001',
    originalInvoiceNumber: 'INV-2026-1002',
    originalSaleId: 2,
    customerName: 'Priya Sharma',
    items: [
      {
        saleItemId: 1,
        medicineId: 3,
        medicineName: 'Pan-D Capsule',
        batchId: 3,
        batchNumber: 'BT-2026-003',
        returnQuantity: 1,
        unitPrice: 199.00,
        taxAmount: 23.88,
        refundAmount: 222.88,
        reason: 'Doctor Changed',
      }
    ],
    totalRefundAmount: 222.88,
    refundMethod: 'Cash',
    processedBy: 'Pharmacist (Onkar)',
    createdAt: '2026-08-29T14:30:00Z',
    notes: 'Prescription modified by gastroenterologist.',
  },
];

@Component({
  selector: 'app-returns',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucidePlus,
    BreadcrumbsComponent,
    DataTableComponent,
    BadgeComponent,
    ModalComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Sales Returns & Customer Refunds</h1>
          <p class="page-subtitle">Process customer medicine returns, restock undamaged batches, and manage cash/UPI refund vouchers.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openModal()">
          <svg lucidePlus [size]="16"></svg>
          Process Sale Return
        </button>
      </div>

      <app-data-table
        [columns]="columns"
        [data]="returns()"
        emptyTitle="No sales returns recorded"
        emptyDescription="Processed medicine return vouchers will appear in this ledger."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('returnNumber') {
              <span class="font-mono font-bold text-primary">{{ item.returnNumber }}</span>
            }

            @case ('originalInvoiceNumber') {
              <span class="font-mono text-sm font-semibold text-secondary">{{ item.originalInvoiceNumber }}</span>
            }

            @case ('customerName') {
              <span class="font-semibold text-primary block">{{ item.customerName }}</span>
            }

            @case ('refundMethod') {
              <app-badge variant="info" size="sm">{{ item.refundMethod }}</app-badge>
            }

            @case ('createdAt') {
              <span class="text-sm text-secondary">{{ item.createdAt | date:'short' }}</span>
            }

            @case ('totalRefundAmount') {
              <span class="font-bold text-sm text-danger">{{ item.totalRefundAmount | currencyInr }}</span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>
      </app-data-table>

      <!-- Process Return Modal -->
      <app-modal
        [isOpen]="modalOpen()"
        title="Process Medicine Return Voucher"
        subtitle="Reverse sales entry, restock batch quantity, and issue refund"
        size="lg"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="invSelect" class="label label-required">Select Original Tax Invoice</label>
              <select id="invSelect" formControlName="saleId" class="select" (change)="onSelectSale($event)">
                <option [value]="null">Select invoice...</option>
                @for (s of sales(); track s.id) {
                  <option [value]="s.id">{{ s.invoiceNumber }} ({{ s.customerName }} - {{ s.grandTotal | currencyInr }})</option>
                }
              </select>
            </div>

            <div class="form-field">
              <label for="refMethod" class="label label-required">Refund Method</label>
              <select id="refMethod" formControlName="refundMethod" class="select">
                <option value="Cash">Cash Refund</option>
                <option value="UPI">UPI Transfer</option>
                <option value="Store Credit">Store Credit / Loyalty</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="retReason" class="label label-required">Return Reason</label>
              <select id="retReason" formControlName="reason" class="select">
                <option value="Doctor Changed">Doctor Changed Prescription</option>
                <option value="Wrong Item">Wrong Item Billed</option>
                <option value="Damaged">Damaged Seal / Packaging</option>
                <option value="Expired">Expired Stock</option>
                <option value="Other">Other Reason</option>
              </select>
            </div>

            <div class="form-field">
              <label for="refAmt" class="label label-required">Refund Amount (₹)</label>
              <input id="refAmt" type="number" step="0.01" formControlName="refundAmount" class="input font-bold text-danger" />
            </div>
          </div>

          <div class="form-field">
            <label for="retNotes" class="label">Pharmacist Notes</label>
            <textarea id="retNotes" formControlName="notes" class="input" rows="2" placeholder="Inspection remarks on seal integrity..."></textarea>
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid"
            (click)="onConfirmReturn()"
          >
            Process Return & Refund
          </button>
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .block { display: block; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .text-danger { color: var(--color-danger-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-mono { font-family: monospace; }
    .text-sm { font-size: 0.875rem; }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-end { justify-content: flex-end; }
    .w-full { width: 100%; }
  `],
})
export class ReturnsPage {
  private readonly db = inject(MockDatabaseService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Returns & Refunds', route: '/returns' },
  ];

  protected readonly returns = signal<SaleReturn[]>(INITIAL_RETURNS);
  protected readonly sales = computed(() => this.db.sales());
  protected readonly modalOpen = signal(false);

  protected readonly form: FormGroup = this.fb.group({
    saleId: [null, [Validators.required]],
    refundMethod: ['Cash', [Validators.required]],
    reason: ['Doctor Changed', [Validators.required]],
    refundAmount: [0, [Validators.required, positiveNumberValidator()]],
    notes: [''],
  });

  protected readonly columns: ColumnDef<SaleReturn>[] = [
    { key: 'returnNumber', label: 'Return #', sortable: true, width: '18%' },
    { key: 'originalInvoiceNumber', label: 'Original Invoice', sortable: true, width: '18%' },
    { key: 'customerName', label: 'Customer', sortable: true, width: '22%' },
    { key: 'refundMethod', label: 'Refund Mode', sortable: true, width: '14%' },
    { key: 'createdAt', label: 'Return Date', sortable: true, width: '14%' },
    { key: 'totalRefundAmount', label: 'Refund Amount', sortable: true, align: 'right', width: '14%' },
  ];

  openModal(): void {
    this.form.reset({ refundMethod: 'Cash', reason: 'Doctor Changed', refundAmount: 0 });
    this.modalOpen.set(true);
  }

  onSelectSale(e: Event): void {
    const saleId = Number((e.target as HTMLSelectElement).value);
    const sale = this.sales().find(s => s.id === saleId);
    if (sale) {
      this.form.patchValue({ refundAmount: sale.grandTotal });
    }
  }

  onConfirmReturn(): void {
    if (this.form.invalid) return;

    const val = this.form.value;
    const sale = this.sales().find(s => s.id === Number(val.saleId));
    if (!sale) return;

    const retNum = `RET-2026-${(100 + this.returns().length + 1)}`;
    const newReturn: SaleReturn = {
      id: Date.now(),
      returnNumber: retNum,
      originalInvoiceNumber: sale.invoiceNumber,
      originalSaleId: sale.id,
      customerName: sale.customerName,
      items: sale.items.map(item => ({
        saleItemId: item.id,
        medicineId: item.medicineId,
        medicineName: item.medicineName,
        batchId: item.batchId,
        batchNumber: item.batchNumber,
        returnQuantity: item.quantity,
        unitPrice: item.unitPrice,
        taxAmount: item.taxAmount,
        refundAmount: item.totalAmount,
        reason: val.reason,
      })),
      totalRefundAmount: Number(val.refundAmount),
      refundMethod: val.refundMethod,
      processedBy: 'Pharmacist (Onkar)',
      createdAt: new Date().toISOString(),
      notes: val.notes,
    };

    this.returns.update(list => [newReturn, ...list]);
    this.modalOpen.set(false);
    this.toast.success('Return Processed', `Voucher ${retNum} generated for ₹${newReturn.totalRefundAmount}`);
  }
}
