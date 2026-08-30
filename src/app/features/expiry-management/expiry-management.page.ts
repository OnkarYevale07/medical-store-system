import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideAlertTriangle,
  LucideShieldAlert,
  LucideClock,
  LucideTrash2,
  LucideRefreshCw,
  LucideTrendingDown,
  LucidePercent,
} from '@lucide/angular';

import { InventoryFacade } from '../inventory/services/inventory.facade';
import { Batch } from '../../core/models/inventory.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../shared/pipes/currency-inr.pipe';
import { ExpiryStatusPipe } from '../../shared/pipes/expiry-status.pipe';
import { daysUntil } from '../../core/utils/date.utils';

@Component({
  selector: 'app-expiry-management',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    CurrencyInrPipe,
    ExpiryStatusPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Expiry Management & Risk Mitigation</h1>
          <p class="page-subtitle">Proactive First-Expiring-First-Out (FEFO) alerts, clearance promotions, and quarantine workflows.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/inventory/batches" class="btn btn-secondary">
            View All Batches
          </a>
        </div>
      </div>

      <!-- Expiry Financial Impact Cards -->
      <div class="expiry-stats-grid">
        <app-stat-card
          title="Expired Stock (Loss)"
          [value]="stats().expiredValue | currencyInr"
          [subtitle]="stats().expiredCount + ' Packs already expired'"
          [icon]="LucideAlertTriangleIcon"
          iconBg="rgba(239, 68, 68, 0.12)"
          iconColor="var(--color-danger-600)"
          [clickable]="true"
          (click)="onSelectTier('expired')"
        />
        <app-stat-card
          title="Critical (&lt; 30 Days)"
          [value]="stats().criticalValue | currencyInr"
          [subtitle]="stats().criticalCount + ' Packs urgent action'"
          [icon]="LucideShieldAlertIcon"
          iconBg="rgba(249, 115, 22, 0.12)"
          iconColor="#ea580c"
          [clickable]="true"
          (click)="onSelectTier('critical')"
        />
        <app-stat-card
          title="Warning (30–60 Days)"
          [value]="stats().warningValue | currencyInr"
          [subtitle]="stats().warningCount + ' Packs markdown recommended'"
          [icon]="LucideClockIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
          [clickable]="true"
          (click)="onSelectTier('warning')"
        />
        <app-stat-card
          title="Attention (60–90 Days)"
          [value]="stats().attentionValue | currencyInr"
          [subtitle]="stats().attentionCount + ' Packs in 3-month window'"
          [icon]="LucideClockIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
          [clickable]="true"
          (click)="onSelectTier('attention')"
        />
      </div>

      <!-- Filter Tabs & Search Bar -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="activeTier() === 'all'"
              (click)="onSelectTier('all')"
            >
              All at-Risk Batches
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="activeTier() === 'expired'"
              (click)="onSelectTier('expired')"
            >
              Expired ({{ stats().expiredCount }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="activeTier() === 'critical'"
              (click)="onSelectTier('critical')"
            >
              &lt; 30 Days ({{ stats().criticalCount }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="activeTier() === 'warning'"
              (click)="onSelectTier('warning')"
            >
              30–60 Days ({{ stats().warningCount }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="activeTier() === 'attention'"
              (click)="onSelectTier('attention')"
            >
              60–90 Days ({{ stats().attentionCount }})
            </button>
          </div>
        </div>

        <div class="pt-3 max-w-md">
          <app-search-input
            placeholder="Search by medicine, batch #, supplier..."
            (searchChange)="searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- At-Risk Batches Table -->
      <app-data-table
        [columns]="columns"
        [data]="atRiskBatches()"
        [loading]="facade.loading()"
        emptyTitle="No at-risk batches found"
        emptyDescription="Great news! There are no batches in the selected risk tier."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('medicineName') {
              <div class="flex items-center gap-2">
                <div>
                  <a [routerLink]="['/medicines', item.medicineId]" class="font-semibold text-primary block hover:underline">
                    {{ item.medicineName }}
                  </a>
                  <span class="text-xs text-muted">Batch: <strong>{{ item.batchNumber }}</strong> • Rack: {{ item.rackLocation }}</span>
                </div>
              </div>
            }

            @case ('expiryDate') {
              <div>
                <span class="font-bold text-sm block">{{ item.expiryDate }}</span>
                @switch ((item.expiryDate | expiryStatus)?.status) {
                  @case ('expired') {
                    <app-badge variant="danger" size="sm" [showDot]="true">
                      Expired ({{ getDays(item.expiryDate) }}d ago)
                    </app-badge>
                  }
                  @case ('critical') {
                    <app-badge variant="danger" size="sm" [showDot]="true">
                      {{ getDays(item.expiryDate) }} Days Left
                    </app-badge>
                  }
                  @case ('warning') {
                    <app-badge variant="warning" size="sm" [showDot]="true">
                      {{ getDays(item.expiryDate) }} Days Left
                    </app-badge>
                  }
                  @default {
                    <app-badge variant="info" size="sm">
                      {{ getDays(item.expiryDate) }} Days Left
                    </app-badge>
                  }
                }
              </div>
            }

            @case ('currentQuantity') {
              <span class="font-bold text-sm text-primary">{{ item.currentQuantity }} Packs</span>
            }

            @case ('purchasePrice') {
              <span class="text-sm text-secondary">{{ item.purchasePrice | currencyInr }}</span>
            }

            @case ('totalLossRisk') {
              <span class="font-bold text-sm" style="color: var(--color-danger-600)">
                {{ (item.currentQuantity * item.purchasePrice) | currencyInr }}
              </span>
            }

            @case ('supplierName') {
              <span class="text-sm text-secondary">{{ item.supplierName }}</span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>

        <ng-template #actionTemplate let-item>
          <div class="flex items-center justify-end gap-2">
            @if (getDays(item.expiryDate) <= 0) {
              <button
                type="button"
                class="btn btn-sm btn-danger"
                (click)="onQuarantineBatch(item)"
                title="Quarantine and write-off expired stock"
              >
                Quarantine Stock
              </button>
            } @else {
              <button
                type="button"
                class="btn btn-sm btn-secondary"
                (click)="onApplyMarkdown(item)"
                title="Apply clearance discount"
              >
                Markdown Sale
              </button>
            }
          </div>
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`
    .expiry-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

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

    .btn-danger {
      background-color: var(--color-danger-600);
      color: white;
      border: 1px solid var(--color-danger-600);
      &:hover {
        background-color: #dc2626;
      }
    }

    .p-4 { padding: 1rem; }
    .pt-3 { padding-top: 0.75rem; }
    .pb-3 { padding-bottom: 0.75rem; }
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .block { display: block; }
    .bg-subtle { background-color: var(--bg-subtle); }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .flex { display: flex; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .hover\\:underline:hover { text-decoration: underline; }
  `],
})
export class ExpiryManagementPage {
  protected readonly facade = inject(InventoryFacade);

  protected readonly LucideAlertTriangleIcon = LucideAlertTriangle;
  protected readonly LucideShieldAlertIcon = LucideShieldAlert;
  protected readonly LucideClockIcon = LucideClock;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Inventory', route: '/inventory' },
    { label: 'Expiry Management' },
  ];

  protected readonly activeTier = signal<'all' | 'expired' | 'critical' | 'warning' | 'attention'>('all');
  protected readonly searchTerm = signal('');

  protected readonly stats = computed(() => this.facade.expiryStats());

  protected readonly atRiskBatches = computed(() => {
    const batches = this.facade.batches().filter(b => b.currentQuantity > 0);
    const tier = this.activeTier();
    const term = this.searchTerm().toLowerCase().trim();

    return batches
      .filter(b => {
        const days = daysUntil(new Date(b.expiryDate));
        if (tier === 'expired' && days >= 0) return false;
        if (tier === 'critical' && (days < 0 || days > 30)) return false;
        if (tier === 'warning' && (days <= 30 || days > 60)) return false;
        if (tier === 'attention' && (days <= 60 || days > 90)) return false;
        if (tier === 'all' && days > 90) return false; // Show only at-risk batches

        if (term) {
          return (
            (b.medicineName || '').toLowerCase().includes(term) ||
            b.batchNumber.toLowerCase().includes(term) ||
            (b.supplierName || '').toLowerCase().includes(term)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  });

  protected readonly columns: ColumnDef<Batch>[] = [
    { key: 'medicineName', label: 'Medicine & Batch No.', sortable: true, width: '28%' },
    { key: 'expiryDate', label: 'Expiry Schedule', sortable: true, width: '18%' },
    { key: 'currentQuantity', label: 'At-Risk Quantity', sortable: true, align: 'right', width: '12%' },
    { key: 'purchasePrice', label: 'Unit Cost', sortable: true, align: 'right', width: '10%' },
    { key: 'totalLossRisk', label: 'Financial Exposure', sortable: true, align: 'right', width: '14%' },
    { key: 'supplierName', label: 'Supplier / Distributor', sortable: true, width: '18%' },
  ];

  onSelectTier(tier: 'all' | 'expired' | 'critical' | 'warning' | 'attention'): void {
    this.activeTier.set(tier);
  }

  getDays(date: string): number {
    return daysUntil(new Date(date));
  }

  onQuarantineBatch(batch: Batch): void {
    this.facade.saveAdjustment(
      batch.medicineId,
      batch.medicineName || 'Medicine',
      batch.id,
      batch.batchNumber,
      'Expired',
      batch.currentQuantity,
      0,
      'Quarantine & write-off of expired stock per pharmaceutical regulations',
      'Pharmacist (Onkar)'
    );
  }

  onApplyMarkdown(batch: Batch): void {
    const discountedMrp = Math.round(batch.mrp * 0.8);
    this.facade.saveBatch({
      ...batch,
      mrp: discountedMrp,
    });
  }
}
