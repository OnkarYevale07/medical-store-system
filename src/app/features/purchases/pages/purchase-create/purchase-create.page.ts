import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideArrowLeft,
  LucideSave,
  LucidePlus,
  LucideTrash2,
} from '@lucide/angular';

import { PurchaseFacade } from '../../services/purchase.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { positiveNumberValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-purchase-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideSave,
    LucidePlus,
    LucideTrash2,
    BreadcrumbsComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Create Purchase Order</h1>
          <p class="page-subtitle">Procure inventory from authorized pharmaceutical distributors.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/purchases" class="btn btn-secondary">
            <svg lucideArrowLeft [size]="16"></svg>
            Cancel
          </a>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid || itemsArray.length === 0 || facade.loading()"
            (click)="onSubmit()"
          >
            <svg lucideSave [size]="16"></svg>
            Submit Purchase Order
          </button>
        </div>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="po-form-grid">

        <!-- Left Column: Header Info & Line Items Table -->
        <div class="form-column">

          <!-- Card: Order Details -->
          <div class="card p-6 mb-4">
            <h3 class="section-title">Order Information</h3>

            <div class="grid grid-cols-3 gap-4">
              <div class="form-field">
                <label for="suppSelect" class="label label-required">Select Supplier / Distributor</label>
                <select id="suppSelect" formControlName="supplierId" class="select">
                  <option [value]="null">Select a supplier...</option>
                  @for (s of suppliers(); track s.id) {
                    <option [value]="s.id">{{ s.name }} ({{ s.city }})</option>
                  }
                </select>
              </div>

              <div class="form-field">
                <label for="orderDate" class="label label-required">Order Date</label>
                <input id="orderDate" type="date" formControlName="orderDate" class="input" />
              </div>

              <div class="form-field">
                <label for="expectedDelivery" class="label">Expected Delivery Date</label>
                <input id="expectedDelivery" type="date" formControlName="expectedDeliveryDate" class="input" />
              </div>
            </div>
          </div>

          <!-- Card: Order Line Items -->
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="section-title mb-0">Ordered Medicines</h3>
                <p class="text-xs text-muted">Add medicines, pack quantities, and negotiated unit purchase costs.</p>
              </div>
              <button type="button" class="btn btn-sm btn-secondary" (click)="addItemRow()">
                <svg lucidePlus [size]="14"></svg>
                Add Medicine
              </button>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Purchase order line items">
                <thead>
                  <tr>
                    <th style="width: 35%">Medicine Formulation</th>
                    <th style="width: 15%" class="text-right">Qty (Packs)</th>
                    <th style="width: 18%" class="text-right">Unit Price (₹)</th>
                    <th style="width: 12%" class="text-right">GST %</th>
                    <th style="width: 15%" class="text-right">Line Total</th>
                    <th style="width: 5%"></th>
                  </tr>
                </thead>
                <tbody formArrayName="items">
                  @for (ctrl of itemsArray.controls; track $index; let i = $index) {
                    <tr [formGroupName]="i">
                      <td>
                        <select
                          formControlName="medicineId"
                          class="select text-sm"
                          (change)="onMedicineSelect(i, $event)"
                        >
                          <option [value]="null">Select Medicine...</option>
                          @for (m of medicines(); track m.id) {
                            <option [value]="m.id">{{ m.name }} ({{ m.packSize }})</option>
                          }
                        </select>
                      </td>

                      <td>
                        <input
                          type="number"
                          formControlName="quantity"
                          class="input text-sm text-right"
                          min="1"
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          step="0.01"
                          formControlName="purchaseRate"
                          class="input text-sm text-right"
                          min="0"
                        />
                      </td>

                      <td>
                        <select formControlName="gstRate" class="select text-sm text-right">
                          <option [value]="0">0%</option>
                          <option [value]="5">5%</option>
                          <option [value]="12">12%</option>
                          <option [value]="18">18%</option>
                        </select>
                      </td>

                      <td class="text-right font-bold text-sm text-primary">
                        {{ getLineTotal(ctrl) | currencyInr }}
                      </td>

                      <td class="text-center">
                        <button
                          type="button"
                          class="btn-icon-action btn-icon-action--danger"
                          (click)="removeItemRow(i)"
                          [disabled]="itemsArray.length === 1"
                          title="Remove Line Item"
                        >
                          <svg lucideTrash2 [size]="14"></svg>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="mt-4">
              <button type="button" class="btn btn-secondary btn-sm" (click)="addItemRow()">
                <svg lucidePlus [size]="14"></svg>
                Add Another Item
              </button>
            </div>
          </div>

        </div>

        <!-- Right Column: Summary & Notes -->
        <div class="form-column">

          <!-- Card: Order Financial Summary -->
          <div class="card p-6">
            <h3 class="section-title">Order Financials</h3>

            <div class="summary-list">
              <div class="summary-item">
                <span class="text-muted">Subtotal (Excl. Tax)</span>
                <span class="font-semibold">{{ calculatedSubtotal() | currencyInr }}</span>
              </div>

              <div class="summary-item">
                <span class="text-muted">Total GST Tax (CGST + SGST)</span>
                <span class="font-semibold text-secondary">{{ calculatedTax() | currencyInr }}</span>
              </div>

              <div class="summary-divider"></div>

              <div class="summary-item summary-item--total">
                <span class="font-bold text-primary text-base">Grand Total (INR)</span>
                <span class="font-bold text-xl text-primary">{{ calculatedGrandTotal() | currencyInr }}</span>
              </div>
            </div>

            <div class="form-field mt-6">
              <label for="poNotes" class="label">Instructions / Terms</label>
              <textarea
                id="poNotes"
                formControlName="notes"
                class="input"
                rows="3"
                placeholder="Delivery instructions, batch expiry requirement (min 18 months), payment milestones..."
              ></textarea>
            </div>
          </div>

        </div>

      </form>
    </div>
  `,
  styles: [`
    .po-form-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.5rem;
      align-items: start;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .form-column {
      display: flex;
      flex-direction: column;
    }

    .summary-list {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }

    .summary-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.875rem;
    }

    .summary-divider {
      height: 1px;
      background-color: var(--border-subtle);
      margin: 0.25rem 0;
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

    .p-6 { padding: 1.5rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .mt-4 { margin-top: 1rem; }
    .mt-6 { margin-top: 1.5rem; }
    .border-0 { border: none !important; }
    .shadow-none { box-shadow: none !important; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-base { font-size: 1rem; }
    .text-xl { font-size: 1.25rem; }
    .grid { display: grid; }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .flex { display: flex; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
  `],
})
export class PurchaseCreatePage {
  protected readonly facade = inject(PurchaseFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Purchases', route: '/purchases' },
    { label: 'New Purchase Order' },
  ];

  protected readonly suppliers = computed(() => this.facade.suppliers().filter(s => s.isActive));
  protected readonly medicines = computed(() => this.facade.medicines());

  protected readonly form: FormGroup = this.fb.group({
    supplierId: [null, [Validators.required]],
    orderDate: [new Date().toISOString().split('T')[0], [Validators.required]],
    expectedDeliveryDate: [''],
    notes: ['Deliver with minimum 18 months expiry validity.'],
    items: this.fb.array([]),
  });

  get itemsArray(): FormArray {
    return this.form.get('items') as FormArray;
  }

  constructor() {
    this.addItemRow();
  }

  addItemRow(): void {
    const row = this.fb.group({
      medicineId: [null, [Validators.required]],
      medicineName: [''],
      packSize: ['10 Tablets'],
      quantity: [50, [Validators.required, positiveNumberValidator()]],
      purchaseRate: [100.00, [Validators.required, positiveNumberValidator()]],
      mrp: [130.00],
      discountPercent: [0],
      gstRate: [12, [Validators.required]],
    });
    this.itemsArray.push(row);
  }

  removeItemRow(index: number): void {
    if (this.itemsArray.length > 1) {
      this.itemsArray.removeAt(index);
    }
  }

  onMedicineSelect(index: number, e: Event): void {
    const medId = Number((e.target as HTMLSelectElement).value);
    const med = this.medicines().find(m => m.id === medId);
    if (med) {
      this.itemsArray.at(index).patchValue({
        medicineName: med.name,
        packSize: med.packSize,
        purchaseRate: med.purchaseRate || 100,
        mrp: med.mrp || 130,
        gstRate: med.gstRate || 12,
      });
    }
  }

  getLineTotal(row: any): number {
    const q = Number(row.get('quantity')?.value || 0);
    const p = Number(row.get('purchaseRate')?.value || 0);
    const g = Number(row.get('gstRate')?.value || 0);
    const sub = q * p;
    return sub + (sub * g / 100);
  }

  readonly calculatedSubtotal = computed(() => {
    let sum = 0;
    for (const ctrl of this.itemsArray.controls) {
      const q = Number(ctrl.get('quantity')?.value || 0);
      const p = Number(ctrl.get('purchaseRate')?.value || 0);
      sum += q * p;
    }
    return sum;
  });

  readonly calculatedTax = computed(() => {
    let tax = 0;
    for (const ctrl of this.itemsArray.controls) {
      const q = Number(ctrl.get('quantity')?.value || 0);
      const p = Number(ctrl.get('purchaseRate')?.value || 0);
      const g = Number(ctrl.get('gstRate')?.value || 0);
      tax += (q * p * g / 100);
    }
    return tax;
  });

  readonly calculatedGrandTotal = computed(() => {
    return this.calculatedSubtotal() + this.calculatedTax();
  });

  onSubmit(): void {
    if (this.form.invalid || this.itemsArray.length === 0) return;

    const val = this.form.value;
    const supp = this.suppliers().find(s => s.id === Number(val.supplierId));
    if (!supp) return;

    const poNumber = `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const items = val.items.map((item: any, idx: number) => {
      const med = this.medicines().find(m => m.id === Number(item.medicineId));
      const subtotal = Number(item.quantity) * Number(item.purchaseRate);
      const tax = subtotal * Number(item.gstRate) / 100;
      return {
        id: idx + 1,
        medicineId: Number(item.medicineId),
        medicineName: med?.name || item.medicineName,
        packSize: med?.packSize || '10 Tablets',
        quantity: Number(item.quantity),
        receivedQuantity: 0,
        purchaseRate: Number(item.purchaseRate),
        mrp: Number(item.mrp || (item.purchaseRate * 1.3)),
        discountPercent: Number(item.discountPercent || 0),
        gstRate: Number(item.gstRate),
        taxAmount: tax,
        totalAmount: subtotal + tax,
      };
    });

    const subtotal = items.reduce((sum: number, i: any) => sum + (i.quantity * i.purchaseRate), 0);
    const taxAmount = items.reduce((sum: number, i: any) => sum + i.taxAmount, 0);

    this.facade.savePurchase({
      poNumber,
      supplierId: supp.id,
      supplierName: supp.name,
      supplierGstin: supp.gstin,
      orderDate: val.orderDate,
      expectedDeliveryDate: val.expectedDeliveryDate,
      status: 'Pending Approval',
      items,
      subtotal,
      discountAmount: 0,
      taxAmount,
      shippingCharges: 0,
      grandTotal: subtotal + taxAmount,
      paymentStatus: 'Unpaid',
      paidAmount: 0,
      notes: val.notes,
    });
  }
}
