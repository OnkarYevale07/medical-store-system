import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Batch, StockAdjustment, StockTransaction } from '../../../core/models/inventory.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly db = inject(MockDatabaseService);

  getBatches(): Observable<Batch[]> {
    return of(this.db.enrichedBatches());
  }

  saveBatch(batch: Omit<Batch, 'id' | 'createdAt'> & { id?: number }): Observable<Batch> {
    return this.db.saveBatch(batch);
  }

  getAdjustments(): Observable<StockAdjustment[]> {
    return of(this.db.adjustments());
  }

  saveAdjustment(adjustment: Omit<StockAdjustment, 'id' | 'adjustmentDate'>): Observable<StockAdjustment> {
    return this.db.saveAdjustment(adjustment);
  }

  getTransactions(): Observable<StockTransaction[]> {
    return of(this.db.transactions());
  }
}
