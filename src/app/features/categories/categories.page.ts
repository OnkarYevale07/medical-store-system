import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  LucidePlus,
  LucideTags,
  LucideEdit,
  LucideTrash2,
  LucidePill,
} from '@lucide/angular';

import { MedicineFacade } from '../medicines/services/medicine.facade';
import { Category } from '../../core/models/medicine.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { DataTableComponent, ColumnDef } from '../../shared/components/data-table/data-table.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucidePlus,
    LucideTags,
    LucideEdit,
    LucideTrash2,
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
          <h1 class="page-title">Medicine Categories</h1>
          <p class="page-subtitle">Organize and group pharmaceuticals into therapeutic classifications.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openCreateModal()">
          <svg lucidePlus [size]="16"></svg>
          Add Category
        </button>
      </div>

      <div class="card p-4 mb-4">
        <div class="max-w-md">
          <app-search-input
            placeholder="Search categories by name or code..."
            (searchChange)="searchTerm.set($event)"
          />
        </div>
      </div>

      <app-data-table
        [columns]="columns"
        [data]="filteredCategories()"
        emptyTitle="No categories found"
        emptyDescription="Create a category to begin organizing your medicines."
      >
        <ng-template #cellTemplate let-item let-col="column">
          @switch (col.key) {
            @case ('name') {
              <div class="flex items-center gap-3">
                <div class="cat-icon-box">
                  <svg lucideTags [size]="16"></svg>
                </div>
                <div>
                  <span class="font-semibold text-primary block">{{ item.name }}</span>
                  <span class="text-xs text-muted">{{ item.description }}</span>
                </div>
              </div>
            }
            @case ('code') {
              <span class="font-mono text-xs font-semibold px-2 py-1 bg-subtle rounded border-default">
                {{ item.code }}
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
            <button type="button" class="btn-icon-action" title="Edit Category" (click)="openEditModal(item)">
              <svg lucideEdit [size]="15"></svg>
            </button>
            <button
              type="button"
              class="btn-icon-action btn-icon-action--danger"
              title="Delete Category"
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
        [title]="editingCategory() ? 'Edit Category' : 'Create Category'"
        [subtitle]="editingCategory() ? 'Update category classification and code' : 'Add a new therapeutic category'"
        (close)="modalOpen.set(false)"
      >
        <form [formGroup]="form" class="flex flex-col gap-4">
          <div class="form-field">
            <label for="catName" class="label label-required">Category Name</label>
            <input
              id="catName"
              type="text"
              formControlName="name"
              class="input"
              placeholder="e.g. Antibiotics & Anti-infectives"
            />
          </div>

          <div class="form-field">
            <label for="catCode" class="label label-required">Category Code</label>
            <input
              id="catCode"
              type="text"
              formControlName="code"
              class="input"
              placeholder="e.g. ANTIBIOTIC"
            />
          </div>

          <div class="form-field">
            <label for="catDesc" class="label">Description</label>
            <textarea
              id="catDesc"
              formControlName="description"
              class="input"
              rows="2"
              placeholder="Brief description of the therapeutic category"
            ></textarea>
          </div>

          <div class="form-field pt-2">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                formControlName="isActive"
                class="rounded border-default text-brand-600 h-4 w-4"
              />
              <span class="text-sm font-semibold text-primary">Active Category</span>
            </label>
          </div>
        </form>

        <div modal-footer class="flex items-center justify-end gap-2 w-full">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid"
            (click)="onSaveCategory()"
          >
            Save Category
          </button>
        </div>
      </app-modal>

      <!-- Delete Confirm Dialog -->
      <app-confirm-dialog
        [isOpen]="deleteModalOpen()"
        title="Delete Category"
        [message]="'Are you sure you want to delete category ' + (selectedCategory()?.name || '') + '?'"
        confirmText="Delete"
        type="danger"
        (confirm)="onDeleteConfirmed()"
        (cancel)="deleteModalOpen.set(false)"
      />
    </div>
  `,
  styles: [`
    .cat-icon-box {
      width: 32px;
      height: 32px;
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
    .text-primary { color: var(--text-primary); }
    .font-semibold { font-weight: 600; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-end { justify-content: flex-end; }
    .rounded { border-radius: var(--radius-sm); }
    .border-default { border: 1px solid var(--border-default); }
  `],
})
export class CategoriesPage {
  protected readonly facade = inject(MedicineFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Medicines', route: '/medicines' },
    { label: 'Categories' },
  ];

  protected readonly searchTerm = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly deleteModalOpen = signal(false);
  protected readonly editingCategory = signal<Category | null>(null);
  protected readonly selectedCategory = signal<Category | null>(null);

  protected readonly categories = computed(() => this.facade.categories());

  protected readonly filteredCategories = computed(() => {
    const list = this.categories();
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return list;
    return list.filter(c => c.name.toLowerCase().includes(term) || c.code.toLowerCase().includes(term));
  });

  protected readonly columns: ColumnDef<Category>[] = [
    { key: 'name', label: 'Category Name', sortable: true, width: '40%' },
    { key: 'code', label: 'Code', sortable: true, width: '20%' },
    { key: 'medicineCount', label: 'Medicines', sortable: true, width: '20%' },
    { key: 'isActive', label: 'Status', sortable: true, width: '10%' },
  ];

  protected readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    code: ['', [Validators.required]],
    description: [''],
    isActive: [true],
  });

  openCreateModal(): void {
    this.editingCategory.set(null);
    this.form.reset({ isActive: true });
    this.modalOpen.set(true);
  }

  openEditModal(category: Category): void {
    this.editingCategory.set(category);
    this.form.patchValue({
      name: category.name,
      code: category.code,
      description: category.description,
      isActive: category.isActive,
    });
    this.modalOpen.set(true);
  }

  onSaveCategory(): void {
    if (this.form.invalid) return;
    const val = this.form.value;
    const editing = this.editingCategory();

    this.facade.saveCategory(
      { ...val, id: editing ? editing.id : undefined },
      () => this.modalOpen.set(false)
    );
  }

  onConfirmDelete(cat: Category): void {
    this.selectedCategory.set(cat);
    this.deleteModalOpen.set(true);
  }

  onDeleteConfirmed(): void {
    const cat = this.selectedCategory();
    if (cat) {
      this.facade.deleteCategory(cat.id, cat.name);
      this.deleteModalOpen.set(false);
      this.selectedCategory.set(null);
    }
  }
}
