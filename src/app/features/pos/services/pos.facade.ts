import { Injectable, computed, inject, signal } from '@angular/core';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { Medicine } from '../../../core/models/medicine.model';
import { Batch } from '../../../core/models/inventory.model';
import { Customer } from '../../../core/models/customer.model';
import { Sale, SaleItem, PaymentMethod } from '../../../core/models/sale.model';
import { daysUntil } from '../../../core/utils/date.utils';

export interface PosCartItem {
  medicine: Medicine;
  batch: Batch;
  quantity: number; // in packs
  unitRate: number; // Sale price in INR
  mrp: number;
  discountPercent: number;
  gstRate: number;
  taxAmount: number;
  subtotal: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class PosFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);

  // ─── State Signals ────────────────────────────────────────────────────────
  readonly loading = signal(false);
  readonly searchTerm = signal('');
  readonly selectedCategoryId = signal<number | null>(null);
  readonly selectedCustomer = signal<Customer | null>(null);

  readonly patientName = signal('');
  readonly doctorName = signal('');
  readonly prescriptionNumber = signal('');

  readonly discountPercent = signal(0);
  readonly paymentMethod = signal<PaymentMethod>('Cash');
  readonly tenderedAmount = signal(0);

  readonly cart = signal<PosCartItem[]>([]);
  readonly completedSale = signal<Sale | null>(null);
  readonly receiptModalOpen = signal(false);

  // ─── Database Collections ────────────────────────────────────────────────
  readonly medicines = computed(() => this.db.enrichedMedicines());
  readonly batches = computed(() => this.db.enrichedBatches());
  readonly categories = computed(() => this.db.enrichedCategories());
  readonly customers = computed(() => this.db.customers());
  readonly storeSettings = computed(() => this.db.settings());
  readonly sales = computed(() => this.db.sales());

  /**
   * Available medicines catalog for POS with instant FEFO batch lookup.
   */
  readonly posMedicines = computed(() => {
    const meds = this.medicines();
    const batchList = this.batches();
    const term = this.searchTerm().toLowerCase().trim();
    const catId = this.selectedCategoryId();

    return meds
      .filter(m => m.isActive)
      .map(med => {
        const validBatches = batchList
          .filter(b => b.medicineId === med.id && b.isActive && b.currentQuantity > 0 && daysUntil(new Date(b.expiryDate)) >= 0)
          .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

        const totalAvailable = validBatches.reduce((sum, b) => sum + b.currentQuantity, 0);
        const activeBatch = validBatches[0] || null;

        return {
          ...med,
          availableStock: totalAvailable,
          activeBatch,
          allBatches: validBatches,
        };
      })
      .filter(m => {
        if (catId && m.categoryId !== catId) return false;
        if (term) {
          return (
            m.name.toLowerCase().includes(term) ||
            m.brandName.toLowerCase().includes(term) ||
            m.genericName.toLowerCase().includes(term) ||
            m.code.toLowerCase().includes(term) ||
            (m.activeBatch?.batchNumber || '').toLowerCase().includes(term)
          );
        }
        return true;
      });
  });

  /**
   * Prescription check: Schedule H, H1, or Rx drugs require doctor & patient audit details.
   */
  readonly requiresPrescriptionAudit = computed(() => {
    return this.cart().some(
      item =>
        item.medicine.requiresPrescription ||
        item.medicine.scheduleType === 'Schedule H' ||
        item.medicine.scheduleType === 'Schedule H1' ||
        item.medicine.scheduleType === 'Schedule X'
    );
  });

  // ─── Financial Calculations ───────────────────────────────────────────────

  readonly subtotal = computed(() => {
    return this.cart().reduce((sum, item) => sum + (item.quantity * item.unitRate), 0);
  });

  readonly discountAmount = computed(() => {
    const pct = this.discountPercent();
    return Math.round((this.subtotal() * pct) / 100);
  });

  readonly taxableAmount = computed(() => {
    return Math.max(0, this.subtotal() - this.discountAmount());
  });

  readonly taxAmount = computed(() => {
    return this.cart().reduce((sum, item) => {
      const lineSub = item.quantity * item.unitRate;
      const lineDiscount = lineSub * (this.discountPercent() / 100);
      const lineTaxable = lineSub - lineDiscount;
      return sum + Math.round((lineTaxable * item.gstRate) / 100);
    }, 0);
  });

  readonly grandTotal = computed(() => {
    return this.taxableAmount() + this.taxAmount();
  });

  readonly changeDue = computed(() => {
    const tendered = this.tenderedAmount();
    const total = this.grandTotal();
    return Math.max(0, tendered - total);
  });

  // ─── Cart Actions ─────────────────────────────────────────────────────────

  addToCart(medicine: Medicine, specificBatch?: Batch): void {
    const batch = specificBatch || this.batches().find(
      b => b.medicineId === medicine.id && b.isActive && b.currentQuantity > 0 && daysUntil(new Date(b.expiryDate)) >= 0
    );

    if (!batch) {
      this.toast.warning('Out of Stock', `No active unexpired batches available for ${medicine.brandName}.`);
      return;
    }

    const currentCart = this.cart();
    const existingIndex = currentCart.findIndex(item => item.medicine.id === medicine.id && item.batch.id === batch.id);

    if (existingIndex >= 0) {
      const current = currentCart[existingIndex];
      if (current.quantity + 1 > batch.currentQuantity) {
        this.toast.warning('Stock Limit Reached', `Only ${batch.currentQuantity} packs available in batch ${batch.batchNumber}.`);
        return;
      }
      this.updateQuantity(existingIndex, current.quantity + 1);
    } else {
      const rate = medicine.saleRate || batch.salePrice || batch.mrp;
      const sub = rate * 1;
      const tax = (sub * medicine.gstRate) / 100;

      const newItem: PosCartItem = {
        medicine,
        batch,
        quantity: 1,
        unitRate: rate,
        mrp: medicine.mrp || batch.mrp,
        discountPercent: 0,
        gstRate: medicine.gstRate,
        taxAmount: tax,
        subtotal: sub,
        total: sub + tax,
      };

      this.cart.update(list => [...list, newItem]);
    }
  }

  updateQuantity(index: number, qty: number): void {
    if (qty <= 0) {
      this.removeFromCart(index);
      return;
    }

    const currentCart = [...this.cart()];
    const item = currentCart[index];
    if (!item) return;

    if (qty > item.batch.currentQuantity) {
      this.toast.warning('Insufficient Batch Stock', `Only ${item.batch.currentQuantity} packs available.`);
      return;
    }

    const sub = item.unitRate * qty;
    const tax = (sub * item.gstRate) / 100;

    currentCart[index] = {
      ...item,
      quantity: qty,
      subtotal: sub,
      taxAmount: tax,
      total: sub + tax,
    };

    this.cart.set(currentCart);
  }

  removeFromCart(index: number): void {
    this.cart.update(list => list.filter((_, i) => i !== index));
  }

  clearCart(): void {
    this.cart.set([]);
    this.discountPercent.set(0);
    this.tenderedAmount.set(0);
    this.patientName.set('');
    this.doctorName.set('');
    this.prescriptionNumber.set('');
    this.selectedCustomer.set(null);
  }

  // ─── Fast Checkout Execution ──────────────────────────────────────────────

  checkout(cashTendered?: number): void {
    const currentCart = this.cart();
    if (currentCart.length === 0) {
      this.toast.warning('Cart is Empty', 'Please add medicines to bill.');
      return;
    }

    if (this.requiresPrescriptionAudit()) {
      if (!this.patientName().trim() || !this.doctorName().trim()) {
        this.toast.error(
          'Regulatory Compliance Warning',
          'Prescription details (Patient Name & Doctor Name) are required for Schedule H/H1 drugs.'
        );
        return;
      }
    }

    this.loading.set(true);

    const items: SaleItem[] = currentCart.map((item, idx) => {
      const lineSub = item.quantity * item.unitRate;
      const lineDiscount = lineSub * (this.discountPercent() / 100);
      const lineTaxable = lineSub - lineDiscount;
      const lineTax = (lineTaxable * item.gstRate) / 100;

      return {
        id: idx + 1,
        medicineId: item.medicine.id,
        medicineName: item.medicine.name,
        genericName: item.medicine.genericName,
        batchId: item.batch.id,
        batchNumber: item.batch.batchNumber,
        expiryDate: item.batch.expiryDate,
        quantity: item.quantity,
        packSize: item.medicine.packSize,
        mrp: item.mrp,
        unitPrice: item.unitRate,
        discountPercent: this.discountPercent(),
        discountAmount: lineDiscount,
        hsnCode: item.medicine.hsnCode || '3004',
        gstRate: item.gstRate,
        cgstAmount: lineTax / 2,
        sgstAmount: lineTax / 2,
        taxAmount: lineTax,
        totalAmount: lineTaxable + lineTax,
      };
    });

    const customer = this.selectedCustomer();
    const grandTotal = this.grandTotal();
    const tendered = cashTendered !== undefined ? cashTendered : (this.tenderedAmount() || grandTotal);
    const totalTax = this.taxAmount();

    this.db.createSale({
      saleType: 'POS',
      customerId: customer ? customer.id : undefined,
      customerName: customer ? customer.name : (this.patientName() || 'Walk-in Customer'),
      customerPhone: customer ? customer.phone : undefined,
      doctorName: this.doctorName() || undefined,
      prescriptionNumber: this.prescriptionNumber() || undefined,
      items,
      itemCount: items.length,
      subtotal: this.subtotal(),
      discountPercent: this.discountPercent(),
      discountAmount: this.discountAmount(),
      cgstTotal: totalTax / 2,
      sgstTotal: totalTax / 2,
      taxTotal: totalTax,
      roundOff: 0,
      grandTotal,
      paymentMethod: this.paymentMethod(),
      amountReceived: Math.max(tendered, grandTotal),
      changeGiven: Math.max(0, tendered - grandTotal),
      cashierId: 1,
      cashierName: 'Pharmacist (Onkar)',
      storeId: 1,
    }).subscribe({
      next: (sale) => {
        this.loading.set(false);
        this.completedSale.set(sale);
        this.receiptModalOpen.set(true);
        this.toast.success('Sale Completed', `Invoice ${sale.invoiceNumber} generated for ₹${sale.grandTotal.toLocaleString('en-IN')}`);
        this.clearCart();
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Checkout failed', err.message);
      }
    });
  }
}
