import { Injectable, computed, signal } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';

import { Category, Manufacturer, Medicine } from '../models/medicine.model';
import { Batch, StockAdjustment, StockTransaction } from '../models/inventory.model';
import { Supplier, SupplierPayment } from '../models/supplier.model';
import { PurchaseOrder, PurchaseOrderStatus } from '../models/purchase.model';
import { Sale, SaleReturn } from '../models/sale.model';
import { Customer, Prescription } from '../models/customer.model';
import { OnlineOrder } from '../models/order.model';
import { StoreSettings } from '../models/settings.model';

import { INITIAL_CATEGORIES } from './seeds/categories.seed';
import { INITIAL_MANUFACTURERS } from './seeds/manufacturers.seed';
import { INITIAL_SUPPLIERS } from './seeds/suppliers.seed';
import { INITIAL_MEDICINES } from './seeds/medicines.seed';
import { INITIAL_BATCHES } from './seeds/batches.seed';
import { INITIAL_CUSTOMERS } from './seeds/customers.seed';
import { INITIAL_SETTINGS } from './seeds/settings.seed';
import { INITIAL_SALES } from './seeds/sales.seed';
import { INITIAL_PURCHASES } from './seeds/purchases.seed';
import { INITIAL_ONLINE_ORDERS } from './seeds/orders.seed';

const STORAGE_PREFIX = 'medistore_db_';

/**
 * Central In-Memory Reactive Database
 *
 * All features read and mutate data through this service (or via their domain facades).
 * State is managed using Angular Signals and automatically mirrored to localStorage.
 */
@Injectable({ providedIn: 'root' })
export class MockDatabaseService {
  // ─── Signals ─────────────────────────────────────────────────────────────
  readonly categories = signal<Category[]>(this.load('categories', INITIAL_CATEGORIES));
  readonly manufacturers = signal<Manufacturer[]>(this.load('manufacturers', INITIAL_MANUFACTURERS));
  readonly suppliers = signal<Supplier[]>(this.load('suppliers', INITIAL_SUPPLIERS));
  readonly medicines = signal<Medicine[]>(this.load('medicines', INITIAL_MEDICINES));
  readonly batches = signal<Batch[]>(this.load('batches', INITIAL_BATCHES));
  readonly customers = signal<Customer[]>(this.load('customers', INITIAL_CUSTOMERS));
  readonly sales = signal<Sale[]>(this.load('sales', INITIAL_SALES));
  readonly purchases = signal<PurchaseOrder[]>(this.load('purchases', INITIAL_PURCHASES));
  readonly onlineOrders = signal<OnlineOrder[]>(this.load('orders', INITIAL_ONLINE_ORDERS));
  readonly adjustments = signal<StockAdjustment[]>(this.load('adjustments', []));
  readonly transactions = signal<StockTransaction[]>(this.load('transactions', []));
  readonly returns = signal<SaleReturn[]>(this.load('returns', []));
  readonly supplierPayments = signal<SupplierPayment[]>(this.load('supplier_payments', []));
  readonly prescriptions = signal<Prescription[]>(this.load('prescriptions', []));
  readonly settings = signal<StoreSettings>(this.load('settings', INITIAL_SETTINGS));

  // ─── Computed Enriched Data ──────────────────────────────────────────────
  
  /**
   * Medicines enriched with Category, Manufacturer, and real-time total stock across all active batches.
   */
  readonly enrichedMedicines = computed<Medicine[]>(() => {
    const meds = this.medicines();
    const cats = this.categories();
    const manus = this.manufacturers();
    const batchList = this.batches();

    return meds.map(med => {
      const cat = cats.find(c => c.id === med.categoryId);
      const manu = manus.find(m => m.id === med.manufacturerId);
      const medBatches = batchList.filter(b => b.medicineId === med.id && b.isActive && b.currentQuantity > 0);
      const totalStock = medBatches.reduce((sum, b) => sum + b.currentQuantity, 0);

      return {
        ...med,
        categoryName: cat?.name ?? 'General',
        manufacturerName: manu?.name ?? 'Generic',
        totalStock,
      };
    });
  });

