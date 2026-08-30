/**
 * Inventory & Batch Models
 */

export interface Batch {
  id: number;
  batchNumber: string;
  medicineId: number;
  medicineName?: string;
  supplierId?: number;
  supplierName?: string;
  manufactureDate: string; // ISO date YYYY-MM-DD
  expiryDate: string; // ISO date YYYY-MM-DD
  initialQuantity: number; // in packs
  currentQuantity: number; // in packs
  purchasePrice: number;
  mrp: number;
  salePrice: number;
  rackLocation?: string;
  barcode?: string;
  isActive: boolean;
  createdAt: string;
}

export type AdjustmentType = 'Increase' | 'Decrease' | 'Damage' | 'Expired' | 'Lost' | 'Correction';

export interface StockAdjustment {
  id: number;
  referenceNumber: string; // e.g. "ADJ-2026-001"
  medicineId: number;
  medicineName: string;
  batchId: number;
  batchNumber: string;
  adjustmentType: AdjustmentType;
  quantity: number; // positive number adjusted
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  adjustedBy: string;
  adjustmentDate: string;
}

export type TransactionType = 'Purchase' | 'Sale' | 'SaleReturn' | 'PurchaseReturn' | 'Adjustment';

export interface StockTransaction {
  id: number;
  medicineId: number;
  medicineName: string;
  batchId: number;
  batchNumber: string;
  transactionType: TransactionType;
  referenceNumber: string; // Invoice number or PO number
  quantity: number; // positive for IN, negative for OUT
  balanceAfter: number;
  unitPrice: number;
  performedBy: string;
  createdAt: string;
  notes?: string;
}
