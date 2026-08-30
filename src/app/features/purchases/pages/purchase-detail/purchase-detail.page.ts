import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideCheckCircle,
  LucidePackageCheck,
} from '@lucide/angular';

import { PurchaseFacade } from '../../services/purchase.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { positiveNumberValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-purchase-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideCheckCircle,
    LucidePackageCheck,
    BreadcrumbsComponent,
    BadgeComponent,
    ModalComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs()" />

      @if (po()) {
        <!-- Header Banner -->
        <div class="detail-header-card card p-6">
          <div class="flex items-center gap-4">
            <div class="po-hero-icon">
              <svg lucidePackageCheck [size]="28"></svg>
            </div>
            <div>
              <div class="flex items-center gap-3">
                <h1 class="detail-title">{{ po()?.poNumber }}</h1>
                @switch (po()?.status) {
                  @case ('Received') {
                    <app-badge variant="success" size="md" [showDot]="true">Stock Received & Inwarded</app-badge>
                  }
                  @case ('Approved') {
                    <app-badge variant="info" size="md" [showDot]="true">PO Approved</app-badge>
                  }
                  @case ('Pending Approval') {
                    <app-badge variant="warning" size="md">Pending Approval</app-badge>
                  }
                  @case ('Draft') {
                    <app-badge variant="neutral" size="md">Draft</app-badge>
                  }
                  @default {
                    <app-badge variant="danger" size="md">Cancelled</app-badge>
                  }
                }
              </div>
              <p class="text-secondary text-sm mt-1 mb-0">
                Supplier: <strong class="text-primary">{{ po()?.supplierName }}</strong> •
                Order Date: <strong>{{ po()?.orderDate }}</strong>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <a routerLink="/purchases" class="btn btn-secondary">
              <svg lucideArrowLeft [size]="16"></svg>
              Back
            </a>

            @if (po()?.status === 'Pending Approval' || po()?.status === 'Draft') {
              <button type="button" class="btn btn-secondary" (click)="onApprovePo()">
                <svg lucideCheckCircle [size]="16"></svg>
                Approve PO
              </button>
            }

            @if (po()?.status === 'Approved' || po()?.status === 'Pending Approval') {
              <button type="button" class="btn btn-primary" (click)="openReceiveModal()">
                <svg lucidePackageCheck [size]="16"></svg>
                Receive Stock & Inward Batches
              </button>
            }
          </div>
        </div>

        <!-- 2-Column Info & Line Items -->
        <div class="card p-6 mt-4">
          <h3 class="section-title mb-4">Ordered Medicines & Formulations</h3>

          <div class="table-container border-0 shadow-none">
            <table class="table" aria-label="PO items">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th class="text-right">Ordered Qty</th>
                  <th class="text-right">Received Qty</th>
                  <th class="text-right">Unit Price</th>
                  <th class="text-right">GST %</th>
                  <th class="text-right">Tax Amount</th>
                  <th class="text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                @for (item of po()?.items; track item.id) {
                  <tr>
                    <td class="font-semibold text-primary">{{ item.medicineName }}</td>
                    <td class="text-right font-medium">{{ item.quantity }} Packs</td>
                    <td class="text-right">
                      @if (item.receivedQuantity > 0) {
                        <span class="font-bold text-success">{{ item.receivedQuantity }} Packs</span>
                      } @else {
                        <span class="text-muted">Pending</span>
                      }
                    </td>
                    <td class="text-right text-secondary">{{ item.purchaseRate | currencyInr }}</td>
                    <td class="text-right">{{ item.gstRate }}%</td>
                    <td class="text-right text-muted">{{ item.taxAmount | currencyInr }}</td>
                    <td class="text-right font-bold text-primary">{{ item.totalAmount | currencyInr }}</td>
                  </tr>
                }
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="5" class="text-right font-semibold text-muted">Subtotal (Excl. GST):</td>
                  <td colspan="2" class="text-right font-semibold">{{ po()?.subtotal | currencyInr }}</td>
                </tr>
                <tr>
                  <td colspan="5" class="text-right font-semibold text-muted">Total GST Tax (CGST + SGST):</td>
                  <td colspan="2" class="text-right font-semibold text-secondary">{{ po()?.taxAmount | currencyInr }}</td>
                </tr>
                <tr class="font-bold text-base">
                  <td colspan="5" class="text-right text-primary">PO Grand Total:</td>
                  <td colspan="2" class="text-right text-primary text-lg">{{ po()?.grandTotal | currencyInr }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <!-- Receive Stock Inward Modal -->
        <app-modal
          [isOpen]="receiveModalOpen()"
          title="Receive Stock & Generate Batches"
          [subtitle]="'Inward inventory batches for ' + (po()?.poNumber || '')"
          size="xl"
          (close)="receiveModalOpen.set(false)"
        >
          <form [formGroup]="receiveForm" class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="invNum" class="label label-required">Vendor Invoice Number</label>
                <input
                  id="invNum"
                  type="text"
                  formControlName="invoiceNumber"
                  class="input"
                  placeholder="e.g. INV-2026-9021"
                />
              </div>

              <div class="form-field">
                <label for="recDate" class="label label-required">Stock Inward Date</label>
                <input id="recDate" type="date" formControlName="receivedDate" class="input" />
              </div>
            </div>

            <h4 class="font-semibold text-sm text-primary mt-2">Generate Batch Details for Ordered Items:</h4>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Receive batches">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th style="width: 18%">Batch No.</th>
                    <th style="width: 18%">Expiry Date</th>
                    <th style="width: 15%" class="text-right">Qty (Packs)</th>
                    <th style="width: 15%" class="text-right">MRP (₹)</th>
                    <th style="width: 16%">Rack</th>
                  </tr>
                </thead>
                <tbody formArrayName="batches">
                  @for (bCtrl of batchesArray.controls; track $index; let i = $index) {
                    <tr [formGroupName]="i">
                      <td class="font-semibold text-sm">
                        {{ po()?.items?.[i]?.medicineName }}
                      </td>
                      <td>
                        <input type="text" formControlName="batchNumber" class="input text-sm font-mono" />
                      </td>
                      <td>
                        <input type="date" formControlName="expiryDate" class="input text-sm" />
                      </td>
                      <td>
                        <input type="number" formControlName="quantity" class="input text-sm text-right font-bold" min="1" />
                      </td>
                      <td>
                        <input type="number" step="0.01" formControlName="mrp" class="input text-sm text-right" min="0" />
                      </td>
                      <td>
                        <input type="text" formControlName="rackLocation" class="input text-sm" placeholder="Rack A" />
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </form>

          <div modal-footer class="flex items-center justify-end gap-2 w-full">
            <button type="button" class="btn btn-secondary" (click)="receiveModalOpen.set(false)">Cancel</button>
            <button
              type="button"
              class="btn btn-primary"
              [disabled]="receiveForm.invalid || facade.loading()"
              (click)="onConfirmReceive()"
            >
              Inward Stock & Update Inventory
            </button>
          </div>
        </app-modal>

      } @else {
        <div class="card p-12 text-center">
          <p class="text-lg font-semibold text-primary">Purchase Order not found</p>
          <p class="text-sm text-muted mt-2">The PO ID {{ id }} was not found.</p>
          <a routerLink="/purchases" class="btn btn-primary mt-4">Return to Orders</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-header-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .po-hero-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400));
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .detail-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-primary);
      margin: 0;
      line-height: 1.2;
    }

    .p-6 { padding: 1.5rem; }
    .p-12 { padding: 3rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-4 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .border-0 { border: none !important; }
    .shadow-none { box-shadow: none !important; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .text-success { color: var(--color-success-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-base { font-size: 1rem; }
    .text-lg { font-size: 1.125rem; }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .w-full { width: 100%; }
  `],
})
export class PurchaseDetailPage {
  @Input() id!: string;

  protected readonly facade = inject(PurchaseFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly receiveModalOpen = signal(false);

  protected readonly po = computed(() => this.facade.getPurchaseById(Number(this.id)));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Purchases', route: '/purchases' },
    { label: this.po()?.poNumber || 'Details' },
  ]);

  protected readonly receiveForm: FormGroup = this.fb.group({
    invoiceNumber: [`INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`, [Validators.required]],
    receivedDate: [new Date().toISOString().split('T')[0], [Validators.required]],
    batches: this.fb.array([]),
  });

  get batchesArray(): FormArray {
    return this.receiveForm.get('batches') as FormArray;
  }

  onApprovePo(): void {
    this.facade.updateStatus(Number(this.id), 'Approved');
  }

  openReceiveModal(): void {
    const currentPo = this.po();
    if (!currentPo) return;

    this.batchesArray.clear();
    const expiryTwoYears = new Date();
    expiryTwoYears.setFullYear(expiryTwoYears.getFullYear() + 2);
    const expStr = expiryTwoYears.toISOString().split('T')[0];

    for (const item of currentPo.items) {
      const randomBatch = `BT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const row = this.fb.group({
        medicineId: [item.medicineId, [Validators.required]],
        batchNumber: [randomBatch, [Validators.required]],
        manufactureDate: [new Date().toISOString().split('T')[0], [Validators.required]],
        expiryDate: [expStr, [Validators.required]],
        quantity: [item.quantity, [Validators.required, positiveNumberValidator()]],
        purchasePrice: [item.purchaseRate, [Validators.required]],
        mrp: [item.mrp || Math.round(item.purchaseRate * 1.3), [Validators.required]],
        salePrice: [Math.round(item.purchaseRate * 1.25), [Validators.required]],
        rackLocation: ['Rack A - Shelf 1'],
      });
      this.batchesArray.push(row);
    }

    this.receiveModalOpen.set(true);
  }

  onConfirmReceive(): void {
    if (this.receiveForm.invalid || !this.po()) return;

    const val = this.receiveForm.value;
    this.facade.receiveStock(
      Number(this.id),
      val.batches,
      () => this.receiveModalOpen.set(false)
    );
  }
}