  /**
   * Batches enriched with medicine name, supplier name, and days until expiry.
   */
  readonly enrichedBatches = computed<Batch[]>(() => {
    const batchList = this.batches();
    const meds = this.medicines();
    const supps = this.suppliers();

    return batchList.map(batch => {
      const med = meds.find(m => m.id === batch.medicineId);
      const supp = supps.find(s => s.id === batch.supplierId);
      return {
        ...batch,
        medicineName: med?.name ?? batch.medicineName ?? 'Unknown Medicine',
        supplierName: supp?.name ?? batch.supplierName ?? 'Direct Purchase',
      };
    });
  });

  /**
   * Categories enriched with active medicine counts.
   */
  readonly enrichedCategories = computed<Category[]>(() => {
    const cats = this.categories();
    const meds = this.medicines();
    return cats.map(cat => ({
      ...cat,
      medicineCount: meds.filter(m => m.categoryId === cat.id && m.isActive).length,
    }));
  });

  /**
   * Manufacturers enriched with active medicine counts.
   */
  readonly enrichedManufacturers = computed<Manufacturer[]>(() => {
    const manus = this.manufacturers();
    const meds = this.medicines();
    return manus.map(manu => ({
      ...manu,
      medicineCount: meds.filter(m => m.manufacturerId === manu.id && m.isActive).length,
    }));
  });

  // ─── CRUD Generic Operations ─────────────────────────────────────────────

  saveMedicine(medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'> & { id?: number }): Observable<Medicine> {
    const now = new Date().toISOString();
    let saved: Medicine;

    if (medicine.id && medicine.id > 0) {
      // Update
      this.medicines.update(list =>
        list.map(m => {
          if (m.id === medicine.id) {
            saved = { ...m, ...medicine, updatedAt: now } as Medicine;
            return saved;
          }
          return m;
        })
      );
    } else {
      // Create
      const newId = this.nextId(this.medicines());
      saved = {
        ...medicine,
        id: newId,
        createdAt: now,
        updatedAt: now,
      } as Medicine;
      this.medicines.update(list => [saved, ...list]);
    }

    this.persist('medicines', this.medicines());
    return of(saved!).pipe(delay(300));
  }

  deleteMedicine(id: number): Observable<boolean> {
    this.medicines.update(list => list.filter(m => m.id !== id));
    this.persist('medicines', this.medicines());
    return of(true).pipe(delay(200));
  }

  saveCategory(category: Omit<Category, 'id'> & { id?: number }): Observable<Category> {
    let saved: Category;
    if (category.id && category.id > 0) {
      this.categories.update(list => list.map(c => (c.id === category.id ? (saved = { ...c, ...category }) : c)));
    } else {
      saved = { ...category, id: this.nextId(this.categories()) };
      this.categories.update(list => [...list, saved]);
    }
    this.persist('categories', this.categories());
    return of(saved!).pipe(delay(200));
  }

  deleteCategory(id: number): Observable<boolean> {
    this.categories.update(list => list.filter(c => c.id !== id));
    this.persist('categories', this.categories());
    return of(true).pipe(delay(200));
  }

  saveManufacturer(manufacturer: Omit<Manufacturer, 'id'> & { id?: number }): Observable<Manufacturer> {
    let saved: Manufacturer;
    if (manufacturer.id && manufacturer.id > 0) {
      this.manufacturers.update(list => list.map(m => (m.id === manufacturer.id ? (saved = { ...m, ...manufacturer }) : m)));
    } else {
      saved = { ...manufacturer, id: this.nextId(this.manufacturers()) };
      this.manufacturers.update(list => [...list, saved]);
    }
    this.persist('manufacturers', this.manufacturers());
    return of(saved!).pipe(delay(200));
  }

  deleteManufacturer(id: number): Observable<boolean> {
    this.manufacturers.update(list => list.filter(m => m.id !== id));
    this.persist('manufacturers', this.manufacturers());
    return of(true).pipe(delay(200));
  }

  saveSupplier(supplier: Omit<Supplier, 'id' | 'createdAt'> & { id?: number }): Observable<Supplier> {
    let saved: Supplier;
    if (supplier.id && supplier.id > 0) {
      this.suppliers.update(list => list.map(s => (s.id === supplier.id ? (saved = { ...s, ...supplier }) : s)));
    } else {
      saved = { ...supplier, id: this.nextId(this.suppliers()), createdAt: new Date().toISOString() };
      this.suppliers.update(list => [...list, saved]);
    }
    this.persist('suppliers', this.suppliers());
    return of(saved!).pipe(delay(200));
  }

