import { Injectable, computed, inject, signal } from '@angular/core';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { Batch, StockAdjustment, AdjustmentType } from '../../../core/models/inventory.model';
import { daysUntil } from '../../../core/utils/date.utils';

@Injectable({ providedIn: 'root' })
export class InventoryFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly searchTerm = signal('');
  readonly filterExpiryTier = signal<'all' | 'expired' | 'critical' | 'warning' | 'attention' | 'healthy'>('all');

  readonly batches = computed(() => this.db.enrichedBatches());
  readonly medicines = computed(() => this.db.enrichedMedicines());
  readonly adjustments = computed(() => this.db.adjustments());
  readonly transactions = computed(() => this.db.transactions());

  /**
   * Inventory summary per medicine.
   */
  readonly medicineStockList = computed(() => {
    const meds = this.medicines();
    const batchList = this.batches();
    const term = this.searchTerm().toLowerCase().trim();

    return meds
      .map(med => {
        const medBatches = batchList.filter(b => b.medicineId === med.id && b.isActive);
        const totalPacks = medBatches.reduce((sum, b) => sum + b.currentQuantity, 0);
        const totalValuation = medBatches.reduce((sum, b) => sum + (b.currentQuantity * b.purchasePrice), 0);
        const activeBatchCount = medBatches.filter(b => b.currentQuantity > 0).length;

        // Nearest expiry date among active batches
        const activeBatchesWithStock = medBatches.filter(b => b.currentQuantity > 0);
        const sortedByExpiry = [...activeBatchesWithStock].sort((a, b) =>
          new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
        );
        const nearestExpiry = sortedByExpiry[0]?.expiryDate;

        return {
          ...med,
          totalPacks,
          totalValuation,
          activeBatchCount,
          nearestExpiry,
        };
      })
      .filter(item => {
        if (!term) return true;
        return (
          item.name.toLowerCase().includes(term) ||
          item.brandName.toLowerCase().includes(term) ||
          item.genericName.toLowerCase().includes(term) ||
          item.code.toLowerCase().includes(term) ||
          (item.rackLocation || '').toLowerCase().includes(term)
        );
      });
  });

  /**
   * Filtered list of batches.
   */
  readonly filteredBatches = computed(() => {
    const list = this.batches();
    const term = this.searchTerm().toLowerCase().trim();
    const tier = this.filterExpiryTier();

    return list.filter(b => {
      if (term) {
        const matchesBatch = b.batchNumber.toLowerCase().includes(term);
        const matchesMed = (b.medicineName || '').toLowerCase().includes(term);
        const matchesSupp = (b.supplierName || '').toLowerCase().includes(term);
        const matchesRack = (b.rackLocation || '').toLowerCase().includes(term);
        if (!matchesBatch && !matchesMed && !matchesSupp && !matchesRack) return false;
      }

      if (tier !== 'all') {
        const days = daysUntil(new Date(b.expiryDate));
        if (tier === 'expired' && days >= 0) return false;
        if (tier === 'critical' && (days < 0 || days > 30)) return false;
        if (tier === 'warning' && (days <= 30 || days > 60)) return false;
        if (tier === 'attention' && (days <= 60 || days > 90)) return false;
        if (tier === 'healthy' && days <= 90) return false;
      }

      return true;
    });
  });

  /**
   * Expiry breakdown statistics.
   */
  readonly expiryStats = computed(() => {
    const list = this.batches().filter(b => b.currentQuantity > 0);

    let expiredCount = 0;
    let expiredValue = 0;
    let criticalCount = 0;
    let criticalValue = 0;
    let warningCount = 0;
    let warningValue = 0;
    let attentionCount = 0;
    let attentionValue = 0;

    for (const b of list) {
      const days = daysUntil(new Date(b.expiryDate));
      const val = b.currentQuantity * b.purchasePrice;

      if (days < 0) {
        expiredCount += b.currentQuantity;
        expiredValue += val;
      } else if (days <= 30) {
        criticalCount += b.currentQuantity;
        criticalValue += val;
      } else if (days <= 60) {
        warningCount += b.currentQuantity;
        warningValue += val;
      } else if (days <= 90) {
        attentionCount += b.currentQuantity;
        attentionValue += val;
      }
    }

    return {
      expiredCount,
      expiredValue,
      criticalCount,
      criticalValue,
      warningCount,
      warningValue,
      attentionCount,
      attentionValue,
    };
  });

  /**
   * Overall inventory valuation and stock metrics.
   */
  readonly overviewStats = computed(() => {
    const medList = this.medicineStockList();
    const batchList = this.batches().filter(b => b.currentQuantity > 0);

    const totalMedicines = medList.length;
    const totalPacks = batchList.reduce((sum, b) => sum + b.currentQuantity, 0);
    const totalValuation = batchList.reduce((sum, b) => sum + (b.currentQuantity * b.purchasePrice), 0);
    const totalRetailValuation = batchList.reduce((sum, b) => sum + (b.currentQuantity * b.mrp), 0);
    const lowStockCount = medList.filter(m => m.totalPacks > 0 && m.totalPacks <= m.minStockLevel).length;
    const outOfStockCount = medList.filter(m => m.totalPacks === 0).length;

    return {
      totalMedicines,
      totalPacks,
      totalValuation,
      totalRetailValuation,
      lowStockCount,
      outOfStockCount,
    };
  });

  // ─── Actions ─────────────────────────────────────────────────────────────

  saveAdjustment(
    medicineId: number,
    medicineName: string,
    batchId: number,
    batchNumber: string,
    adjustmentType: AdjustmentType,
    previousQuantity: number,
    newQuantity: number,
    reason: string,
    performedBy: string,
    callback?: () => void
  ): void {
    const diff = Math.abs(newQuantity - previousQuantity);
    const ref = `ADJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    this.db.saveAdjustment({
      referenceNumber: ref,
      medicineId,
      medicineName,
      batchId,
      batchNumber,
      adjustmentType,
      quantity: diff,
      previousQuantity,
      newQuantity,
      reason,
      adjustedBy: performedBy,
    }).subscribe({
      next: (adj) => {
        this.toast.success(
          'Stock Adjusted',
          `${batchNumber} quantity updated from ${previousQuantity} to ${newQuantity} (${adj.referenceNumber}).`
        );
        if (callback) callback();
      },
      error: (err) => this.toast.error('Failed to adjust stock', err.message),
    });
  }

  saveBatch(batchData: Omit<Batch, 'id' | 'createdAt'> & { id?: number }, callback?: () => void): void {
    this.db.saveBatch(batchData).subscribe({
      next: (saved) => {
        this.toast.success('Batch Saved', `Batch ${saved.batchNumber} has been updated.`);
        if (callback) callback();
      },
      error: (err) => this.toast.error('Failed to save batch', err.message),
    });
  }
}
