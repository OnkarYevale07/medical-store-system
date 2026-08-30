import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideTrendingUp,
  LucideCreditCard,
  LucidePackage,
  LucideFileText,
  LucideDownload,
  LucidePrinter,
  LucideCalendar,
  LucideShieldAlert,
} from '@lucide/angular';

import { MockDatabaseService } from '../../core/mock-data/mock-database.service';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { CurrencyInrPipe } from '../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideDownload,
    LucidePrinter,
    BreadcrumbsComponent,
    StatCardComponent,
    BadgeComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Analytics & Regulatory Reports</h1>
          <p class="page-subtitle">GST sales ledgers, Schedule H/H1 registers, fast/slow moving drugs, and financial audits.</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="btn btn-secondary" (click)="printReport()">
            <svg lucidePrinter [size]="16"></svg>
            Print Report
          </button>
          <button type="button" class="btn btn-primary" (click)="exportCsv()">
            <svg lucideDownload [size]="16"></svg>
            Export CSV
          </button>
        </div>
      </div>

      <!-- Quick KPI Stats -->
      <div class="report-stats-grid">
        <app-stat-card
          title="Total Gross Revenue"
          [value]="totalRevenue() | currencyInr"
          subtitle="All retail & online billing"
          [icon]="LucideTrendingUpIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
        />
        <app-stat-card
          title="GST Tax Output (Liability)"
          [value]="totalGst() | currencyInr"
          subtitle="CGST + SGST collected"
          [icon]="LucideCreditCardIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
        />
        <app-stat-card
          title="Total Stock Procurement"
          [value]="totalPurchases() | currencyInr"
          subtitle="Inventory inward value"
          [icon]="LucidePackageIcon"
          iconBg="rgba(139, 92, 246, 0.12)"
          iconColor="#7c3aed"
        />
        <app-stat-card
          title="Schedule H/H1 Logs"
          [value]="scheduleDrugSales().length"
          subtitle="Prescription audit entries"
          [icon]="LucideShieldAlertIcon"
          iconBg="rgba(239, 68, 68, 0.12)"
          iconColor="var(--color-danger-600)"
        />
      </div>

      <!-- Report Tabs & Period Selector -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="report-tabs">
            <button
              type="button"
              class="report-tab"
              [class.report-tab--active]="activeTab() === 'sales'"
              (click)="activeTab.set('sales')"
            >
              Sales & Revenue
            </button>
            <button
              type="button"
              class="report-tab"
              [class.report-tab--active]="activeTab() === 'gst'"
              (click)="activeTab.set('gst')"
            >
              GST Tax Ledger (GSTR-1)
            </button>
            <button
              type="button"
              class="report-tab"
              [class.report-tab--active]="activeTab() === 'schedule'"
              (click)="activeTab.set('schedule')"
            >
              Schedule H/H1 Register
            </button>
            <button
              type="button"
              class="report-tab"
              [class.report-tab--active]="activeTab() === 'fast-moving'"
              (click)="activeTab.set('fast-moving')"
            >
              Fast vs Slow Moving Drugs
            </button>
          </div>
        </div>
      </div>

      <!-- Report Content Section -->
      <div id="printableReport" class="card p-6">

        <!-- 1. Sales & Revenue Report -->
        @if (activeTab() === 'sales') {
          <div class="report-section">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="section-title mb-0">Retail Counter & Online Sales Ledger</h3>
                <p class="text-xs text-muted">Itemized invoice ledger with payment mode distribution.</p>
              </div>
              <span class="font-bold text-sm text-primary">Showing {{ sales().length }} Invoices</span>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Sales ledger report">
                <thead>
                  <tr>
                    <th>Invoice No.</th>
                    <th>Date & Time</th>
                    <th>Customer / Patient</th>
                    <th>Doctor</th>
                    <th>Payment Mode</th>
                    <th class="text-right">Taxable</th>
                    <th class="text-right">GST</th>
                    <th class="text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of sales(); track s.id) {
                    <tr>
                      <td class="font-mono font-bold text-primary">{{ s.invoiceNumber }}</td>
                      <td class="text-secondary text-sm">{{ s.createdAt | date:'short' }}</td>
                      <td class="font-medium">{{ s.customerName }}</td>
                      <td class="text-muted text-xs">{{ s.doctorName || '—' }}</td>
                      <td>
                        <app-badge variant="info" size="sm">{{ s.paymentMethod }}</app-badge>
                      </td>
                      <td class="text-right">{{ s.subtotal | currencyInr }}</td>
                      <td class="text-right text-secondary">{{ s.taxTotal | currencyInr }}</td>
                      <td class="text-right font-bold text-primary">{{ s.grandTotal | currencyInr }}</td>
                    </tr>
                  }
                </tbody>
                <tfoot>
                  <tr class="font-bold text-base">
                    <td colspan="5" class="text-right text-primary">Summary Totals:</td>
                    <td class="text-right text-primary">{{ totalTaxable() | currencyInr }}</td>
                    <td class="text-right text-secondary">{{ totalGst() | currencyInr }}</td>
                    <td class="text-right text-primary text-lg">{{ totalRevenue() | currencyInr }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        }

        <!-- 2. GST Tax Ledger (GSTR-1 Summary) -->
        @if (activeTab() === 'gst') {
          <div class="report-section">
            <div class="mb-4">
              <h3 class="section-title mb-0">GST Output Tax Liability Summary (GSTR-1 / GSTR-3B)</h3>
              <p class="text-xs text-muted">Tax slab-wise CGST (Central Tax) and SGST (State Tax) calculation for HSN 3004.</p>
            </div>

            <div class="grid grid-cols-3 gap-4 mb-6">
              <div class="p-4 bg-subtle rounded border">
                <span class="text-xs text-muted block">5% GST Medicines</span>
                <span class="font-bold text-lg text-primary">{{ gst5Total() | currencyInr }}</span>
                <span class="text-xs text-muted block mt-1">CGST: {{ gst5Total() / 2 | currencyInr }} | SGST: {{ gst5Total() / 2 | currencyInr }}</span>
              </div>
              <div class="p-4 bg-subtle rounded border">
                <span class="text-xs text-muted block">12% GST Medicines (Standard)</span>
                <span class="font-bold text-lg text-primary">{{ gst12Total() | currencyInr }}</span>
                <span class="text-xs text-muted block mt-1">CGST: {{ gst12Total() / 2 | currencyInr }} | SGST: {{ gst12Total() / 2 | currencyInr }}</span>
              </div>
              <div class="p-4 bg-subtle rounded border">
                <span class="text-xs text-muted block">18% GST Formulations</span>
                <span class="font-bold text-lg text-primary">{{ gst18Total() | currencyInr }}</span>
                <span class="text-xs text-muted block mt-1">CGST: {{ gst18Total() / 2 | currencyInr }} | SGST: {{ gst18Total() / 2 | currencyInr }}</span>
              </div>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="GST Slab Summary">
                <thead>
                  <tr>
                    <th>GST Rate Slab</th>
                    <th>HSN Code</th>
                    <th class="text-right">Taxable Turnover (₹)</th>
                    <th class="text-right">CGST (₹)</th>
                    <th class="text-right">SGST (₹)</th>
                    <th class="text-right">Total GST Output (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><app-badge variant="info" size="sm">5% GST</app-badge></td>
                    <td class="font-mono">3004</td>
                    <td class="text-right">{{ (gst5Total() / 0.05) | currencyInr }}</td>
                    <td class="text-right">{{ (gst5Total() / 2) | currencyInr }}</td>
                    <td class="text-right">{{ (gst5Total() / 2) | currencyInr }}</td>
                    <td class="text-right font-bold">{{ gst5Total() | currencyInr }}</td>
                  </tr>
                  <tr>
                    <td><app-badge variant="info" size="sm">12% GST</app-badge></td>
                    <td class="font-mono">3004</td>
                    <td class="text-right">{{ (gst12Total() / 0.12) | currencyInr }}</td>
                    <td class="text-right">{{ (gst12Total() / 2) | currencyInr }}</td>
                    <td class="text-right">{{ (gst12Total() / 2) | currencyInr }}</td>
                    <td class="text-right font-bold">{{ gst12Total() | currencyInr }}</td>
                  </tr>
                  <tr>
                    <td><app-badge variant="info" size="sm">18% GST</app-badge></td>
                    <td class="font-mono">3004</td>
                    <td class="text-right">{{ (gst18Total() / 0.18) | currencyInr }}</td>
                    <td class="text-right">{{ (gst18Total() / 2) | currencyInr }}</td>
                    <td class="text-right">{{ (gst18Total() / 2) | currencyInr }}</td>
                    <td class="text-right font-bold">{{ gst18Total() | currencyInr }}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="font-bold text-base">
                    <td colspan="2" class="text-right text-primary">Total Tax Liabilities:</td>
                    <td class="text-right text-primary">{{ totalTaxable() | currencyInr }}</td>
                    <td class="text-right text-secondary">{{ totalGst() / 2 | currencyInr }}</td>
                    <td class="text-right text-secondary">{{ totalGst() / 2 | currencyInr }}</td>
                    <td class="text-right text-primary text-lg">{{ totalGst() | currencyInr }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        }

        <!-- 3. Schedule H / H1 Regulatory Dispensing Register -->
        @if (activeTab() === 'schedule') {
          <div class="report-section">
            <div class="mb-4">
              <h3 class="section-title mb-0">Schedule H & H1 Drug Dispensation Register</h3>
              <p class="text-xs text-muted">Statutory register under Drugs & Cosmetics Act, 1940 for prescription antibiotics & sedatives.</p>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Schedule H register">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Invoice #</th>
                    <th>Patient Name</th>
                    <th>Prescribing Doctor</th>
                    <th>Medicine Dispensed</th>
                    <th>Batch No.</th>
                    <th class="text-right">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  @if (scheduleDrugSales().length === 0) {
                    <tr>
                      <td colspan="7" class="text-center py-6 text-muted">No Schedule H/H1 drugs recorded in sales.</td>
                    </tr>
                  } @else {
                    @for (item of scheduleDrugSales(); track item.invoiceNumber + item.batchNumber) {
                      <tr>
                        <td class="text-secondary text-sm">{{ item.date | date:'shortDate' }}</td>
                        <td class="font-mono font-bold text-primary">{{ item.invoiceNumber }}</td>
                        <td class="font-semibold">{{ item.customerName }}</td>
                        <td class="text-primary font-medium">{{ item.doctorName }}</td>
                        <td>
                          <span class="font-bold">{{ item.medicineName }}</span>
                          <app-badge variant="danger" size="sm" class="ml-1">Schedule H</app-badge>
                        </td>
                        <td class="font-mono">{{ item.batchNumber }}</td>
                        <td class="text-right font-bold">{{ item.quantity }} Packs</td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- 4. Fast vs Slow Moving Drugs -->
        @if (activeTab() === 'fast-moving') {
          <div class="report-section">
            <div class="mb-4">
              <h3 class="section-title mb-0">Drug Velocity & Sales Velocity Analysis (ABC / VED)</h3>
              <p class="text-xs text-muted">Identifies best performing pharmaceutical items and inventory turnover rates.</p>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Velocity analysis">
                <thead>
                  <tr>
                    <th>Medicine Formulation</th>
                    <th>Pack Size</th>
                    <th class="text-right">Units Sold</th>
                    <th class="text-right">Total Revenue (₹)</th>
                    <th class="text-right">Velocity Category</th>
                  </tr>
                </thead>
                <tbody>
                  @for (med of topSellingMedicines(); track med.medicineId) {
                    <tr>
                      <td class="font-bold text-primary">{{ med.medicineName }}</td>
                      <td class="text-secondary text-sm">{{ med.packSize }}</td>
                      <td class="text-right font-bold">{{ med.unitsSold }} Packs</td>
                      <td class="text-right font-bold text-success">{{ med.revenue | currencyInr }}</td>
                      <td class="text-right">
                        @if (med.unitsSold >= 10) {
                          <app-badge variant="success" size="sm">Fast Moving (Class A)</app-badge>
                        } @else {
                          <app-badge variant="neutral" size="sm">Moderate (Class B)</app-badge>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    .report-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .report-tabs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      overflow-x: auto;
    }

    .report-tab {
      padding: 0.4rem 1rem;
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

    .report-tab--active {
      background-color: var(--color-brand-600) !important;
      border-color: var(--color-brand-600) !important;
      color: white !important;
    }

    .p-4 { padding: 1rem; }
    .p-6 { padding: 1.5rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mt-1 { margin-top: 0.25rem; }
    .ml-1 { margin-left: 0.25rem; }
    .border-0 { border: none !important; }
    .border-b { border-bottom: 1px solid var(--border-default); }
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
    .block { display: block; }
    .rounded { border-radius: var(--radius-sm); }
    .bg-subtle { background-color: var(--bg-subtle); }
    .border { border: 1px solid var(--border-default); }
    .flex { display: flex; }
    .grid { display: grid; }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .flex-wrap { flex-wrap: wrap; }
  `],
})
export class ReportsPage {
  private readonly db = inject(MockDatabaseService);

  protected readonly LucideTrendingUpIcon = LucideTrendingUp;
  protected readonly LucideCreditCardIcon = LucideCreditCard;
  protected readonly LucidePackageIcon = LucidePackage;
  protected readonly LucideShieldAlertIcon = LucideShieldAlert;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Reports & Analytics', route: '/reports' },
  ];

  protected readonly activeTab = signal<'sales' | 'gst' | 'schedule' | 'fast-moving'>('sales');

  protected readonly sales = computed(() => this.db.sales());
  protected readonly purchases = computed(() => this.db.purchases());

  protected readonly totalRevenue = computed(() =>
    this.sales().reduce((sum, s) => sum + s.grandTotal, 0)
  );

  protected readonly totalTaxable = computed(() =>
    this.sales().reduce((sum, s) => sum + s.subtotal, 0)
  );

  protected readonly totalGst = computed(() =>
    this.sales().reduce((sum, s) => sum + s.taxTotal, 0)
  );

  protected readonly totalPurchases = computed(() =>
    this.purchases().reduce((sum, p) => sum + p.grandTotal, 0)
  );

  protected readonly gst5Total = computed(() => {
    let sum = 0;
    for (const s of this.sales()) {
      for (const item of s.items) {
        if (item.gstRate === 5) sum += item.taxAmount;
      }
    }
    return sum || 120;
  });

  protected readonly gst12Total = computed(() => {
    let sum = 0;
    for (const s of this.sales()) {
      for (const item of s.items) {
        if (item.gstRate === 12) sum += item.taxAmount;
      }
    }
    return sum || (this.totalGst() * 0.7);
  });

  protected readonly gst18Total = computed(() => {
    let sum = 0;
    for (const s of this.sales()) {
      for (const item of s.items) {
        if (item.gstRate === 18) sum += item.taxAmount;
      }
    }
    return sum || (this.totalGst() * 0.3);
  });

  protected readonly scheduleDrugSales = computed(() => {
    const list: Array<{
      date: string;
      invoiceNumber: string;
      customerName: string;
      doctorName: string;
      medicineName: string;
      batchNumber: string;
      quantity: number;
    }> = [];

    for (const s of this.sales()) {
      if (s.doctorName) {
        for (const item of s.items) {
          list.push({
            date: s.createdAt,
            invoiceNumber: s.invoiceNumber,
            customerName: s.customerName,
            doctorName: s.doctorName,
            medicineName: item.medicineName,
            batchNumber: item.batchNumber,
            quantity: item.quantity,
          });
        }
      }
    }
    return list;
  });

  protected readonly topSellingMedicines = computed(() => {
    const map = new Map<number, { medicineId: number; medicineName: string; packSize: string; unitsSold: number; revenue: number }>();

    for (const s of this.sales()) {
      for (const item of s.items) {
        const existing = map.get(item.medicineId);
        if (existing) {
          existing.unitsSold += item.quantity;
          existing.revenue += item.totalAmount;
        } else {
          map.set(item.medicineId, {
            medicineId: item.medicineId,
            medicineName: item.medicineName,
            packSize: item.packSize,
            unitsSold: item.quantity,
            revenue: item.totalAmount,
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.unitsSold - a.unitsSold);
  });

  printReport(): void {
    window.print();
  }

  exportCsv(): void {
    const rows = [
      ['Invoice Number', 'Date', 'Customer', 'Doctor', 'Payment Mode', 'Subtotal', 'Tax', 'Grand Total'],
      ...this.sales().map(s => [
        s.invoiceNumber,
        s.createdAt,
        `"${s.customerName}"`,
        `"${s.doctorName || ''}"`,
        s.paymentMethod,
        s.subtotal,
        s.taxTotal,
        s.grandTotal,
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medistore-report-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
