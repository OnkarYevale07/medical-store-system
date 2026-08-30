import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../core/models/purchase.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private readonly db = inject(MockDatabaseService);

  getPurchases(): Observable<PurchaseOrder[]> {
    return of(this.db.purchases());
  }

  getPurchaseById(id: number): Observable<PurchaseOrder | undefined> {
    return of(this.db.purchases().find(p => p.id === id));
  }

  savePurchase(po: Omit<PurchaseOrder, 'id' | 'createdAt'> & { id?: number }): Observable<PurchaseOrder> {
    return this.db.savePurchase(po);
  }

  updateStatus(id: number, status: PurchaseOrderStatus): Observable<PurchaseOrder> {
    return this.db.updatePurchaseStatus(id, status);
  }

  receivePurchase(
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
    }>
  ): Observable<PurchaseOrder> {
    return this.db.receivePurchase(poId, receivedBatches);
  }
}
