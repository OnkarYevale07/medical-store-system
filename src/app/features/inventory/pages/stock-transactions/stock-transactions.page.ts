import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { InventoryFacade } from '../../services/inventory.facade';
import { StockTransaction, TransactionType } from '../../../../core/models/inventory.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';

@Component({
  selector: 'app-stock-transactions',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    BadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Stock Transaction Ledger</h1>
          <p class="page-subtitle">Immutable audit trail of all inbound and outbound inventory movements.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/inventory" class="btn btn-secondary">
            Stock Overview
          </a>
          <a routerLink="/inventory/batches" class="btn btn-secondary">
            Batch Ledger
          </a>
        </div>
      </div>

      <!-- Filters & Search -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="max-w-md w-full">
            <app-search-input
              placeholder="Search by transaction reference, medicine, batch #, user..."
              (searchChange)="searchTerm.set($event)"
            />
          </div>

          <div class="flex items-center gap-2">
            <select class="select w-auto" (change)="onTypeFilter($event)" aria-label="Filter transaction type">
              <option value="">All Movement Types</option>
              <option value="Purchase">Purchases (Inbound)</option>
              <option value="Sale">Sales (Outbound)</option>
              <option value="Adjustment">Adjustments</option>
              <option value="SaleReturn">Customer Returns (Inbound)</option>
              <option value="PurchaseReturn">Supplier Returns (Outbound)</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Transactions Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredTransactions()"
        [loading]="facade.loading()"
        emptyTitle="No transactions recorded"
        emptyDescription="Inventory stock movements from POS sales and purchases will appear here."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('createdAt') {
              <span class="text-sm text-secondary">{{ item.createdAt | date:'medium' }}</span>
            }

            @case ('referenceNumber') {
              <span class="font-mono font-bold text-primary">{{ item.referenceNumber }}</span>
            }

            @case ('medicineName') {
              <div>
                <span class="font-semibold text-primary block">{{ item.medicineName }}</span>
                <span class="text-xs text-muted">Batch: {{ item.batchNumber }}</span>
              </div>
            }

            @case ('transactionType') {
              @switch (item.transactionType) {
                @case ('Purchase') {
                  <app-badge variant="success" size="sm">Purchase (In)</app-badge>
                }
                @case ('Sale') {
                  <app-badge variant="info" size="sm">POS Sale (Out)</app-badge>
                }
                @case ('SaleReturn') {
                  <app-badge variant="purple" size="sm">Customer Return</app-badge>
                }
                @case ('PurchaseReturn') {
                  <app-badge variant="warning" size="sm">Supplier Return</app-badge>
                }
                @default {
                  <app-badge variant="neutral" size="sm">Adjustment</app-badge>
                }
              }
            }

            @case ('quantity') {
              <span
                class="font-bold text-sm"
                [style.color]="item.quantity > 0 ? 'var(--color-success-600)' : 'var(--color-danger-600)'"
              >
                {{ item.quantity > 0 ? '+' : '' }}{{ item.quantity }} Packs
              </span>
            }

            @case ('balanceAfter') {
              <span class="font-semibold text-sm">{{ item.balanceAfter }} Packs</span>
            }

            @case ('performedBy') {
              <span class="text-xs font-semibold px-2 py-1 bg-subtle rounded border-default">
                {{ item.performedBy }}
              </span>
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>
      </app-data-table>
    </div>
  `,
  styles: [`
    .p-4 { padding: 1rem; }
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .w-full { width: 100%; }
    .w-auto { width: auto; }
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
    .border-default { border: 1px solid var(--border-default); }
    .rounded { border-radius: var(--radius-sm); }
    .flex { display: flex; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .flex-wrap { flex-wrap: wrap; }
  `],
})
export class StockTransactionsPage {
  protected readonly facade = inject(InventoryFacade);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Inventory', route: '/inventory' },
    { label: 'Transactions Ledger' },
  ];

  protected readonly searchTerm = signal('');
  protected readonly selectedType = signal<string>('');

  protected readonly transactions = computed(() => this.facade.transactions());

  protected readonly filteredTransactions = computed(() => {
    const list = this.transactions();
    const term = this.searchTerm().toLowerCase().trim();
    const typeFilter = this.selectedType();

    return list.filter(t => {
      if (typeFilter && t.transactionType !== typeFilter) return false;
      if (term) {
        return (
          t.referenceNumber.toLowerCase().includes(term) ||
          t.medicineName.toLowerCase().includes(term) ||
          t.batchNumber.toLowerCase().includes(term) ||
          t.performedBy.toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  protected readonly columns: ColumnDef<StockTransaction>[] = [
    { key: 'createdAt', label: 'Date & Time', sortable: true, width: '18%' },
    { key: 'referenceNumber', label: 'Reference #', sortable: true, width: '16%' },
    { key: 'medicineName', label: 'Medicine & Batch', sortable: true, width: '24%' },
    { key: 'transactionType', label: 'Movement Type', sortable: true, width: '16%' },
    { key: 'quantity', label: 'Quantity In / Out', sortable: true, align: 'right', width: '14%' },
    { key: 'balanceAfter', label: 'Balance After', sortable: true, align: 'right', width: '12%' },
  ];

  onTypeFilter(e: Event): void {
    this.selectedType.set((e.target as HTMLSelectElement).value);
  }
}
