import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideFileText,
  LucidePrinter,
  LucidePlus,
  LucideCreditCard,
  LucideTrendingUp,
} from '@lucide/angular';

import { PosFacade } from '../../services/pos.facade';
import { Sale } from '../../../../core/models/sale.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-sales-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucidePlus,
    LucidePrinter,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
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
          <h1 class="page-title">Sales Invoices & Counter Billing Ledger</h1>
          <p class="page-subtitle">Track all retail counter invoices, GST collections, customer bills, and reprints.</p>
        </div>
        <a routerLink="/pos" class="btn btn-primary">
          <svg lucidePlus [size]="16"></svg>
          Open POS Billing Counter
        </a>
      </div>

      <!-- Sales Stats -->
      <div class="sales-stats-grid">
        <app-stat-card
          title="Total Counter Revenue"
          [value]="totalSalesAmount() | currencyInr"
          [subtitle]="sales().length + ' completed sales'"
          [icon]="LucideTrendingUpIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
        />
        <app-stat-card
          title="GST Tax Collected"
          [value]="totalGstCollected() | currencyInr"
          subtitle="CGST + SGST liabilities"
          [icon]="LucideCreditCardIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
        />
        <app-stat-card
          title="Schedule H/H1 Invoices"
          [value]="scheduleDrugSalesCount()"
          subtitle="Prescriptions recorded"
          [icon]="LucideFileTextIcon"
          iconBg="rgba(139, 92, 246, 0.12)"
          iconColor="#7c3aed"
        />
      </div>

      <!-- Search & Filters -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="max-w-md w-full">
            <app-search-input
              placeholder="Search by invoice number, customer name, doctor..."
              (searchChange)="searchTerm.set($event)"
            />
          </div>

          <div class="flex items-center gap-2">
            <select class="select w-auto" (change)="onPaymentFilter($event)" aria-label="Filter payment method">
              <option value="">All Payment Modes</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI / QR</option>
              <option value="Card">Card</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Sales Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredSales()"
        emptyTitle="No invoices recorded"
        emptyDescription="Completed POS counter bills will appear in this ledger."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('invoiceNumber') {
              <div class="flex items-center gap-2">
                <a [routerLink]="['/pos/sales', item.id]" class="font-mono font-bold text-primary hover:underline" (click)="$event.stopPropagation()">
                  {{ item.invoiceNumber }}
                </a>
                @if (item.isReturned) {
                  <app-badge variant="danger" size="sm">Returned</app-badge>
                }
              </div>
            }

            @case ('createdAt') {
              <span class="text-sm text-secondary">{{ item.createdAt | date:'short' }}</span>
            }

            @case ('customerName') {
              <div>
                <span class="font-semibold text-primary block">{{ item.customerName }}</span>
                @if (item.doctorName) {
                  <span class="text-xs text-muted">Dr: {{ item.doctorName }}</span>
                }
              </div>
            }

            @case ('paymentMethod') {
              <app-badge variant="info" size="sm">{{ item.paymentMethod }}</app-badge>
            }

            @case ('items') {
              <span class="font-medium text-sm">{{ item.items.length }} Items</span>
            }

            @case ('taxTotal') {
              <span class="text-sm text-muted">{{ item.taxTotal | currencyInr }}</span>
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
            <button
              type="button"
              class="btn-icon-action"
              (click)="onReprint(item)"
              title="Reprint Tax Invoice"
            >
              <svg lucidePrinter [size]="15"></svg>
            </button>
          </div>
        </ng-template>
      </app-data-table>

      <!-- Thermal Receipt Modal -->
      <app-modal
        [isOpen]="reprintModalOpen()"
        title="Reprint Invoice"
        subtitle="GST Compliant 80mm Pharmaceutical Bill"
        size="md"
        (close)="reprintModalOpen.set(false)"
      >
        @if (selectedSale(); as sale) {
          <div id="reprintReceipt" class="thermal-receipt">
            <div class="receipt-header text-center">
              <h2 class="store-name">{{ storeSettings().storeName }}</h2>
              <p class="store-address">{{ storeSettings().addressLine1 }}, {{ storeSettings().city }} - {{ storeSettings().pincode }}</p>
              <p class="store-contact">Phone: {{ storeSettings().contactPhone }}</p>
              <p class="store-license">
                GSTIN: <strong>{{ storeSettings().gstin }}</strong> | DL: <strong>{{ storeSettings().drugLicenseNumber }}</strong>
              </p>
            </div>

            <div class="receipt-divider"></div>

            <div class="receipt-meta">
              <div class="flex justify-between">
                <span>Invoice: <strong>{{ sale.invoiceNumber }}</strong></span>
                <span>Date: {{ sale.createdAt | date:'short' }}</span>
              </div>
              <div class="flex justify-between">
                <span>Customer: <strong>{{ sale.customerName }}</strong></span>
                <span>Cashier: {{ sale.cashierName }}</span>
              </div>
              @if (sale.doctorName) {
                <div class="flex justify-between text-xs mt-1">
                  <span>Dr: <strong>{{ sale.doctorName }}</strong></span>
                  <span>Rx: <strong>{{ sale.prescriptionNumber || 'N/A' }}</strong></span>
                </div>
              }
            </div>

            <div class="receipt-divider"></div>

            <table class="receipt-table" aria-label="Reprint items">
              <thead>
                <tr>
                  <th style="width: 45%">Item / Batch</th>
                  <th style="width: 15%" class="text-right">Qty</th>
                  <th style="width: 20%" class="text-right">Rate</th>
                  <th style="width: 20%" class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                @for (item of sale.items; track item.id) {
                  <tr>
                    <td>
                      <span class="block font-semibold">{{ item.medicineName }}</span>
                      <span class="text-xs text-muted">B: {{ item.batchNumber }} | Exp: {{ item.expiryDate }}</span>
                    </td>
                    <td class="text-right">{{ item.quantity }}</td>
                    <td class="text-right">{{ item.unitPrice | currencyInr }}</td>
                    <td class="text-right font-semibold">{{ item.totalAmount | currencyInr }}</td>
                  </tr>
                }
              </tbody>
            </table>

            <div class="receipt-divider"></div>

            <div class="receipt-totals">
              <div class="flex justify-between">
                <span>Subtotal:</span>
                <span>{{ sale.subtotal | currencyInr }}</span>
              </div>
              @if (sale.discountAmount > 0) {
                <div class="flex justify-between text-success">
                  <span>Discount ({{ sale.discountPercent }}%):</span>
                  <span>-{{ sale.discountAmount | currencyInr }}</span>
                </div>
              }
              <div class="flex justify-between text-secondary">
                <span>GST Tax:</span>
                <span>{{ sale.taxTotal | currencyInr }}</span>
              </div>
              <div class="receipt-divider"></div>
              <div class="flex justify-between font-bold text-lg">
                <span>TOTAL:</span>
                <span>{{ sale.grandTotal | currencyInr }}</span>
              </div>
              <div class="flex justify-between text-xs text-muted mt-1">
                <span>Payment Mode: {{ sale.paymentMethod }}</span>
                <span>Paid: {{ sale.amountReceived | currencyInr }}</span>
              </div>
            </div>

            <div class="receipt-divider"></div>

            <div class="receipt-footer text-center">
              <p class="text-xs font-semibold">DUPLICATE / REPRINT COPY</p>
            </div>
          </div>
        }

        <div modal-footer class="flex items-center justify-between w-full">
          <button type="button" class="btn btn-secondary" (click)="reprintModalOpen.set(false)">Close</button>
          <button type="button" class="btn btn-primary" (click)="printDocument()">
            <svg lucidePrinter [size]="16"></svg>
            Print
          </button>
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .sales-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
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

    .p-4 { padding: 1rem; }
    .mb-1 { margin-bottom: 0.25rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mt-1 { margin-top: 0.25rem; }
    .max-w-md { max-width: 28rem; }
    .w-full { width: 100%; }
    .w-auto { width: auto; }
    .block { display: block; }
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
    .text-lg { font-size: 1.125rem; }
    .flex { display: flex; }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .hover\\:underline:hover { text-decoration: underline; }

    /* Thermal Receipt Styling */
    .thermal-receipt {
      font-family: 'Courier New', Courier, monospace;
      font-size: 0.8125rem;
      color: #000;
      padding: 1rem;
      background-color: #fff;
    }
    .receipt-header { margin-bottom: 0.5rem; }
    .store-name { font-size: 1.125rem; font-weight: 900; margin: 0; }
    .store-address, .store-contact, .store-license { font-size: 0.6875rem; margin: 0.125rem 0; }
    .receipt-divider { border-top: 1px dashed #000; margin: 0.5rem 0; }
    .receipt-meta { font-size: 0.75rem; }
    .receipt-table { width: 100%; border-collapse: collapse; font-size: 0.75rem; }
    .receipt-table th { border-bottom: 1px solid #000; padding: 0.25rem 0; text-align: left; }
    .receipt-table td { padding: 0.25rem 0; }
    .receipt-totals { font-size: 0.75rem; }
  `],
})
export class SalesListPage {
  protected readonly facade = inject(PosFacade);

  protected readonly LucideTrendingUpIcon = LucideTrendingUp;
  protected readonly LucideCreditCardIcon = LucideCreditCard;
  protected readonly LucideFileTextIcon = LucideFileText;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Point of Sale', route: '/pos' },
    { label: 'Sales Invoices' },
  ];

  protected readonly searchTerm = signal('');
  protected readonly paymentFilter = signal<string>('');
  protected readonly reprintModalOpen = signal(false);
  protected readonly selectedSale = signal<Sale | null>(null);

  protected readonly sales = computed(() => this.facade.sales());
  protected readonly storeSettings = computed(() => this.facade.storeSettings());

  protected readonly totalSalesAmount = computed(() =>
    this.sales().reduce((sum, s) => sum + s.grandTotal, 0)
  );

  protected readonly totalGstCollected = computed(() =>
    this.sales().reduce((sum, s) => sum + s.taxTotal, 0)
  );

  protected readonly scheduleDrugSalesCount = computed(() =>
    this.sales().filter(s => !!s.doctorName || !!s.prescriptionNumber).length
  );

  protected readonly filteredSales = computed(() => {
    const list = this.sales();
    const term = this.searchTerm().toLowerCase().trim();
    const pay = this.paymentFilter();

    return list.filter(s => {
      if (pay && s.paymentMethod !== pay) return false;
      if (term) {
        return (
          s.invoiceNumber.toLowerCase().includes(term) ||
          s.customerName.toLowerCase().includes(term) ||
          (s.doctorName || '').toLowerCase().includes(term) ||
          (s.prescriptionNumber || '').toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  protected readonly columns: ColumnDef<Sale>[] = [
    { key: 'invoiceNumber', label: 'Invoice #', sortable: true, width: '16%' },
    { key: 'createdAt', label: 'Date & Time', sortable: true, width: '16%' },
    { key: 'customerName', label: 'Customer / Patient', sortable: true, width: '22%' },
    { key: 'paymentMethod', label: 'Payment Mode', sortable: true, width: '12%' },
    { key: 'items', label: 'Items', width: '10%' },
    { key: 'taxTotal', label: 'GST Tax', sortable: true, align: 'right', width: '10%' },
    { key: 'grandTotal', label: 'Grand Total', sortable: true, align: 'right', width: '14%' },
  ];

  onPaymentFilter(e: Event): void {
    this.paymentFilter.set((e.target as HTMLSelectElement).value);
  }

  onReprint(sale: Sale): void {
    this.selectedSale.set(sale);
    this.reprintModalOpen.set(true);
  }

  printDocument(): void {
    window.print();
  }
}
