import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideUsers,
  LucidePlus,
  LucideEye,
  LucideAward,
  LucideCreditCard,
  LucideFileCheck,
} from '@lucide/angular';

import { CustomerFacade } from '../../services/customer.facade';
import { Customer } from '../../../../core/models/customer.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { phoneValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucidePlus,
    LucideEye,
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
          <h1 class="page-title">Customers & Patient Profiles</h1>
          <p class="page-subtitle">Track customer history, chronic medication profiles, prescriptions, loyalty rewards, and credit.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openCreateModal()">
          <svg lucidePlus [size]="16"></svg>
          Register Customer
        </button>
      </div>

      <!-- KPI Stats -->
      <div class="customer-stats-grid">
        <app-stat-card
          title="Total Registered"
          [value]="stats().totalCustomers"
          subtitle="Active patient accounts"
          [icon]="LucideUsersIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
          [clickable]="true"
          (click)="facade.filterStatus.set('all')"
        />
        <app-stat-card
          title="Outstanding Credit"
          [value]="stats().totalOutstandingCredit | currencyInr"
          subtitle="Pending customer dues"
          [icon]="LucideCreditCardIcon"
          iconBg="rgba(239, 68, 68, 0.12)"
          iconColor="var(--color-danger-600)"
          [clickable]="true"
          (click)="facade.filterStatus.set('credit')"
        />
        <app-stat-card
          title="Total Loyalty Points"
          [value]="stats().totalLoyaltyPoints"
          subtitle="Reward program pool"
          [icon]="LucideAwardIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
          [clickable]="true"
          (click)="facade.filterStatus.set('loyalty')"
        />
        <app-stat-card
          title="Active Prescriptions"
          [value]="stats().activePrescriptionCount"
          subtitle="Verified doctor Rx records"
          [icon]="LucideFileCheckIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
        />
      </div>

      <!-- Search & Filters -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'all'"
              (click)="facade.filterStatus.set('all')"
            >
              All Patients ({{ stats().totalCustomers }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'credit'"
              (click)="facade.filterStatus.set('credit')"
            >
              Has Outstanding Dues
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="facade.filterStatus() === 'loyalty'"
              (click)="facade.filterStatus.set('loyalty')"
            >
              Loyalty VIPs (>50 Pts)
            </button>
          </div>
        </div>

        <div class="pt-3 max-w-md">
          <app-search-input
            placeholder="Search by patient name, phone (+91), email, city..."
            (searchChange)="facade.searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- Customers Data Table -->
      <app-data-table
        [columns]="columns"
        [data]="filteredCustomers()"
        [loading]="facade.loading()"
        emptyTitle="No customers found"
        emptyDescription="Register a customer or start billing from the POS counter."
        (rowClick)="onViewCustomer($event)"
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div class="flex items-center gap-2">
                <div>
                  <a [routerLink]="['/customers', item.id]" class="font-bold text-primary hover:underline" (click)="$event.stopPropagation()">
                    {{ item.name }}
                  </a>
                  <span class="text-xs text-muted block">{{ item.gender || 'Patient' }} • {{ item.city }}</span>
                </div>
              </div>
            }

            @case ('phone') {
              <span class="font-mono text-sm font-medium">{{ item.phone }}</span>
            }

            @case ('loyaltyPoints') {
              <span class="badge-points">
                ⭐ {{ item.loyaltyPoints }} Pts
              </span>
            }

            @case ('outstandingCredit') {
              @if (item.outstandingCredit > 0) {
                <span class="font-bold text-danger text-sm">{{ item.outstandingCredit | currencyInr }}</span>
              } @else {
                <span class="text-muted text-xs">No Dues</span>
              }
            }

            @case ('totalSpent') {
              <span class="font-bold text-sm text-primary">{{ item.totalSpent | currencyInr }}</span>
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
              [routerLink]="['/customers', item.id]"
              class="btn-icon-action"
              title="View Customer 360"
            >
              <svg lucideEye [size]="15"></svg>
            </a>
          </div>
        </ng-template>
      </app-data-table>

      <!-- Create / Edit Customer Modal -->
      <app-modal
        [isOpen]="modalOpen()"
        title="Register New Patient / Customer"
        subtitle="Record contact details, chronic conditions, and address"
        size="lg"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="custName" class="label label-required">Full Patient Name</label>
              <input id="custName" type="text" formControlName="name" class="input" placeholder="e.g. Ramesh Kulkarni" />
            </div>

            <div class="form-field">
              <label for="custPhone" class="label label-required">Mobile Number</label>
              <input id="custPhone" type="text" formControlName="phone" class="input font-mono" placeholder="9876543210" />
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div class="form-field">
              <label for="custEmail" class="label">Email Address</label>
              <input id="custEmail" type="email" formControlName="email" class="input" placeholder="patient@example.com" />
            </div>

            <div class="form-field">
              <label for="custGender" class="label">Gender</label>
              <select id="custGender" formControlName="gender" class="select">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div class="form-field">
              <label for="custCity" class="label">City</label>
              <input id="custCity" type="text" formControlName="city" class="input" placeholder="Pune" />
            </div>
          </div>

          <div class="form-field">
            <label for="custAddress" class="label">Address / Landmark</label>
            <input id="custAddress" type="text" formControlName="address" class="input" placeholder="Flat / Building, Area..." />
          </div>

          <div class="form-field">
            <label for="custAllergies" class="label">Drug Allergies / Chronic Notes</label>
            <input id="custAllergies" type="text" formControlName="allergiesStr" class="input" placeholder="e.g. Penicillin Allergy, Diabetic, Hypertensive..." />
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid || facade.loading()"
            (click)="onSaveCustomer()"
          >
            Save Patient Profile
          </button>
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .customer-stats-grid {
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

    .badge-points {
      display: inline-flex;
      align-items: center;
      padding: 0.2rem 0.5rem;
      border-radius: var(--radius-sm);
      font-size: 0.75rem;
      font-weight: 700;
      background-color: rgba(245, 158, 11, 0.12);
      color: var(--color-warning-700);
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

    .p-4 { padding: 1rem; }
    .pt-3 { padding-top: 0.75rem; }
    .pb-3 { padding-bottom: 0.75rem; }
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .block { display: block; }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--text-primary); }
    .text-danger { color: var(--color-danger-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .w-full { width: 100%; }
    .hover\\:underline:hover { text-decoration: underline; }
  `],
})
export class CustomerListPage {
  protected readonly facade = inject(CustomerFacade);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly LucideUsersIcon = LucideUsers;
  protected readonly LucideCreditCardIcon = LucideCreditCard;
  protected readonly LucideAwardIcon = LucideAward;
  protected readonly LucideFileCheckIcon = LucideFileCheck;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Customers', route: '/customers' },
  ];

  protected readonly modalOpen = signal(false);

  protected readonly stats = computed(() => this.facade.stats());
  protected readonly filteredCustomers = computed(() => this.facade.filteredCustomers());

  protected readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    phone: ['', [Validators.required, phoneValidator()]],
    email: ['', [Validators.email]],
    gender: ['Male'],
    city: ['Pune'],
    address: [''],
    allergiesStr: [''],
  });

  protected readonly columns: ColumnDef<Customer>[] = [
    { key: 'name', label: 'Patient Name & Location', sortable: true, width: '25%' },
    { key: 'phone', label: 'Contact Number', sortable: true, width: '18%' },
    { key: 'loyaltyPoints', label: 'Loyalty Rewards', sortable: true, width: '15%' },
    { key: 'outstandingCredit', label: 'Credit Balance', sortable: true, width: '14%' },
    { key: 'totalSpent', label: 'Lifetime Spent', sortable: true, align: 'right', width: '14%' },
    { key: 'isActive', label: 'Status', sortable: true, width: '14%' },
  ];

  openCreateModal(): void {
    this.form.reset({ gender: 'Male', city: 'Pune' });
    this.modalOpen.set(true);
  }

  onSaveCustomer(): void {
    if (this.form.invalid) return;

    const val = this.form.value;
    const allergies = val.allergiesStr
      ? val.allergiesStr.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    this.facade.saveCustomer({
      name: val.name,
      phone: val.phone,
      email: val.email || undefined,
      gender: val.gender,
      city: val.city,
      address: val.address || undefined,
      allergies,
    }, () => {
      this.modalOpen.set(false);
    });
  }

  onViewCustomer(c: Customer): void {
    this.router.navigate(['/customers', c.id]);
  }
}
