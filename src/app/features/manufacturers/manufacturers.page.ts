import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  LucidePlus,
  LucideFactory,
  LucideEdit,
  LucideTrash2,
  LucideGlobe,
} from '@lucide/angular';

import { MedicineFacade } from '../medicines/services/medicine.facade';
import { Manufacturer } from '../../core/models/medicine.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'app-manufacturers',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucidePlus,
    LucideFactory,
    LucideEdit,
    LucideTrash2,
    LucideGlobe,
    BreadcrumbsComponent,
    DataTableComponent,
    SearchInputComponent,
    ModalComponent,
    ConfirmDialogComponent,
    BadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Pharmaceutical Manufacturers</h1>
          <p class="page-subtitle">Manage pharmaceutical companies, distributors, and manufacturing brands.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openCreateModal()">
          <svg lucidePlus [size]="16"></svg>
          Add Manufacturer
        </button>
      </div>

      <div class="card p-4 mb-4">
        <div class="max-w-md">
          <app-search-input
            placeholder="Search manufacturers by name, code, or country..."
            (searchChange)="searchTerm.set($event)"
          />
        </div>
      </div>

      <app-data-table
        [columns]="columns"
        [data]="filteredManufacturers()"
        emptyTitle="No manufacturers found"
        emptyDescription="Add pharmaceutical manufacturers to associate with your medicines."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div class="flex items-center gap-3">
                <div class="manu-icon-box">
                  <svg lucideFactory [size]="16"></svg>
                </div>
                <div>
                  <span class="font-semibold text-primary block">{{ item.name }}</span>
                  <span class="text-xs text-muted">{{ item.contactEmail || 'No email on record' }}</span>
                </div>
              </div>
            }
            @case ('code') {
              <span class="font-mono text-xs font-semibold px-2 py-1 bg-subtle rounded border-default">
                {{ item.code }}
              </span>
            }
            @case ('country') {
              <span class="flex items-center gap-1.5 text-sm text-secondary">
                <svg lucideGlobe [size]="13" class="text-muted"></svg>
                {{ item.country }}
              </span>
            }
            @case ('medicineCount') {
              <app-badge variant="info" size="sm">
                {{ item.medicineCount || 0 }} Medicines
              </app-badge>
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
            <button type="button" class="btn-icon-action" title="Edit Manufacturer" (click)="openEditModal(item)">
              <svg lucideEdit [size]="15"></svg>
            </button>
            <button
              type="button"
              class="btn-icon-action btn-icon-action--danger"
              title="Delete Manufacturer"
              (click)="onConfirmDelete(item)"
            >
              <svg lucideTrash2 [size]="15"></svg>
            </button>
          </div>
        </ng-template>
      </app-data-table>

      <!-- Create / Edit Modal -->
      <app-modal
        [isOpen]="modalOpen()"
        [title]="editingManufacturer() ? 'Edit Manufacturer' : 'Create Manufacturer'"
        [subtitle]="editingManufacturer() ? 'Update company information' : 'Add a new pharmaceutical manufacturer'"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="form-field">
            <label for="manuName" class="label label-required">Manufacturer Company Name</label>
            <input
              id="manuName"
              type="text"
              formControlName="name"
              class="input"
              placeholder="e.g. Cipla Ltd., Sun Pharma"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="manuCode" class="label label-required">Short Code</label>
              <input
                id="manuCode"
                type="text"
                formControlName="code"
                class="input"
                placeholder="e.g. CIPLA"
              />
            </div>

            <div class="form-field">
              <label for="manuCountry" class="label label-required">Country of Origin</label>
              <input
                id="manuCountry"
                type="text"
                formControlName="country"
                class="input"
                placeholder="e.g. India"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="form-field">
              <label for="manuEmail" class="label">Contact Email</label>
              <input
                id="manuEmail"
                type="email"
                formControlName="contactEmail"
                class="input"
                placeholder="contact@pharma.com"
              />
            </div>

            <div class="form-field">
              <label for="manuPhone" class="label">Contact Phone</label>
              <input
                id="manuPhone"
                type="text"
                formControlName="contactPhone"
                class="input"
                placeholder="+91 22 2482 6000"
              />
            </div>
          </div>

          <div class="form-field pt-2">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                formControlName="isActive"
                class="rounded border-default text-brand-600 h-4 w-4"
              />
              <span class="text-sm font-semibold text-primary">Active Manufacturer</span>
            </label>
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid"
            (click)="onSaveManufacturer()"
          >
            Save Manufacturer
          </button>
        </div>
      </app-modal>

      <!-- Delete Confirm Dialog -->
      <app-confirm-dialog
        [isOpen]="deleteModalOpen()"
        title="Delete Manufacturer"
        [message]="'Are you sure you want to delete ' + (selectedManufacturer()?.name || '') + '?'"
        confirmText="Delete"
        type="danger"
        (confirm)="onDeleteConfirmed()"
        (cancel)="deleteModalOpen.set(false)"
      />
    </div>
  `,
  styles: [`
    .manu-icon-box {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background-color: rgba(139, 92, 246, 0.12);
      color: #7c3aed;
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
    .mb-4 { margin-bottom: 1rem; }
    .pt-2 { padding-top: 0.5rem; }
    .max-w-md { max-width: 28rem; }
    .block { display: block; }
    .bg-subtle { background-color: var(--bg-subtle); }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-semibold { font-weight: 600; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gap-1 { gap: 0.25rem; }
    .gap-1\\.5 { gap: 0.375rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-end { justify-content: flex-end; }
    .rounded { border-radius: var(--radius-sm); }
    .border-default { border: 1px solid var(--border-default); }
  `],
})
export class ManufacturersPage {
  protected readonly facade = inject(MedicineFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Medicines', route: '/medicines' },
    { label: 'Manufacturers' },
  ];

  protected readonly searchTerm = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly deleteModalOpen = signal(false);
  protected readonly editingManufacturer = signal<Manufacturer | null>(null);
  protected readonly selectedManufacturer = signal<Manufacturer | null>(null);

  protected readonly manufacturers = computed(() => this.facade.manufacturers());

  protected readonly filteredManufacturers = computed(() => {
    const list = this.manufacturers();
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return list;
    return list.filter(m =>
      m.name.toLowerCase().includes(term) ||
      m.code.toLowerCase().includes(term) ||
      m.country.toLowerCase().includes(term)
    );
  });

  protected readonly columns: ColumnDef<Manufacturer>[] = [
    { key: 'name', label: 'Manufacturer Name', sortable: true, width: '35%' },
    { key: 'code', label: 'Code', sortable: true, width: '15%' },
    { key: 'country', label: 'Country', sortable: true, width: '20%' },
    { key: 'medicineCount', label: 'Medicines', sortable: true, width: '15%' },
    { key: 'isActive', label: 'Status', sortable: true, width: '10%' },
  ];

  protected readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    code: ['', [Validators.required]],
    country: ['India', [Validators.required]],
    contactEmail: ['', [Validators.email]],
    contactPhone: [''],
    isActive: [true],
  });

  openCreateModal(): void {
    this.editingManufacturer.set(null);
    this.form.reset({ country: 'India', isActive: true });
    this.modalOpen.set(true);
  }

  openEditModal(manu: Manufacturer): void {
    this.editingManufacturer.set(manu);
    this.form.patchValue({
      name: manu.name,
      code: manu.code,
      country: manu.country,
      contactEmail: manu.contactEmail,
      contactPhone: manu.contactPhone,
      isActive: manu.isActive,
    });
    this.modalOpen.set(true);
  }

  onSaveManufacturer(): void {
    if (this.form.invalid) return;
    const val = this.form.value;
    const editing = this.editingManufacturer();

    this.facade.saveManufacturer(
      { ...val, id: editing ? editing.id : undefined },
      () => this.modalOpen.set(false)
    );
  }

  onConfirmDelete(manu: Manufacturer): void {
    this.selectedManufacturer.set(manu);
    this.deleteModalOpen.set(true);
  }

  onDeleteConfirmed(): void {
    const manu = this.selectedManufacturer();
    if (manu) {
      this.facade.deleteManufacturer(manu.id, manu.name);
      this.deleteModalOpen.set(false);
      this.selectedManufacturer.set(null);
    }
  }
}
