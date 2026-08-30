import { ChangeDetectionStrategy, Component, Input, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucidePrinter,
  LucideReceipt,
} from '@lucide/angular';

import { PosFacade } from '../../services/pos.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-sales-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideArrowLeft,
    LucidePrinter,
    LucideReceipt,
    BreadcrumbsComponent,
    BadgeComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs()" />

      @if (sale()) {
        <!-- Header Banner -->
        <div class="detail-header-card card p-6">
          <div class="flex items-center gap-4">
            <div class="sale-hero-icon">
              <svg lucideReceipt [size]="28"></svg>
            </div>
            <div>
              <div class="flex items-center gap-3">
                <h1 class="detail-title">{{ sale()?.invoiceNumber }}</h1>
                <app-badge variant="success" size="md" [showDot]="true">Paid • {{ sale()?.paymentMethod }}</app-badge>
                @if (sale()?.isReturned) {
                  <app-badge variant="danger" size="md">Refunded / Returned</app-badge>
                }
              </div>
              <p class="text-secondary text-sm mt-1 mb-0">
                Customer: <strong class="text-primary">{{ sale()?.customerName }}</strong> •
                Date: <strong>{{ sale()?.createdAt | date:'medium' }}</strong> •
                Billed By: <strong>{{ sale()?.cashierName }}</strong>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <a routerLink="/pos/sales" class="btn btn-secondary">
              <svg lucideArrowLeft [size]="16"></svg>
              Back
            </a>
            <button type="button" class="btn btn-primary" (click)="printReceipt()">
              <svg lucidePrinter [size]="16"></svg>
              Print Tax Invoice
            </button>
          </div>
        </div>

        <!-- 2-Column Info Section -->
        <div class="grid grid-cols-2 gap-4 mt-4">
          <!-- Left: Customer & Regulatory -->
          <div class="card p-6">
            <h3 class="section-title">Customer & Prescription Record</h3>
            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Customer / Patient</span>
                <span class="info-value font-bold text-primary">{{ sale()?.customerName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Contact Phone</span>
                <span class="info-value">{{ sale()?.customerPhone || 'Walk-in' }}</span>
              </div>
              @if (sale()?.doctorName) {
                <div class="info-item">
                  <span class="info-label">Prescribing Doctor</span>
                  <span class="info-value font-semibold text-primary">{{ sale()?.doctorName }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Prescription #</span>
                  <span class="info-value font-mono">{{ sale()?.prescriptionNumber || 'N/A' }}</span>
                </div>
              }
            </div>
          </div>

          <!-- Right: Payment Breakdown -->
          <div class="card p-6">
            <h3 class="section-title">Payment & Settlement</h3>
            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Payment Mode</span>
                <span class="info-value font-bold" style="color: var(--color-brand-600)">{{ sale()?.paymentMethod }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Amount Received</span>
                <span class="info-value font-bold text-success">{{ sale()?.amountReceived | currencyInr }}</span>
              </div>
              @if (sale()?.changeGiven && (sale()?.changeGiven || 0) > 0) {
                <div class="info-item">
                  <span class="info-label">Change Returned</span>
                  <span class="info-value">{{ sale()?.changeGiven | currencyInr }}</span>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Billed Line Items Table -->
        <div class="card p-6 mt-4">
          <h3 class="section-title mb-4">Itemized Tax Invoice Breakdown</h3>

          <div class="table-container border-0 shadow-none">
            <table class="table" aria-label="Billed items">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Batch No.</th>
                  <th>Expiry</th>
                  <th class="text-right">Qty</th>
                  <th class="text-right">Rate</th>
                  <th class="text-right">GST %</th>
                  <th class="text-right">Tax</th>
                  <th class="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                @for (item of sale()?.items; track item.id) {
                  <tr>
                    <td class="font-semibold text-primary">{{ item.medicineName }}</td>
                    <td class="font-mono font-bold">{{ item.batchNumber }}</td>
                    <td class="text-muted text-xs">{{ item.expiryDate }}</td>
                    <td class="text-right font-bold">{{ item.quantity }}</td>
                    <td class="text-right">{{ item.unitPrice | currencyInr }}</td>
                    <td class="text-right">{{ item.gstRate }}%</td>
                    <td class="text-right text-muted">{{ item.taxAmount | currencyInr }}</td>
                    <td class="text-right font-bold text-primary">{{ item.totalAmount | currencyInr }}</td>
                  </tr>
                }
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="6" class="text-right font-semibold text-muted">Subtotal:</td>
                  <td colspan="2" class="text-right font-semibold">{{ sale()?.subtotal | currencyInr }}</td>
                </tr>
                @if (sale()?.discountAmount && (sale()?.discountAmount || 0) > 0) {
                  <tr>
                    <td colspan="6" class="text-right font-semibold text-success">Discount ({{ sale()?.discountPercent }}%):</td>
                    <td colspan="2" class="text-right font-semibold text-success">-{{ sale()?.discountAmount | currencyInr }}</td>
                  </tr>
                }
                <tr>
                  <td colspan="6" class="text-right font-semibold text-muted">Total GST Tax:</td>
                  <td colspan="2" class="text-right font-semibold text-secondary">{{ sale()?.taxTotal | currencyInr }}</td>
                </tr>
                <tr class="font-bold text-base">
                  <td colspan="6" class="text-right text-primary">Invoice Total (INR):</td>
                  <td colspan="2" class="text-right text-primary text-lg">{{ sale()?.grandTotal | currencyInr }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

      } @else {
        <div class="card p-12 text-center">
          <p class="text-lg font-semibold text-primary">Invoice not found</p>
          <p class="text-sm text-muted mt-2">The invoice ID {{ id }} was not found.</p>
          <a routerLink="/pos/sales" class="btn btn-primary mt-4">Return to Invoices</a>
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

    .sale-hero-icon {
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

    .p-6 { padding: 1.5rem; }
    .p-12 { padding: 3rem; }
    .mt-1 { margin-top: 0.25rem; }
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
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-base { font-size: 1rem; }
    .text-lg { font-size: 1.125rem; }
    .flex { display: flex; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .flex-wrap { flex-wrap: wrap; }
  `],
})
export class SalesDetailPage {
  @Input() id!: string;

  private readonly facade = inject(PosFacade);

  protected readonly sale = computed(() =>
    this.facade.sales().find(s => s.id === Number(this.id))
  );

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Sales', route: '/pos/sales' },
    { label: this.sale()?.invoiceNumber || 'Invoice Details' },
  ]);

  printReceipt(): void {
    window.print();
  }
}
