import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Customer, Prescription } from '../../../core/models/customer.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly db = inject(MockDatabaseService);

  getCustomers(): Observable<Customer[]> {
    return of(this.db.customers());
  }

  getCustomerById(id: number): Observable<Customer | undefined> {
    return of(this.db.customers().find(c => c.id === id));
  }

  saveCustomer(customer: Partial<Customer> & { name: string; phone: string }): Observable<Customer> {
    return this.db.saveCustomer(customer);
  }

  savePrescription(rx: Omit<Prescription, 'id' | 'createdAt'>): Observable<Prescription> {
    return this.db.savePrescription(rx);
  }

  updatePrescriptionStatus(
    customerId: number,
    rxId: number,
    status: 'Approved' | 'Rejected',
    notes?: string
  ): Observable<Prescription> {
    return this.db.updatePrescriptionStatus(customerId, rxId, status, notes);
  }
}
