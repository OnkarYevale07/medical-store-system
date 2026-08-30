import { ChangeDetectionStrategy, Component, Input, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideArrowLeft,
  LucideEdit,
  LucidePill,
  LucidePackage,
  LucideMapPin,
  LucideShoppingCart,
} from '@lucide/angular';

import { MedicineFacade } from '../../services/medicine.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { ExpiryStatusPipe } from '../../../../shared/pipes/expiry-status.pipe';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { PERMISSIONS } from '../../../../core/constants/permission.constants';

@Component({
  selector: 'app-medicine-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideArrowLeft,
    LucideEdit,
    LucidePill,
    LucidePackage,
    LucideMapPin,
    BreadcrumbsComponent,
    BadgeComponent,
    StatCardComponent,
    CurrencyInrPipe,
    ExpiryStatusPipe,
    HasPermissionDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <!-- Breadcrumbs -->
      <app-breadcrumbs [items]="breadcrumbs()" />

      @if (medicine()) {
        <!-- Header Banner -->
        <div class="detail-header-card card p-6">
          <div class="detail-header-content">
            <div class="detail-icon-box">
              <svg lucidePill [size]="28"></svg>
            </div>
            <div class="detail-header-info">
              <div class="flex items-center gap-3 flex-wrap">
                <h1 class="detail-title">{{ medicine()?.brandName }}</h1>
                <span class="detail-strength">{{ medicine()?.strength }}</span>
                @if (medicine()?.scheduleType === 'Schedule H1') {
                  <app-badge variant="danger" size="md" [showDot]="true">Schedule H1</app-badge>
                } @else if (medicine()?.scheduleType === 'Schedule H') {
                  <app-badge variant="warning" size="md" [showDot]="true">Schedule H</app-badge>
                } @else if (medicine()?.requiresPrescription) {
                  <app-badge variant="purple" size="md">Rx Required</app-badge>
                }
              </div>
              <p class="detail-generic">{{ medicine()?.genericName }}</p>
              <div class="detail-tags">
                <span class="detail-tag">
                  <svg lucidePackage [size]="14"></svg>
                  {{ medicine()?.categoryName }}
                </span>
                <span class="detail-tag">
                  <svg lucideMapPin [size]="14"></svg>
                  {{ medicine()?.rackLocation }}
                </span>
                <span class="detail-tag">SKU: {{ medicine()?.code }}</span>
                <span class="detail-tag">HSN: {{ medicine()?.hsnCode }}</span>
              </div>
            </div>
          </div>

          <div class="detail-header-actions">
            <a routerLink="/medicines" class="btn btn-secondary">
              <svg lucideArrowLeft [size]="16"></svg>
              Back
            </a>
            <a
              [routerLink]="['/medicines', id, 'edit']"
              class="btn btn-primary"
              *hasPermission="permissions.MEDICINE_UPDATE"
            >
              <svg lucideEdit [size]="16"></svg>
              Edit Details
            </a>
          </div>
        </div>

        <!-- 4-Stat Metric Row -->
        <div class="detail-stats-grid mt-4">
          <app-stat-card
            title="Total Stock"
            [value]="(medicine()?.totalStock ?? 0) + ' Packs'"
            [subtitle]="(medicine()?.totalStock ?? 0) <= (medicine()?.minStockLevel ?? 0) ? 'Below minimum threshold' : 'Stock level healthy'"
            [icon]="LucidePackageIcon"
            iconBg="rgba(51, 153, 240, 0.12)"
            iconColor="var(--color-brand-600)"
          />
          <app-stat-card
            title="Selling Rate"
            [value]="(medicine()?.saleRate ?? 0) | currencyInr"
            [subtitle]="'MRP: ' + ((medicine()?.mrp ?? 0) | currencyInr)"
            [icon]="LucidePillIcon"
            iconBg="rgba(34, 197, 94, 0.12)"
            iconColor="var(--color-success-600)"
          />
          <app-stat-card
            title="Profit Margin"
            [value]="profitMargin() + '%'"
            [subtitle]="((medicine()?.saleRate ?? 0) - (medicine()?.purchaseRate ?? 0) | currencyInr) + ' per pack'"
            [icon]="LucidePillIcon"
            iconBg="rgba(139, 92, 246, 0.12)"
            iconColor="#7c3aed"
          />
          <app-stat-card
            title="Total Valuation"
            [value]="totalValuation() | currencyInr"
            subtitle="Based on purchase cost"
            [icon]="LucideShoppingCartIcon"
            iconBg="rgba(245, 158, 11, 0.12)"
            iconColor="var(--color-warning-600)"
          />
        </div>

        <!-- 2-Column Info Section -->
        <div class="detail-grid mt-4">
          <!-- Left Column: Formulation & Clinical Details -->
          <div class="card p-6">
            <h3 class="section-title">Clinical & Formulation Specifications</h3>

            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Active Salt Composition</span>
                <span class="info-value font-medium">{{ medicine()?.composition }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Manufacturer</span>
                <span class="info-value font-semibold" style="color: var(--color-brand-600)">{{ medicine()?.manufacturerName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Dosage Form</span>
                <span class="info-value">{{ medicine()?.dosageForm }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Pack Size</span>
                <span class="info-value">{{ medicine()?.packSize }} ({{ medicine()?.unitsPerPack }} units)</span>
              </div>
              <div class="info-item">
                <span class="info-label">Storage Conditions</span>
                <span class="info-value text-secondary">{{ medicine()?.storageCondition || 'Store in a dry place' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Prescription Policy</span>
                <span class="info-value">
                  @if (medicine()?.requiresPrescription) {
                    <span class="text-danger font-semibold">Mandatory Doctor's Prescription (Rx)</span>
                  } @else {
                    <span class="text-success font-medium">Over-The-Counter (OTC)</span>
                  }
                </span>
              </div>
            </div>
          </div>

          <!-- Right Column: Commercial, Tax & Limits -->
          <div class="card p-6">
            <h3 class="section-title">Commercial & Inventory Thresholds</h3>

            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Maximum Retail Price (MRP)</span>
                <span class="info-value font-bold">{{ medicine()?.mrp | currencyInr }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Default Purchase Cost</span>
                <span class="info-value">{{ medicine()?.purchaseRate | currencyInr }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Store Selling Price</span>
                <span class="info-value font-bold text-primary">{{ medicine()?.saleRate | currencyInr }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">GST Tax Rate</span>
                <span class="info-value font-medium">{{ medicine()?.gstRate }}% (HSN: {{ medicine()?.hsnCode }})</span>
              </div>
              <div class="info-item">
                <span class="info-label">Reorder Level (Min Stock)</span>
                <span class="info-value font-semibold" style="color: var(--color-warning-600)">{{ medicine()?.minStockLevel }} Packs</span>
              </div>
              <div class="info-item">
                <span class="info-label">Max Stock Capacity</span>
                <span class="info-value">{{ medicine()?.maxStockLevel }} Packs</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Batches Table Card -->
        <div class="card mt-4">
          <div class="p-6 border-b flex items-center justify-between">
            <div>
              <h3 class="section-title mb-0">Active Batches & Expiry (FEFO Tracked)</h3>
              <p class="text-sm text-muted">First Expiring First Out inventory batches currently in store.</p>
            </div>
          </div>

          <div class="table-container border-0 shadow-none">
            <table class="table" aria-label="Medicine batches">
              <thead>
                <tr>
                  <th>Batch Number</th>
                  <th>Manufacture Date</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th class="text-right">Available Qty</th>
                  <th class="text-right">Purchase Price</th>
                  <th class="text-right">MRP</th>
                  <th>Rack Location</th>
                </tr>
              </thead>
              <tbody>
                @if (batches().length === 0) {
                  <tr>
                    <td colspan="8" class="text-center py-6 text-muted">
                      No active batches found for this medicine. Create a purchase order to stock inventory.
                    </td>
                  </tr>
                } @else {
                  @for (batch of batches(); track batch.id) {
                    <tr>
                      <td class="font-semibold">{{ batch.batchNumber }}</td>
                      <td class="text-secondary">{{ batch.manufactureDate }}</td>
                      <td class="font-medium">{{ batch.expiryDate }}</td>
                      <td>
                        @switch ((batch.expiryDate | expiryStatus)?.status) {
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
                      </td>
                      <td class="text-right font-bold" [style.color]="batch.currentQuantity === 0 ? 'var(--color-danger-600)' : 'var(--text-primary)'">
                        {{ batch.currentQuantity }}
                      </td>
                      <td class="text-right text-secondary">{{ batch.purchasePrice | currencyInr }}</td>
                      <td class="text-right font-medium">{{ batch.mrp | currencyInr }}</td>
                      <td class="text-muted">{{ batch.rackLocation || medicine()?.rackLocation }}</td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        </div>

      } @else {
        <div class="card p-12 text-center">
          <p class="text-lg font-semibold text-primary">Medicine not found</p>
          <p class="text-sm text-muted mt-2">The medicine ID {{ id }} could not be located in the catalog.</p>
          <a routerLink="/medicines" class="btn btn-primary mt-4">Return to Catalog</a>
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

    .detail-header-content {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .detail-icon-box {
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

    .detail-strength {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .detail-generic {
      font-size: 0.9375rem;
      color: var(--text-secondary);
      margin: 0.25rem 0 0.5rem;
    }

    .detail-tags {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .detail-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-muted);
      background-color: var(--bg-subtle);
      border: 1px solid var(--border-default);
      padding: 0.25rem 0.625rem;
      border-radius: var(--radius-sm);
    }

    .detail-header-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .detail-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
    }

    .detail-grid {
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
      width: 45%;
    }

    .info-value {
      color: var(--text-primary);
      width: 55%;
      text-align: right;
    }

    .p-6 { padding: 1.5rem; }
    .p-12 { padding: 3rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-4 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .border-0 { border: none !important; }
    .shadow-none { box-shadow: none !important; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-danger { color: var(--color-danger-600); }
    .text-success { color: var(--color-success-600); }
    .text-secondary { color: var(--text-secondary); }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--text-primary); }
    .font-bold { font-weight: 700; }
    .font-semibold { font-weight: 600; }
    .font-medium { font-weight: 500; }
    .flex { display: flex; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .flex-wrap { flex-wrap: wrap; }
    .py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
  `],
})
export class MedicineDetailPage {
  @Input() id!: string;

  protected readonly facade = inject(MedicineFacade);
  protected readonly permissions = PERMISSIONS;

  protected readonly LucidePackageIcon = LucidePackage;
  protected readonly LucidePillIcon = LucidePill;
  protected readonly LucideShoppingCartIcon = LucideShoppingCart;

  protected readonly medicine = computed(() => this.facade.getMedicineById(Number(this.id)));
  protected readonly batches = computed(() => this.facade.getBatchesForMedicine(Number(this.id)));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Medicines', route: '/medicines' },
    { label: this.medicine()?.brandName || 'Details' },
  ]);

  protected readonly profitMargin = computed(() => {
    const med = this.medicine();
    if (!med || !med.purchaseRate) return 0;
    return Math.round(((med.saleRate - med.purchaseRate) / med.purchaseRate) * 100);
  });

  protected readonly totalValuation = computed(() => {
    const med = this.medicine();
    const batchList = this.batches();
    if (!med) return 0;
    return batchList.reduce((sum, b) => sum + (b.currentQuantity * b.purchasePrice), 0);
  });
}
