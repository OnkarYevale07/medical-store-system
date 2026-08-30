import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Sale, SaleItem, SaleReturn } from '../../../core/models/sale.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

@Injectable({ providedIn: 'root' })
export class PosService {
  private readonly db = inject(MockDatabaseService);

  getSales(): Observable<Sale[]> {
    return of(this.db.sales());
  }

  getSaleById(id: number): Observable<Sale | undefined> {
    return of(this.db.sales().find(s => s.id === id));
  }

  createSale(saleData: Omit<Sale, 'id' | 'invoiceNumber' | 'createdAt' | 'isReturned'>): Observable<Sale> {
    return this.db.createSale(saleData);
  }
}
