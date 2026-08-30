import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Medicine, MedicineFilter, Category, Manufacturer } from '../../../core/models/medicine.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { APP_ROUTES } from '../../../core/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class MedicineFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  // ─── State Signals ────────────────────────────────────────────────────────
  readonly loading = signal(false);
  readonly filter = signal<MedicineFilter>({
    searchTerm: '',
    stockStatus: 'all',
  });

  // ─── Public Computed Views ────────────────────────────────────────────────
  readonly medicines = computed(() => this.db.enrichedMedicines());
  readonly categories = computed(() => this.db.enrichedCategories());
  readonly manufacturers = computed(() => this.db.enrichedManufacturers());
  readonly batches = computed(() => this.db.enrichedBatches());

  /**
   * Filtered list of medicines based on search term, category, manufacturer, and stock status.
   */
  readonly filteredMedicines = computed(() => {
    const list = this.medicines();
    const f = this.filter();
    const term = (f.searchTerm || '').toLowerCase().trim();

    return list.filter(med => {
      // Search term matching (Name, Brand, Generic Name, Code, Composition)
      if (term) {
        const matchesName = med.name.toLowerCase().includes(term);
        const matchesBrand = med.brandName.toLowerCase().includes(term);
        const matchesGeneric = med.genericName.toLowerCase().includes(term);
        const matchesCode = med.code.toLowerCase().includes(term);
        const matchesComp = (med.composition || '').toLowerCase().includes(term);

        if (!matchesName && !matchesBrand && !matchesGeneric && !matchesCode && !matchesComp) {
          return false;
        }
      }

      // Category filter
      if (f.categoryId && med.categoryId !== f.categoryId) {
        return false;
      }

      // Manufacturer filter
      if (f.manufacturerId && med.manufacturerId !== f.manufacturerId) {
        return false;
      }

      // Dosage form filter
      if (f.dosageForm && med.dosageForm !== f.dosageForm) {
        return false;
      }

      // Schedule filter
      if (f.scheduleType && f.scheduleType !== 'None' && med.scheduleType !== f.scheduleType) {
        return false;
      }

      // Prescription required filter
      if (f.requiresPrescription !== undefined && med.requiresPrescription !== f.requiresPrescription) {
        return false;
      }

      // Stock status filter
      if (f.stockStatus && f.stockStatus !== 'all') {
        const stock = med.totalStock ?? 0;
        if (f.stockStatus === 'outOfStock' && stock > 0) return false;
        if (f.stockStatus === 'lowStock' && (stock === 0 || stock > med.minStockLevel)) return false;
        if (f.stockStatus === 'inStock' && stock === 0) return false;
      }

      return true;
    });
  });

  /**
   * KPI Statistics for the catalog header
   */
  readonly stats = computed(() => {
    const all = this.medicines();
    const totalCount = all.length;
    const lowStockCount = all.filter(m => (m.totalStock ?? 0) > 0 && (m.totalStock ?? 0) <= m.minStockLevel).length;
    const outOfStockCount = all.filter(m => (m.totalStock ?? 0) === 0).length;
    const prescriptionCount = all.filter(m => m.requiresPrescription).length;
    
    // Total catalog valuation
    const batches = this.db.batches();
    const inventoryValuation = batches.reduce((sum, b) => sum + (b.currentQuantity * b.purchasePrice), 0);

    return {
      totalCount,
      lowStockCount,
      outOfStockCount,
      prescriptionCount,
      inventoryValuation,
    };
  });

  // ─── Actions ─────────────────────────────────────────────────────────────

  setSearchTerm(term: string): void {
    this.filter.update(f => ({ ...f, searchTerm: term }));
  }

  setStockStatus(status: MedicineFilter['stockStatus']): void {
    this.filter.update(f => ({ ...f, stockStatus: status }));
  }

  setCategoryFilter(categoryId: number | undefined): void {
    this.filter.update(f => ({ ...f, categoryId }));
  }

  setManufacturerFilter(manufacturerId: number | undefined): void {
    this.filter.update(f => ({ ...f, manufacturerId }));
  }

  resetFilters(): void {
    this.filter.set({ searchTerm: '', stockStatus: 'all' });
  }

  getMedicineById(id: number): Medicine | undefined {
    return this.medicines().find(m => m.id === id);
  }

  getBatchesForMedicine(medicineId: number) {
    return this.batches().filter(b => b.medicineId === medicineId);
  }

  saveMedicine(data: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'> & { id?: number }): void {
    this.loading.set(true);
    const isEdit = !!data.id;

    this.db.saveMedicine(data).subscribe({
      next: (saved) => {
        this.loading.set(false);
        this.toast.success(
          isEdit ? 'Medicine Updated' : 'Medicine Created',
          `${saved.name} was successfully ${isEdit ? 'updated' : 'added to the catalog'}.`
        );
        this.router.navigate([APP_ROUTES.MEDICINES]);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error('Failed to save medicine', err.message);
      }
    });
  }

  deleteMedicine(id: number, name: string): void {
    this.loading.set(true);
    this.db.deleteMedicine(id).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Medicine Deleted', `${name} has been removed from catalog.`);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error('Failed to delete medicine', err.message);
      }
    });
  }

  saveCategory(data: Omit<Category, 'id'> & { id?: number }, callback?: () => void): void {
    this.db.saveCategory(data).subscribe({
      next: (saved) => {
        this.toast.success('Category Saved', `Category "${saved.name}" has been saved.`);
        if (callback) callback();
      },
      error: (err) => this.toast.error('Failed to save category', err.message),
    });
  }

  deleteCategory(id: number, name: string): void {
    this.db.deleteCategory(id).subscribe({
      next: () => this.toast.success('Category Deleted', `Category "${name}" removed.`),
      error: (err) => this.toast.error('Failed to delete category', err.message),
    });
  }

  saveManufacturer(data: Omit<Manufacturer, 'id'> & { id?: number }, callback?: () => void): void {
    this.db.saveManufacturer(data).subscribe({
      next: (saved) => {
        this.toast.success('Manufacturer Saved', `Manufacturer "${saved.name}" saved.`);
        if (callback) callback();
      },
      error: (err) => this.toast.error('Failed to save manufacturer', err.message),
    });
  }

  deleteManufacturer(id: number, name: string): void {
    this.db.deleteManufacturer(id).subscribe({
      next: () => this.toast.success('Manufacturer Deleted', `Manufacturer "${name}" removed.`),
      error: (err) => this.toast.error('Failed to delete manufacturer', err.message),
    });
  }
}
