import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../core/models/purchase.model';
import { APP_ROUTES } from '../../../core/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class PurchaseFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly searchTerm = signal('');
  readonly filterStatus = signal<PurchaseOrderStatus | 'all'>('all');

  readonly purchases = computed(() => this.db.purchases());
  readonly suppliers = computed(() => this.db.suppliers());
  readonly medicines = computed(() => this.db.enrichedMedicines());

  readonly filteredPurchases = computed(() => {
    const list = this.purchases();
    const term = this.searchTerm().toLowerCase().trim();
    const status = this.filterStatus();

    return list.filter(po => {
      if (status !== 'all' && po.status !== status) return false;
      if (term) {
        return (
          po.poNumber.toLowerCase().includes(term) ||
          po.supplierName.toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  readonly stats = computed(() => {
    const list = this.purchases();
    const totalOrders = list.length;
    const pendingArrival = list.filter(p => p.status === 'Pending Approval' || p.status === 'Approved').length;
    const receivedCount = list.filter(p => p.status === 'Received').length;
    const totalPurchasedValue = list.filter(p => p.status === 'Received').reduce((sum, p) => sum + p.grandTotal, 0);

    return {
      totalOrders,
      pendingArrival,
      receivedCount,
      totalPurchasedValue,
    };
  });

  getPurchaseById(id: number): PurchaseOrder | undefined {
    return this.purchases().find(p => p.id === id);
  }

  savePurchase(poData: Omit<PurchaseOrder, 'id' | 'createdAt'> & { id?: number }): void {
    this.loading.set(true);
    this.db.savePurchase(poData).subscribe({
      next: (saved) => {
        this.loading.set(false);
        this.toast.success('Purchase Order Created', `PO ${saved.poNumber} generated successfully.`);
        this.router.navigate([APP_ROUTES.PURCHASES]);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Failed to create PO', err.message);
      }
    });
  }

  updateStatus(id: number, status: PurchaseOrderStatus): void {
    this.loading.set(true);
    this.db.updatePurchaseStatus(id, status).subscribe({
      next: (updated) => {
        this.loading.set(false);
        this.toast.success('Status Updated', `PO ${updated.poNumber} status marked as ${status}.`);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Status update failed', err.message);
      }
    });
  }

  receiveStock(
    poId: number,
    receivedBatches: Array<{
      medicineId: number;
      batchNumber: string;
      manufactureDate: string;
      expiryDate: string;
      quantity: number;
      purchasePrice: number;
      mrp: number;
      salePrice: number;
      rackLocation?: string;
    }>,
    callback?: () => void
  ): void {
    this.loading.set(true);
    this.db.receivePurchase(poId, receivedBatches).subscribe({
      next: (po) => {
        this.loading.set(false);
        this.toast.success(
          'Stock Inwarded & Batches Generated',
          `PO ${po.poNumber} received. ${receivedBatches.length} batches created in inventory!`
        );
        if (callback) callback();
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Failed to receive stock', err.message);
      }
    });
  }
}
