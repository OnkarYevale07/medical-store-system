import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Medicine, MedicineFilter, Category, Manufacturer } from '../../../core/models/medicine.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

/**
 * MedicineService — Abstracted service for Medicine operations.
 *
 * Current: Communicates with MockDatabaseService.
 * Future: Swap with HttpClient REST calls to .NET Web API without altering MedicineFacade.
 */
@Injectable({ providedIn: 'root' })
export class MedicineService {
  private readonly db = inject(MockDatabaseService);

  getMedicines(): Observable<Medicine[]> {
    return new Observable(subscriber => {
      subscriber.next(this.db.enrichedMedicines());
      subscriber.complete();
    });
  }

  getMedicineById(id: number): Observable<Medicine | undefined> {
    return new Observable(subscriber => {
      const med = this.db.enrichedMedicines().find(m => m.id === id);
      subscriber.next(med);
      subscriber.complete();
    });
  }

  saveMedicine(medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'> & { id?: number }): Observable<Medicine> {
    return this.db.saveMedicine(medicine);
  }

  deleteMedicine(id: number): Observable<boolean> {
    return this.db.deleteMedicine(id);
  }

  getCategories(): Observable<Category[]> {
    return new Observable(subscriber => {
      subscriber.next(this.db.enrichedCategories());
      subscriber.complete();
    });
  }

  saveCategory(category: Omit<Category, 'id'> & { id?: number }): Observable<Category> {
    return this.db.saveCategory(category);
  }

  deleteCategory(id: number): Observable<boolean> {
    return this.db.deleteCategory(id);
  }

  getManufacturers(): Observable<Manufacturer[]> {
    return new Observable(subscriber => {
      subscriber.next(this.db.enrichedManufacturers());
      subscriber.complete();
    });
  }

  saveManufacturer(manufacturer: Omit<Manufacturer, 'id'> & { id?: number }): Observable<Manufacturer> {
    return this.db.saveManufacturer(manufacturer);
  }

  deleteManufacturer(id: number): Observable<boolean> {
    return this.db.deleteManufacturer(id);
  }
}
