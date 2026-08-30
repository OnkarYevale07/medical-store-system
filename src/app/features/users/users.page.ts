import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideUsers,
  LucidePlus,
  LucideShield,
  LucideKey,
  LucideCheckCircle,
} from '@lucide/angular';

import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../shared/components/data-table/data-table.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';

interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Pharmacist' | 'Cashier' | 'Inventory Manager';
  phone: string;
  lastLogin: string;
  isActive: boolean;
}

const INITIAL_USERS: StaffUser[] = [
  {
    id: 1,
    name: 'Onkar Yevale',
    email: 'admin@medistore.com',
    role: 'Admin',
    phone: '+91 98765 43210',
    lastLogin: '2026-08-29 18:30',
    isActive: true,
  },
  {
    id: 2,
    name: 'Atul Khude',
    email: 'pharmacist@medistore.com',
    role: 'Pharmacist',
    phone: '+91 98765 43211',
    lastLogin: '2026-08-29 17:15',
    isActive: true,
  },
  {
    id: 3,
    name: 'Ayush Khude',
    email: 'cashier@medistore.com',
    role: 'Cashier',
    phone: '+91 98765 43212',
    lastLogin: '2026-08-29 16:45',
    isActive: true,
  },
];

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucidePlus,
    BreadcrumbsComponent,
    DataTableComponent,
    BadgeComponent,
    ModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">User Accounts & Access Control</h1>
          <p class="page-subtitle">Manage pharmacy staff logins, roles, and granular security permissions.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openModal()">
          <svg lucidePlus [size]="16"></svg>
          Add Staff Member
        </button>
      </div>

      <app-data-table
        [columns]="columns"
        [data]="users()"
        emptyTitle="No staff accounts found"
        emptyDescription="Create user accounts for pharmacists and cashiers."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div>
                <span class="font-bold text-primary block">{{ item.name }}</span>
                <span class="text-xs text-muted">{{ item.email }}</span>
              </div>
            }

            @case ('role') {
              @switch (item.role) {
                @case ('Admin') {
                  <app-badge variant="purple" size="sm">Admin</app-badge>
                }
                @case ('Pharmacist') {
                  <app-badge variant="info" size="sm">Pharmacist</app-badge>
                }
                @default {
                  <app-badge variant="neutral" size="sm">Cashier</app-badge>
                }
              }
            }

            @case ('phone') {
              <span class="font-mono text-xs">{{ item.phone }}</span>
            }

            @case ('lastLogin') {
              <span class="text-xs text-secondary">{{ item.lastLogin }}</span>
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
      </app-data-table>

      <!-- Add Staff Modal -->
      <app-modal
        [isOpen]="modalOpen()"
        title="Add Pharmacy Staff Member"
        subtitle="Assign role and credentials for MediStore"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="form-field">
            <label for="userName" class="label label-required">Full Name</label>
            <input id="userName" type="text" formControlName="name" class="input" placeholder="e.g. Rahul Patil" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="userEmail" class="label label-required">Email (Login ID)</label>
              <input id="userEmail" type="email" formControlName="email" class="input" placeholder="user@medistore.com" />
            </div>

            <div class="form-field">
              <label for="userRole" class="label label-required">Assigned Role</label>
              <select id="userRole" formControlName="role" class="select">
                <option value="Pharmacist">Pharmacist</option>
                <option value="Cashier">Cashier</option>
                <option value="Inventory Manager">Inventory Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div class="form-field">
            <label for="userPhone" class="label">Mobile Number</label>
            <input id="userPhone" type="text" formControlName="phone" class="input font-mono" placeholder="+91 98765 00000" />
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid"
            (click)="onSaveUser()"
          >
            Create Staff User
          </button>
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .block { display: block; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-bold { font-weight: 700; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-end { justify-content: flex-end; }
    .w-full { width: 100%; }
  `],
})
export class UsersPage {
  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Staff & Users', route: '/users' },
  ];

  protected readonly users = signal<StaffUser[]>(INITIAL_USERS);
  protected readonly modalOpen = signal(false);

  private readonly fb = new FormBuilder();
  protected readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    role: ['Pharmacist', [Validators.required]],
    phone: [''],
  });

  protected readonly columns: ColumnDef<StaffUser>[] = [
    { key: 'name', label: 'Staff Member & Email', sortable: true, width: '30%' },
    { key: 'role', label: 'Access Role', sortable: true, width: '18%' },
    { key: 'phone', label: 'Contact Phone', sortable: true, width: '18%' },
    { key: 'lastLogin', label: 'Last Login', sortable: true, width: '18%' },
    { key: 'isActive', label: 'Status', sortable: true, width: '16%' },
  ];

  openModal(): void {
    this.form.reset({ role: 'Pharmacist' });
    this.modalOpen.set(true);
  }

  onSaveUser(): void {
    if (this.form.invalid) return;

    const val = this.form.value;
    const newUser: StaffUser = {
      id: Date.now(),
      name: val.name,
      email: val.email,
      role: val.role,
      phone: val.phone || '+91 98765 00000',
      lastLogin: 'Never',
      isActive: true,
    };

    this.users.update(list => [...list, newUser]);
    this.modalOpen.set(false);
  }
}
