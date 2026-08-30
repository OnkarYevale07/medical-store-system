import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideCheck,
  LucideX,
} from '@lucide/angular';

import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';

interface PermissionRow {
  module: string;
  action: string;
  admin: boolean;
  pharmacist: boolean;
  cashier: boolean;
  inventoryManager: boolean;
}

const PERMISSION_MATRIX: PermissionRow[] = [
  { module: 'Catalog & Formulations', action: 'View Medicines', admin: true, pharmacist: true, cashier: true, inventoryManager: true },
  { module: 'Catalog & Formulations', action: 'Create / Edit Medicine', admin: true, pharmacist: true, cashier: false, inventoryManager: true },
  { module: 'Inventory & Expiry', action: 'FEFO Batch Tracking', admin: true, pharmacist: true, cashier: true, inventoryManager: true },
  { module: 'Inventory & Expiry', action: 'Stock Adjustments & Write-offs', admin: true, pharmacist: true, cashier: false, inventoryManager: true },
  { module: 'POS Billing', action: 'Dispense & Generate Bills', admin: true, pharmacist: true, cashier: true, inventoryManager: false },
  { module: 'POS Billing', action: 'Custom Line Discounts', admin: true, pharmacist: true, cashier: false, inventoryManager: false },
  { module: 'Prescriptions', action: 'Audit Schedule H/H1 Rx', admin: true, pharmacist: true, cashier: false, inventoryManager: false },
  { module: 'Procurement', action: 'Create Purchase Orders', admin: true, pharmacist: true, cashier: false, inventoryManager: true },
  { module: 'Procurement', action: 'Receive Stock & Inward Batches', admin: true, pharmacist: true, cashier: false, inventoryManager: true },
  { module: 'Financial Reports', action: 'GST Ledgers & Financial Audits', admin: true, pharmacist: false, cashier: false, inventoryManager: false },
  { module: 'Settings & Security', action: 'Configure Store & Licenses', admin: true, pharmacist: false, cashier: false, inventoryManager: false },
];

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [
    CommonModule,
    LucideCheck,
    LucideX,
    BreadcrumbsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Role-Based Access Control (RBAC) Matrix</h1>
          <p class="page-subtitle">Security permissions map defining authorization across all clinical and administrative features.</p>
        </div>
      </div>

      <div class="card p-6">
        <div class="table-container border-0 shadow-none">
          <table class="table" aria-label="RBAC Permission Matrix">
            <thead>
              <tr>
                <th style="width: 25%">Module</th>
                <th style="width: 35%">Operational Action</th>
                <th style="width: 10%" class="text-center">Admin</th>
                <th style="width: 10%" class="text-center">Pharmacist</th>
                <th style="width: 10%" class="text-center">Cashier</th>
                <th style="width: 10%" class="text-center">Inv. Manager</th>
              </tr>
            </thead>
            <tbody>
              @for (row of matrix; track row.module + row.action) {
                <tr>
                  <td class="font-semibold text-primary">{{ row.module }}</td>
                  <td class="text-secondary">{{ row.action }}</td>

                  <td class="text-center">
                    @if (row.admin) {
                      <span class="perm-pill perm-pill-yes"><svg lucideCheck [size]="14"></svg></span>
                    } @else {
                      <span class="perm-pill perm-pill-no"><svg lucideX [size]="14"></svg></span>
                    }
                  </td>

                  <td class="text-center">
                    @if (row.pharmacist) {
                      <span class="perm-pill perm-pill-yes"><svg lucideCheck [size]="14"></svg></span>
                    } @else {
                      <span class="perm-pill perm-pill-no"><svg lucideX [size]="14"></svg></span>
                    }
                  </td>

                  <td class="text-center">
                    @if (row.cashier) {
                      <span class="perm-pill perm-pill-yes"><svg lucideCheck [size]="14"></svg></span>
                    } @else {
                      <span class="perm-pill perm-pill-no"><svg lucideX [size]="14"></svg></span>
                    }
                  </td>

                  <td class="text-center">
                    @if (row.inventoryManager) {
                      <span class="perm-pill perm-pill-yes"><svg lucideCheck [size]="14"></svg></span>
                    } @else {
                      <span class="perm-pill perm-pill-no"><svg lucideX [size]="14"></svg></span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .p-6 { padding: 1.5rem; }
    .border-0 { border: none !important; }
    .shadow-none { box-shadow: none !important; }
    .text-center { text-align: center; }
    .text-primary { color: var(--text-primary); }
    .text-secondary { color: var(--text-secondary); }
    .font-semibold { font-weight: 600; }

    .perm-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 9999px;
    }

    .perm-pill-yes {
      background-color: var(--status-success-bg);
      color: var(--color-success-600);
    }

    .perm-pill-no {
      background-color: var(--bg-subtle);
      color: var(--text-muted);
    }
  `],
})
export class RolesPage {
  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Roles & Security', route: '/roles' },
  ];

  protected readonly matrix = PERMISSION_MATRIX;
}