  deleteSupplier(id: number): Observable<boolean> {
    this.suppliers.update(list => list.filter(s => s.id !== id));
    this.persist('suppliers', this.suppliers());
    return of(true).pipe(delay(200));
  }

  saveBatch(batch: Omit<Batch, 'id' | 'createdAt'> & { id?: number }): Observable<Batch> {
    let saved: Batch;
    if (batch.id && batch.id > 0) {
      this.batches.update(list => list.map(b => (b.id === batch.id ? (saved = { ...b, ...batch }) : b)));
    } else {
      saved = { ...batch, id: this.nextId(this.batches()), createdAt: new Date().toISOString() };
      this.batches.update(list => [...list, saved]);
    }
    this.persist('batches', this.batches());
    return of(saved!).pipe(delay(200));
  }

  saveAdjustment(adjustment: Omit<StockAdjustment, 'id' | 'adjustmentDate'>): Observable<StockAdjustment> {
    const saved: StockAdjustment = {
      ...adjustment,
      id: this.nextId(this.adjustments()),
      adjustmentDate: new Date().toISOString(),
    };
    
    // Update batch quantity
    this.batches.update(list =>
      list.map(b => (b.id === adjustment.batchId ? { ...b, currentQuantity: adjustment.newQuantity } : b))
    );
    this.adjustments.update(list => [saved, ...list]);
    
    this.persist('batches', this.batches());
    this.persist('adjustments', this.adjustments());
    return of(saved).pipe(delay(300));
  }

  createSale(saleData: Omit<Sale, 'id' | 'invoiceNumber' | 'createdAt' | 'isReturned'>): Observable<Sale> {
    const saleId = this.nextId(this.sales());
    const invoiceNumber = `INV-2026-${(1000 + saleId).toString()}`;
    const now = new Date().toISOString();

    const newSale: Sale = {
      ...saleData,
      id: saleId,
      invoiceNumber,
      createdAt: now,
      isReturned: false,
    };

    // Deduct batch quantities
    this.batches.update(batchList => {
      const updated = [...batchList];
      for (const item of newSale.items) {
        const batchIndex = updated.findIndex(b => b.id === item.batchId);
        if (batchIndex >= 0) {
          const current = updated[batchIndex];
          const newQty = Math.max(0, current.currentQuantity - item.quantity);
          updated[batchIndex] = { ...current, currentQuantity: newQty };
        }
      }
      return updated;
    });

    // Update customer stats if assigned
    if (newSale.customerId) {
      this.customers.update(custList =>
        custList.map(c => {
          if (c.id === newSale.customerId) {
            return {
              ...c,
              totalOrders: c.totalOrders + 1,
              totalSpent: c.totalSpent + newSale.grandTotal,
              loyaltyPoints: c.loyaltyPoints + Math.floor(newSale.grandTotal / 100),
            };
          }
          return c;
        })
      );
    }

    this.sales.update(list => [newSale, ...list]);
    this.persist('sales', this.sales());
    this.persist('batches', this.batches());
    this.persist('customers', this.customers());

    return of(newSale).pipe(delay(400));
  }

  saveSupplierPayment(payment: Omit<SupplierPayment, 'id'>): Observable<SupplierPayment> {
    const saved: SupplierPayment = {
      ...payment,
      id: this.nextId(this.supplierPayments()),
    };

    this.supplierPayments.update(list => [saved, ...list]);
    // Reduce supplier outstanding balance
    this.suppliers.update(list =>
      list.map(s => (s.id === payment.supplierId ? { ...s, outstandingBalance: Math.max(0, s.outstandingBalance - payment.amount) } : s))
    );

    this.persist('supplierPayments', this.supplierPayments());
    this.persist('suppliers', this.suppliers());
    return of(saved).pipe(delay(250));
  }

