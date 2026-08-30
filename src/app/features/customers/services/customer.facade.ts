import { Injectable, computed, inject, signal } from '@angular/core';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { Customer, Prescription } from '../../../core/models/customer.model';
import { Sale } from '../../../core/models/sale.model';

@Injectable({ providedIn: 'root' })
export class CustomerFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly searchTerm = signal('');
  readonly filterStatus = signal<'all' | 'credit' | 'loyalty'>('all');

  readonly customers = computed(() => this.db.customers());
  readonly sales = computed(() => this.db.sales());

  readonly filteredCustomers = computed(() => {
    const list = this.customers();
    const term = this.searchTerm().toLowerCase().trim();
    const filter = this.filterStatus();

    return list.filter(c => {
      if (filter === 'credit' && c.outstandingCredit <= 0) return false;
      if (filter === 'loyalty' && c.loyaltyPoints < 50) return false;
      if (term) {
        return (
          c.name.toLowerCase().includes(term) ||
          c.phone.includes(term) ||
          (c.email || '').toLowerCase().includes(term) ||
          (c.city || '').toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  readonly stats = computed(() => {
    const list = this.customers();
    const totalCustomers = list.length;
    const totalOutstandingCredit = list.reduce((sum, c) => sum + c.outstandingCredit, 0);
    const totalLoyaltyPoints = list.reduce((sum, c) => sum + c.loyaltyPoints, 0);
    const activePrescriptionCount = list.reduce((sum, c) => sum + (c.prescriptions?.filter(p => p.status === 'Approved').length || 0), 0);

    return {
      totalCustomers,
      totalOutstandingCredit,
      totalLoyaltyPoints,
      activePrescriptionCount,
    };
  });

  readonly allPrescriptions = computed(() => {
    const list: (Prescription & { customer: Customer })[] = [];
    for (const cust of this.customers()) {
      if (cust.prescriptions) {
        for (const rx of cust.prescriptions) {
          list.push({ ...rx, customer: cust });
        }
      }
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  getCustomerById(id: number): Customer | undefined {
    return this.customers().find(c => c.id === id);
  }

  getSalesForCustomer(customerId: number): Sale[] {
    return this.sales().filter(s => s.customerId === customerId);
  }

  saveCustomer(data: Partial<Customer> & { name: string; phone: string }, callback?: (c: Customer) => void): void {
    this.loading.set(true);
    this.db.saveCustomer(data).subscribe({
      next: (saved) => {
        this.loading.set(false);
        this.toast.success(
          data.id ? 'Customer Updated' : 'Customer Registered',
          `${saved.name} saved successfully.`
        );
        if (callback) callback(saved);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Failed to save customer', err.message);
      }
    });
  }

  savePrescription(rxData: Omit<Prescription, 'id' | 'createdAt'>, callback?: (rx: Prescription) => void): void {
    this.loading.set(true);
    this.db.savePrescription(rxData).subscribe({
      next: (saved) => {
        this.loading.set(false);
        this.toast.success('Prescription Uploaded', `Prescription from ${saved.doctorName} recorded for review.`);
        if (callback) callback(saved);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Failed to upload prescription', err.message);
      }
    });
  }

  updatePrescriptionStatus(
    customerId: number,
    rxId: number,
    status: 'Approved' | 'Rejected',
    notes?: string,
    callback?: () => void
  ): void {
    this.loading.set(true);
    this.db.updatePrescriptionStatus(customerId, rxId, status, notes).subscribe({
      next: (rx) => {
        this.loading.set(false);
        this.toast.success(
          status === 'Approved' ? 'Prescription Approved' : 'Prescription Rejected',
          `Rx status updated by pharmacist.`
        );
        if (callback) callback();
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Status update failed', err.message);
      }
    });
  }
}
