import { Injectable, computed, inject, signal } from '@angular/core';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { Supplier, SupplierPayment } from '../../../core/models/supplier.model';

@Injectable({ providedIn: 'root' })
export class SupplierFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly searchTerm = signal('');
  readonly filterStatus = signal<'all' | 'active' | 'inactive'>('all');

  readonly suppliers = computed(() => this.db.suppliers());
  readonly purchases = computed(() => this.db.purchases());
  readonly payments = computed(() => this.db.supplierPayments());

  readonly filteredSuppliers = computed(() => {
    const list = this.suppliers();
    const term = this.searchTerm().toLowerCase().trim();
    const status = this.filterStatus();

    return list.filter(s => {
      if (status === 'active' && !s.isActive) return false;
      if (status === 'inactive' && s.isActive) return false;

      if (term) {
        return (
          s.name.toLowerCase().includes(term) ||
          s.code.toLowerCase().includes(term) ||
          s.contactPerson.toLowerCase().includes(term) ||
          s.email.toLowerCase().includes(term) ||
          s.phone.toLowerCase().includes(term) ||
          (s.gstin || '').toLowerCase().includes(term) ||
          s.city.toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  readonly stats = computed(() => {
    const list = this.suppliers();
    const totalCount = list.length;
    const activeCount = list.filter(s => s.isActive).length;
    const totalPayable = list.reduce((sum, s) => sum + (s.outstandingBalance || 0), 0);

    return {
      totalCount,
      activeCount,
      totalPayable,
    };
  });

  getSupplierById(id: number): Supplier | undefined {
    return this.suppliers().find(s => s.id === id);
  }

  getPurchasesForSupplier(supplierId: number) {
    return this.purchases().filter(p => p.supplierId === supplierId);
  }

  getPaymentsForSupplier(supplierId: number) {
    return this.payments().filter(p => p.supplierId === supplierId);
  }

  saveSupplier(data: Omit<Supplier, 'id' | 'createdAt'> & { id?: number }, callback?: () => void): void {
    this.loading.set(true);
    const isEdit = !!data.id;

    this.db.saveSupplier(data).subscribe({
      next: (saved) => {
        this.loading.set(false);
        this.toast.success(
          isEdit ? 'Supplier Updated' : 'Supplier Added',
          `Supplier ${saved.name} was successfully ${isEdit ? 'updated' : 'registered'}.`
        );
        if (callback) callback();
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Failed to save supplier', err.message);
      }
    });
  }

  deleteSupplier(id: number, name: string): void {
    this.db.deleteSupplier(id).subscribe({
      next: () => this.toast.success('Supplier Removed', `Supplier ${name} removed.`),
      error: (err: Error) => this.toast.error('Failed to delete supplier', err.message),
    });
  }

  recordPayment(
    supplierId: number,
    amount: number,
    paymentMode: 'Bank Transfer' | 'Cheque' | 'UPI' | 'Cash',
    referenceNumber: string,
    notes?: string,
    callback?: () => void
  ): void {
    const supp = this.getSupplierById(supplierId);
    const paymentNumber = `PAY-${Date.now().toString().slice(-6)}`;

    this.db.saveSupplierPayment({
      supplierId,
      supplierName: supp?.name || 'Supplier',
      paymentNumber,
      amount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode,
      referenceNumber,
      notes,
    }).subscribe({
      next: () => {
        this.toast.success('Payment Recorded', `Payment of ₹${amount.toLocaleString('en-IN')} recorded successfully.`);
        if (callback) callback();
      },
      error: (err: Error) => this.toast.error('Failed to record payment', err.message),
    });
  }
}