  savePurchase(poData: Omit<PurchaseOrder, 'id' | 'createdAt'> & { id?: number }): Observable<PurchaseOrder> {
    let saved: PurchaseOrder;
    if (poData.id && poData.id > 0) {
      this.purchases.update(list => list.map(p => (p.id === poData.id ? (saved = { ...p, ...poData }) : p)));
    } else {
      saved = {
        ...poData,
        id: this.nextId(this.purchases()),
        createdAt: new Date().toISOString(),
      };
      this.purchases.update(list => [saved, ...list]);
    }
    this.persist('purchases', this.purchases());
    return of(saved!).pipe(delay(300));
  }

  updatePurchaseStatus(poId: number, status: PurchaseOrderStatus): Observable<PurchaseOrder> {
    let updated: PurchaseOrder | undefined;
    this.purchases.update(list =>
      list.map(po => {
        if (po.id === poId) {
          updated = { ...po, status };
          return updated;
        }
        return po;
      })
    );
    this.persist('purchases', this.purchases());
    return updated ? of(updated).pipe(delay(200)) : throwError(() => new Error('Purchase order not found'));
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
    const po = this.purchases().find(p => p.id === poId);
    if (!po) return throwError(() => new Error('Purchase Order not found'));

    const now = new Date().toISOString();

    // 1. Create and append batch entries
    const newBatches: Batch[] = receivedBatches.map(rb => {
      const med = this.medicines().find(m => m.id === rb.medicineId);
      return {
        id: this.nextId(this.batches()) + Math.floor(Math.random() * 1000),
        batchNumber: rb.batchNumber,
        medicineId: rb.medicineId,
        medicineName: med?.name,
        supplierId: po.supplierId,
        supplierName: po.supplierName,
        manufactureDate: rb.manufactureDate,
        expiryDate: rb.expiryDate,
        initialQuantity: rb.quantity,
        currentQuantity: rb.quantity,
        purchasePrice: rb.purchasePrice,
        mrp: rb.mrp,
        salePrice: rb.salePrice,
        rackLocation: rb.rackLocation || med?.rackLocation,
        isActive: true,
        createdAt: now,
      };
    });

    this.batches.update(list => [...list, ...newBatches]);

    // 2. Append stock transactions
    const newTxns: StockTransaction[] = newBatches.map(b => ({
      id: this.nextId(this.transactions()) + Math.floor(Math.random() * 1000),
      medicineId: b.medicineId,
      medicineName: b.medicineName || 'Medicine',
      batchId: b.id,
      batchNumber: b.batchNumber,
      transactionType: 'Purchase',
      referenceNumber: po.poNumber,
      quantity: b.currentQuantity,
      balanceAfter: b.currentQuantity,
      unitPrice: b.purchasePrice,
      performedBy: 'Pharmacist (Onkar)',
      createdAt: now,
    }));

    this.transactions.update(list => [...newTxns, ...list]);

    // 3. Update PO status & received quantities
    let updatedPo: PurchaseOrder = {
      ...po,
      status: 'Received',
      receivedAt: now,
      receivedBy: 'Pharmacist (Onkar)',
      items: po.items.map(item => {
        const matchingBatch = receivedBatches.find(rb => rb.medicineId === item.medicineId);
        return {
          ...item,
          receivedQuantity: matchingBatch ? matchingBatch.quantity : item.quantity,
        };
      }),
    };

    this.purchases.update(list => list.map(p => (p.id === poId ? updatedPo : p)));

    // 4. Update supplier payable balance
    this.suppliers.update(list =>
      list.map(s => (s.id === po.supplierId ? { ...s, outstandingBalance: s.outstandingBalance + po.grandTotal } : s))
    );

    this.persist('batches', this.batches());
    this.persist('transactions', this.transactions());
    this.persist('purchases', this.purchases());
    this.persist('suppliers', this.suppliers());

    return of(updatedPo).pipe(delay(400));
  }

  updateOnlineOrderStatus(orderId: number, status: OnlineOrder['status']): Observable<OnlineOrder> {
    let updated: OnlineOrder | undefined;
    this.onlineOrders.update(list =>
      list.map(order => {
        if (order.id === orderId) {
          updated = { ...order, status, updatedAt: new Date().toISOString() };
          return updated;
        }
        return order;
      })
    );
    this.persist('orders', this.onlineOrders());
    return updated ? of(updated).pipe(delay(200)) : throwError(() => new Error('Order not found'));
  }

