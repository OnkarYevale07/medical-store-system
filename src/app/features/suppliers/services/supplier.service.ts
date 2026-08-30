import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Supplier, SupplierPayment } from '../../../core/models/supplier.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private readonly db = inject(MockDatabaseService);

  getSuppliers(): Observable<Supplier[]> {
    return of(this.db.suppliers());
  }

  getSupplierById(id: number): Observable<Supplier | undefined> {
    return of(this.db.suppliers().find(s => s.id === id));
  }

  saveSupplier(supplier: Omit<Supplier, 'id' | 'createdAt'> & { id?: number }): Observable<Supplier> {
    return this.db.saveSupplier(supplier);
  }

  deleteSupplier(id: number): Observable<boolean> {
    return this.db.deleteSupplier(id);
  }

  getSupplierPayments(): Observable<SupplierPayment[]> {
    return of(this.db.supplierPayments());
  }

  saveSupplierPayment(payment: Omit<SupplierPayment, 'id'>): Observable<SupplierPayment> {
    return this.db.saveSupplierPayment(payment);
  }
}
