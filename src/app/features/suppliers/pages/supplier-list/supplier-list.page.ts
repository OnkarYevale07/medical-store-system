import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideTruck,
  LucidePlus,
  LucideEye,
  LucideEdit,
  LucideTrash2,
  LucideCreditCard,
} from '@lucide/angular';

import { SupplierFacade } from '../../services/supplier.facade';
import { Supplier } from '../../../../core/models/supplier.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { gstValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucidePlus,
    LucideEye,
    LucideEdit,
    LucideTrash2,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    ModalComponent,
    ConfirmDialogComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Pharmaceutical Suppliers & Distributors</h1>
          <p class="page-subtitle">Manage wholesale vendors, drug license registrations, payment credit terms, and payables.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openCreateModal()">
          <svg lucidePlus [size]="16"></svg>
          Add Supplier
        </button>
      </div>

      <!-- Supplier Stats -->
      <div class="supplier-stats-grid">
        <app-stat-card
          title="Active Suppliers"
          [value]="stats().activeCount + ' / ' + stats().totalCount"
          subtitle="Registered distributors"
          [icon]="LucideTruckIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
        />
        <app-stat-card
          title="Total Outstanding Payables"
          [value]="stats().totalPayable | currencyInr"
          subtitle="Due to suppliers across orders"
          [icon]="LucideCreditCardIcon"
          iconBg="rgba(239, 68, 68, 0.12)"
          iconColor="var(--color-danger-600)"
        />
      </div>

      <!-- Search & Filters -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="max-w-md w-full">
            <app-search-input
              placeholder="Search by supplier name, contact person, GSTIN, city..."
              (searchChange)="facade.searchTerm.set($event)"
            />
          </div>

          <div class="flex items-center gap-2">
            <select class="select w-auto" (change)="onStatusFilter($event)" aria-label="Filter status">
              <option value="all">All Suppliers</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Suppliers Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredSuppliers()"
        [loading]="facade.loading()"
        emptyTitle="No suppliers found"
        emptyDescription="Add a wholesale pharmaceutical distributor to begin placing purchase orders."
        (rowClick)="onViewSupplier($event)"
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div class="flex items-center gap-3">
                <div class="supplier-icon-box">
                  <svg lucideEye [size]="16"></svg>
                </div>
                <div>
                  <a [routerLink]="['/suppliers', item.id]" class="font-semibold text-primary block hover:underline" (click)="$event.stopPropagation()">
                    {{ item.name }}
                  </a>
                  <span class="text-xs text-muted">GSTIN: {{ item.gstin || 'Unregistered' }} • DL: {{ item.dlNumber || '—' }}</span>
                </div>
              </div>
            }

            @case ('contactPerson') {
              <div>
                <span class="text-sm font-medium block">{{ item.contactPerson }}</span>
                <span class="text-xs text-muted">{{ item.phone }}</span>
              </div>
            }

            @case ('city') {
              <span class="text-sm text-secondary">{{ item.city }}, {{ item.state }}</span>
            }

            @case ('paymentTermsDays') {
              <span class="text-xs font-semibold px-2 py-0.5 bg-subtle rounded border-default">
                Net {{ item.paymentTermsDays }} Days
              </span>
            }

            @case ('outstandingBalance') {
              <span
                class="font-bold text-sm"
                [style.color]="(item.outstandingBalance || 0) > 0 ? 'var(--color-danger-600)' : 'var(--color-success-600)'"
              >
                {{ (item.outstandingBalance || 0) | currencyInr }}
              </span>
            }

            @case ('isActive') {
              @if (item.isActive) {
                <app-badge variant="success" size="sm" [showDot]="true">Active</app-badge>
              } @else {
                <app-badge variant="neutral" size="sm">Inactive</app-badge>
              }
            }

            @default {
              {{ item[col.key] }}
            }
          }
        </ng-template>

        <ng-template #actionTemplate let-item>
          <div class="flex items-center justify-end gap-1">
            <a
              [routerLink]="['/suppliers', item.id]"
              class="btn-icon-action"
              title="View Supplier Profile & Ledger"
            >
              <svg lucideEye [size]="15"></svg>
            </a>
            <button
              type="button"
              class="btn-icon-action"
              title="Edit Supplier"
              (click)="openEditModal(item)"
            >
              <svg lucideEdit [size]="15"></svg>
            </button>
            <button
              type="button"
              class="btn-icon-action btn-icon-action--danger"
              title="Delete Supplier"
              (click)="onConfirmDelete(item)"
            >
              <svg lucideTrash2 [size]="15"></svg>
            </button>
          </div>
        </ng-template>
      </app-data-table>

      <!-- Add/Edit Supplier Modal -->
      <app-modal
        [isOpen]="modalOpen()"
        [title]="editingSupplier() ? 'Edit Supplier' : 'Register New Supplier'"
        [subtitle]="editingSupplier() ? 'Update vendor details and credit terms' : 'Add wholesale pharmaceutical distributor details'"
        size="lg"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="suppName" class="label label-required">Distributor Company Name</label>
              <input
                id="suppName"
                type="text"
                formControlName="name"
                class="input"
                placeholder="e.g. Apollo Pharma Distributors"
              />
            </div>

            <div class="form-field">
              <label for="suppCode" class="label label-required">Supplier Code</label>
              <input
                id="suppCode"
                type="text"
                formControlName="code"
                class="input"
                placeholder="e.g. SUP-APOLLO"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="suppContact" class="label label-required">Contact Person</label>
              <input
                id="suppContact"
                type="text"
                formControlName="contactPerson"
                class="input"
                placeholder="e.g. Rajesh Sharma"
              />
            </div>

            <div class="form-field">
              <label for="suppPhone" class="label label-required">Phone Number</label>
              <input
                id="suppPhone"
                type="text"
                formControlName="phone"
                class="input"
                placeholder="+91 98230 11223"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="suppEmail" class="label label-required">Email Address</label>
              <input
                id="suppEmail"
                type="email"
                formControlName="email"
                class="input"
                placeholder="orders@apollopharma.com"
              />
            </div>

            <div class="form-field">
              <label for="suppGstin" class="label">GSTIN (India)</label>
              <input
                id="suppGstin"
                type="text"
                formControlName="gstin"
                class="input font-mono"
                placeholder="27AABCU9603R1ZN"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="suppDL" class="label">Drug License Number (DL)</label>
              <input
                id="suppDL"
                type="text"
                formControlName="dlNumber"
                class="input"
                placeholder="MH-MZ2-102938"
              />
            </div>

            <div class="form-field">
              <label for="suppTerms" class="label label-required">Payment Credit Terms (Days)</label>
              <select id="suppTerms" formControlName="paymentTermsDays" class="select">
                <option [value]="0">Immediate / Advance (0 Days)</option>
                <option [value]="15">Net 15 Days</option>
                <option [value]="30">Net 30 Days</option>
                <option [value]="45">Net 45 Days</option>
                <option [value]="60">Net 60 Days</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div class="form-field">
              <label for="suppCity" class="label label-required">City</label>
              <input id="suppCity" type="text" formControlName="city" class="input" placeholder="Pune" />
            </div>

            <div class="form-field">
              <label for="suppState" class="label label-required">State</label>
              <input id="suppState" type="text" formControlName="state" class="input" placeholder="Maharashtra" />
            </div>

            <div class="form-field">
              <label for="suppPin" class="label">Pincode</label>
              <input id="suppPin" type="text" formControlName="pincode" class="input" placeholder="411001" />
            </div>
          </div>

          <div class="form-field">
            <label for="suppAddress" class="label">Physical Address</label>
            <input id="suppAddress" type="text" formControlName="address" class="input" placeholder="Plot 42, MIDC Bhosari" />
          </div>

          <div class="form-field pt-2">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                formControlName="isActive"
                class="rounded border-default text-brand-600 h-4 w-4"
              />
              <span class="text-sm font-semibold text-primary">Active Supplier</span>
            </label>
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid || facade.loading()"
            (click)="onSaveSupplier()"
          >
            Save Supplier
          </button>
        </div>
      </app-modal>

      <!-- Delete Confirm Dialog -->
      <app-confirm-dialog
        [isOpen]="deleteModalOpen()"
        title="Delete Supplier"
        [message]="'Are you sure you want to remove supplier ' + (selectedSupplier()?.name || '') + '?'"
        confirmText="Delete"
        type="danger"
        (confirm)="onDeleteConfirmed()"
        (cancel)="deleteModalOpen.set(false)"
      />
    </div>
  `,
  styles: [`
    .supplier-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .supplier-icon-box {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background-color: var(--status-info-bg);
      color: var(--color-brand-600);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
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
      text-decoration: none;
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

    .p-4 { padding: 1rem; }
    .pt-2 { padding-top: 0.5rem; }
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
    .font-medium { font-weight: 500; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .border-default { border: 1px solid var(--border-default); }
    .rounded { border-radius: var(--radius-sm); }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .hover\\:underline:hover { text-decoration: underline; }
  `],
})
export class SupplierListPage {
  protected readonly facade = inject(SupplierFacade);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly LucideTruckIcon = LucideTruck;
  protected readonly LucideCreditCardIcon = LucideCreditCard;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Suppliers', route: '/suppliers' },
  ];

  protected readonly modalOpen = signal(false);
  protected readonly deleteModalOpen = signal(false);
  protected readonly editingSupplier = signal<Supplier | null>(null);
  protected readonly selectedSupplier = signal<Supplier | null>(null);

  protected readonly stats = computed(() => this.facade.stats());
  protected readonly filteredSuppliers = computed(() => this.facade.filteredSuppliers());

  protected readonly columns: ColumnDef<Supplier>[] = [
    { key: 'name', label: 'Distributor / Supplier Name', sortable: true, width: '28%' },
    { key: 'contactPerson', label: 'Contact Person & Phone', sortable: true, width: '20%' },
    { key: 'city', label: 'Location', sortable: true, width: '15%' },
    { key: 'paymentTermsDays', label: 'Credit Terms', sortable: true, width: '12%' },
    { key: 'outstandingBalance', label: 'Outstanding Balance', sortable: true, align: 'right', width: '15%' },
    { key: 'isActive', label: 'Status', sortable: true, width: '10%' },
  ];

  protected readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    code: ['', [Validators.required]],
    contactPerson: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    address: [''],
    city: ['Pune', [Validators.required]],
    state: ['Maharashtra', [Validators.required]],
    pincode: ['411001'],
    gstin: [''],
    dlNumber: [''],
    panNumber: [''],
    paymentTermsDays: [30, [Validators.required]],
    isActive: [true],
  });

  onStatusFilter(e: Event): void {
    this.facade.filterStatus.set((e.target as HTMLSelectElement).value as any);
  }

  onViewSupplier(supplier: Supplier): void {
    this.router.navigate(['/suppliers', supplier.id]);
  }

  openCreateModal(): void {
    this.editingSupplier.set(null);
    this.form.reset({
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
      paymentTermsDays: 30,
      isActive: true,
    });
    this.modalOpen.set(true);
  }

  openEditModal(supplier: Supplier): void {
    this.editingSupplier.set(supplier);
    this.form.patchValue({
      name: supplier.name,
      code: supplier.code,
      contactPerson: supplier.contactPerson,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      city: supplier.city,
      state: supplier.state,
      pincode: supplier.pincode,
      gstin: supplier.gstin,
      dlNumber: supplier.dlNumber,
      panNumber: supplier.panNumber,
      paymentTermsDays: supplier.paymentTermsDays,
      isActive: supplier.isActive,
    });
    this.modalOpen.set(true);
  }

  onSaveSupplier(): void {
    if (this.form.invalid) return;
    const val = this.form.value;
    const editing = this.editingSupplier();

    this.facade.saveSupplier(
      {
        ...val,
        id: editing ? editing.id : undefined,
        paymentTermsDays: Number(val.paymentTermsDays),
        outstandingBalance: editing ? editing.outstandingBalance : 0,
      },
      () => this.modalOpen.set(false)
    );
  }

  onConfirmDelete(supplier: Supplier): void {
    this.selectedSupplier.set(supplier);
    this.deleteModalOpen.set(true);
  }

  onDeleteConfirmed(): void {
    const s = this.selectedSupplier();
    if (s) {
      this.facade.deleteSupplier(s.id, s.name);
      this.deleteModalOpen.set(false);
      this.selectedSupplier.set(null);
    }
  }
}