  saveCustomer(customerData: Partial<Customer> & { name: string; phone: string }): Observable<Customer> {
    let saved: Customer;
    if (customerData.id) {
      saved = {
        ...this.customers().find(c => c.id === customerData.id)!,
        ...customerData,
      };
      this.customers.update(list => list.map(c => (c.id === customerData.id ? saved : c)));
    } else {
      saved = {
        id: this.nextId(this.customers()),
        name: customerData.name,
        phone: customerData.phone,
        email: customerData.email,
        address: customerData.address,
        city: customerData.city || 'Pune',
        pincode: customerData.pincode || '411001',
        dateOfBirth: customerData.dateOfBirth,
        gender: customerData.gender || 'Male',
        loyaltyPoints: 0,
        outstandingCredit: 0,
        totalOrders: 0,
        totalSpent: 0,
        allergies: customerData.allergies || [],
        isActive: customerData.isActive !== false,
        createdAt: new Date().toISOString(),
      };
      this.customers.update(list => [saved, ...list]);
    }
    this.persist('customers', this.customers());
    return of(saved).pipe(delay(300));
  }

  savePrescription(rxData: Omit<Prescription, 'id' | 'createdAt'>): Observable<Prescription> {
    const newRx: Prescription = {
      ...rxData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    this.customers.update(list =>
      list.map(c => {
        if (c.id === rxData.customerId) {
          const currentRx = c.prescriptions || [];
          return { ...c, prescriptions: [newRx, ...currentRx] };
        }
        return c;
      })
    );
    this.persist('customers', this.customers());
    return of(newRx).pipe(delay(300));
  }

  updatePrescriptionStatus(
    customerId: number,
    rxId: number,
    status: 'Approved' | 'Rejected',
    notes?: string
  ): Observable<Prescription> {
    let updatedRx: Prescription | undefined;
    const now = new Date().toISOString();

    this.customers.update(list =>
      list.map(c => {
        if (c.id === customerId && c.prescriptions) {
          const updatedList = c.prescriptions.map(rx => {
            if (rx.id === rxId) {
              updatedRx = {
                ...rx,
                status,
                notes: notes || rx.notes,
                reviewedBy: 'Pharmacist (Onkar)',
                reviewedAt: now,
              };
              return updatedRx;
            }
            return rx;
          });
          return { ...c, prescriptions: updatedList };
        }
        return c;
      })
    );
    this.persist('customers', this.customers());
    return updatedRx ? of(updatedRx).pipe(delay(200)) : throwError(() => new Error('Prescription not found'));
  }

  saveSettings(newSettings: StoreSettings): Observable<StoreSettings> {
    this.settings.set(newSettings);
    this.persist('settings', newSettings);
    return of(newSettings).pipe(delay(300));
  }

  /**
   * Reset database back to default initial seed values.
   */
  resetToDefaults(): void {
    Object.keys(localStorage)
      .filter(k => k.startsWith(STORAGE_PREFIX))
      .forEach(k => localStorage.removeItem(k));

    this.categories.set(INITIAL_CATEGORIES);
    this.manufacturers.set(INITIAL_MANUFACTURERS);
    this.suppliers.set(INITIAL_SUPPLIERS);
    this.medicines.set(INITIAL_MEDICINES);
    this.batches.set(INITIAL_BATCHES);
    this.customers.set(INITIAL_CUSTOMERS);
    this.sales.set(INITIAL_SALES);
    this.purchases.set(INITIAL_PURCHASES);
    this.onlineOrders.set(INITIAL_ONLINE_ORDERS);
    this.settings.set(INITIAL_SETTINGS);
    this.adjustments.set([]);
    this.transactions.set([]);
    this.returns.set([]);
  }

  // ─── Storage Helpers ──────────────────────────────────────────────────────

  private load<T>(key: string, defaultVal: T): T {
    try {
      const item = localStorage.getItem(STORAGE_PREFIX + key);
      return item ? (JSON.parse(item) as T) : defaultVal;
    } catch {
      return defaultVal;
    }
  }

  private persist<T>(key: string, value: T): void {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.warn(`Failed to persist ${key} to localStorage:`, e);
    }
  }

  private nextId(items: Array<{ id: number }>): number {
    return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
  }
}
