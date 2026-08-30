import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideEye,
  LucideCreditCard,
  LucideFileText,
  LucidePlus,
} from '@lucide/angular';

import { SupplierFacade } from '../../services/supplier.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { positiveNumberValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-supplier-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucidePlus,
    BreadcrumbsComponent,
    StatCardComponent,
    BadgeComponent,
    ModalComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs()" />

      @if (supplier()) {
        <!-- Header Banner -->
        <div class="detail-header-card card p-6">
          <div class="flex items-center gap-4">
            <div class="supplier-hero-icon">
              <span class="font-bold text-xl">{{ (supplier()?.name || 'S').charAt(0) }}</span>
            </div>
            <div>
              <div class="flex items-center gap-3">
                <h1 class="detail-title">{{ supplier()?.name }}</h1>
                @if (supplier()?.isActive) {
                  <app-badge variant="success" size="md" [showDot]="true">Active Vendor</app-badge>
                } @else {
                  <app-badge variant="neutral" size="md">Inactive</app-badge>
                }
              </div>
              <p class="text-secondary text-sm mt-1 mb-2">Code: <strong>{{ supplier()?.code }}</strong> • Terms: <strong>Net {{ supplier()?.paymentTermsDays }} Days</strong></p>
              <div class="flex items-center gap-4 flex-wrap text-xs text-muted">
                <span>GSTIN: <strong>{{ supplier()?.gstin || 'N/A' }}</strong></span>
                <span>DL No: <strong>{{ supplier()?.dlNumber || 'N/A' }}</strong></span>
                <span>PAN: <strong>{{ supplier()?.panNumber || 'N/A' }}</strong></span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <a routerLink="/suppliers" class="btn btn-secondary">
              <svg lucideArrowLeft [size]="16"></svg>
              Back
            </a>
            <button type="button" class="btn btn-primary" (click)="paymentModalOpen.set(true)">
              <svg lucidePlus [size]="16"></svg>
              Record Payment
            </button>
          </div>
        </div>

        <!-- Financial KPI Stats -->
        <div class="supplier-stats-grid mt-4">
          <app-stat-card
            title="Outstanding Payable"
            [value]="(supplier()?.outstandingBalance || 0) | currencyInr"
            [subtitle]="(supplier()?.outstandingBalance || 0) > 0 ? 'Pending payment balance' : 'All dues cleared'"
            [icon]="LucideCreditCardIcon"
            iconBg="rgba(239, 68, 68, 0.12)"
            iconColor="var(--color-danger-600)"
          />
          <app-stat-card
            title="Payment Terms"
            [value]="(supplier()?.paymentTermsDays || 0) + ' Days'"
            subtitle="Standard credit window"
            [icon]="LucideCreditCardIcon"
            iconBg="rgba(51, 153, 240, 0.12)"
            iconColor="var(--color-brand-600)"
          />
          <app-stat-card
            title="Total Orders"
            [value]="purchases().length"
            subtitle="Purchase orders placed"
            [icon]="LucideFileTextIcon"
            iconBg="rgba(34, 197, 94, 0.12)"
            iconColor="var(--color-success-600)"
          />
        </div>

        <!-- 2-Column Info & History Grid -->
        <div class="supplier-grid mt-4">

          <!-- Left Column: Contact & Commercial Info -->
          <div class="card p-6">
            <h3 class="section-title">Distributor Profile & Registration</h3>

            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Contact Person</span>
                <span class="info-value font-semibold text-primary">{{ supplier()?.contactPerson }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Phone Number</span>
                <span class="info-value">{{ supplier()?.phone }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email Address</span>
                <span class="info-value text-secondary">{{ supplier()?.email }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Billing Address</span>
                <span class="info-value text-secondary">
                  {{ supplier()?.address }}, {{ supplier()?.city }}, {{ supplier()?.state }} - {{ supplier()?.pincode }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Payment Terms</span>
                <span class="info-value font-bold" style="color: var(--color-brand-600)">Net {{ supplier()?.paymentTermsDays }} Days</span>
              </div>
            </div>
          </div>

          <!-- Right Column: Recent Payments -->
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="section-title mb-0">Payment History</h3>
              <button type="button" class="btn btn-sm btn-secondary" (click)="paymentModalOpen.set(true)">
                Pay Dues
              </button>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Supplier Payments">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Reference</th>
                    <th>Mode</th>
                    <th class="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  @if (payments().length === 0) {
                    <tr>
                      <td colspan="4" class="text-center py-4 text-muted">No payments on record.</td>
                    </tr>
                  } @else {
                    @for (pay of payments(); track pay.id) {
                      <tr>
                        <td class="text-secondary">{{ pay.paymentDate }}</td>
                        <td class="font-mono font-medium">{{ pay.referenceNumber || pay.paymentNumber }}</td>
                        <td>
                          <app-badge variant="info" size="sm">{{ pay.paymentMode }}</app-badge>
                        </td>
                        <td class="text-right font-bold text-success">{{ pay.amount | currencyInr }}</td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Purchase Orders History Table -->
        <div class="card mt-4">
          <div class="p-6 border-b flex items-center justify-between">
            <div>
              <h3 class="section-title mb-0">Purchase Orders from this Supplier</h3>
              <p class="text-sm text-muted">History of inventory procurement and stock receipts.</p>
            </div>
            <a routerLink="/purchases/new" class="btn btn-sm btn-primary">
              Create New PO
            </a>
          </div>

          <div class="table-container border-0 shadow-none">
            <table class="table" aria-label="Purchase Orders">
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Order Date</th>
                  <th>Expected Delivery</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th class="text-right">Grand Total</th>
                  <th class="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @if (purchases().length === 0) {
                  <tr>
                    <td colspan="7" class="text-center py-6 text-muted">
                      No purchase orders recorded for this supplier.
                    </td>
                  </tr>
                } @else {
                  @for (po of purchases(); track po.id) {
                    <tr>
                      <td class="font-mono font-bold text-primary">{{ po.poNumber }}</td>
                      <td class="text-secondary">{{ po.orderDate }}</td>
                      <td class="text-muted">{{ po.expectedDeliveryDate || '—' }}</td>
                      <td class="font-semibold">{{ po.items.length }} Medicines</td>
                      <td>
                        @switch (po.status) {
                          @case ('Received') {
                            <app-badge variant="success" size="sm" [showDot]="true">Stock Received</app-badge>
                          }
                          @case ('Approved') {
                            <app-badge variant="info" size="sm">Approved</app-badge>
                          }
                          @case ('Pending Approval') {
                            <app-badge variant="warning" size="sm">Pending Approval</app-badge>
                          }
                          @case ('Draft') {
                            <app-badge variant="neutral" size="sm">Draft</app-badge>
                          }
                          @default {
                            <app-badge variant="danger" size="sm">Cancelled</app-badge>
                          }
                        }
                      </td>
                      <td class="text-right font-bold">{{ po.grandTotal | currencyInr }}</td>
                      <td class="text-right">
                        <a [routerLink]="['/purchases', po.id]" class="btn btn-sm btn-secondary">
                          View PO
                        </a>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Payment Modal -->
        <app-modal
          [isOpen]="paymentModalOpen()"
          title="Record Supplier Payment"
          [subtitle]="'Pay outstanding dues to ' + (supplier()?.name || '')"
          (close)="paymentModalOpen.set(false)"
        >
          <form [formGroup]="paymentForm" class="flex flex-col gap-4">
            <div class="p-3 bg-subtle rounded border-default flex justify-between items-center">
              <div>
                <p class="text-xs text-muted mb-0">Current Outstanding Balance</p>
                <p class="font-bold text-lg text-danger mb-0">{{ (supplier()?.outstandingBalance || 0) | currencyInr }}</p>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-secondary"
                (click)="paymentForm.patchValue({ amount: supplier()?.outstandingBalance || 0 })"
              >
                Pay Full
              </button>
            </div>

            <div class="form-field">
              <label for="payAmount" class="label label-required">Payment Amount (₹)</label>
              <input
                id="payAmount"
                type="number"
                step="0.01"
                formControlName="amount"
                class="input font-bold"
                placeholder="0.00"
              />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="payMode" class="label label-required">Payment Mode</label>
                <select id="payMode" formControlName="paymentMode" class="select">
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="UPI">UPI Payment</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              <div class="form-field">
                <label for="payRef" class="label label-required">Transaction / UTR #</label>
                <input
                  id="payRef"
                  type="text"
                  formControlName="referenceNumber"
                  class="input"
                  placeholder="e.g. UTR-2026-9921"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="payNotes" class="label">Notes / Remarks</label>
              <textarea
                id="payNotes"
                formControlName="notes"
                class="input"
                rows="2"
                placeholder="Optional payment remarks..."
              ></textarea>
            </div>
          </form>

          <div modal-footer class="flex items-center justify-end gap-2 w-full">
            <button type="button" class="btn btn-secondary" (click)="paymentModalOpen.set(false)">Cancel</button>
            <button
              type="button"
              class="btn btn-primary"
              [disabled]="paymentForm.invalid"
              (click)="onConfirmPayment()"
            >
              Record Payment
            </button>
          </div>
        </app-modal>

      } @else {
        <div class="card p-12 text-center">
          <p class="text-lg font-semibold text-primary">Supplier not found</p>
          <p class="text-sm text-muted mt-2">The supplier ID {{ id }} was not found.</p>
          <a routerLink="/suppliers" class="btn btn-primary mt-4">Return to Suppliers</a>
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

    .supplier-hero-icon {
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

    .supplier-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1rem;
    }

    .supplier-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .info-list {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }

    .info-item {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
      font-size: 0.875rem;

      &:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }
    }

    .info-label {
      color: var(--text-muted);
      width: 40%;
    }

    .info-value {
      color: var(--text-primary);
      width: 60%;
      text-align: right;
    }

    .p-3 { padding: 0.75rem; }
    .p-6 { padding: 1.5rem; }
    .p-12 { padding: 3rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-4 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .border-0 { border: none !important; }
    .border-default { border: 1px solid var(--border-default); }
    .shadow-none { box-shadow: none !important; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .text-success { color: var(--color-success-600); }
    .text-danger { color: var(--color-danger-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-lg { font-size: 1.125rem; }
    .rounded { border-radius: var(--radius-sm); }
    .bg-subtle { background-color: var(--bg-subtle); }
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
    .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
    .py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
  `],
})
export class SupplierDetailPage {
  @Input() id!: string;

  protected readonly facade = inject(SupplierFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly LucideCreditCardIcon = LucideCreditCard;
  protected readonly LucideFileTextIcon = LucideFileText;

  protected readonly paymentModalOpen = signal(false);

  protected readonly supplier = computed(() => this.facade.getSupplierById(Number(this.id)));
  protected readonly purchases = computed(() => this.facade.getPurchasesForSupplier(Number(this.id)));
  protected readonly payments = computed(() => this.facade.getPaymentsForSupplier(Number(this.id)));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Suppliers', route: '/suppliers' },
    { label: this.supplier()?.name || 'Details' },
  ]);

  protected readonly paymentForm: FormGroup = this.fb.group({
    amount: [0, [Validators.required, positiveNumberValidator()]],
    paymentMode: ['Bank Transfer', [Validators.required]],
    referenceNumber: [`UTR-${Date.now().toString().slice(-6)}`, [Validators.required]],
    notes: [''],
  });

  onConfirmPayment(): void {
    if (this.paymentForm.invalid || !this.supplier()) return;

    const val = this.paymentForm.value;
    this.facade.recordPayment(
      Number(this.id),
      Number(val.amount),
      val.paymentMode,
      val.referenceNumber,
      val.notes,
      () => {
        this.paymentModalOpen.set(false);
        this.paymentForm.reset({ paymentMode: 'Bank Transfer', referenceNumber: `UTR-${Date.now().toString().slice(-6)}` });
      }
    );
  }
}
