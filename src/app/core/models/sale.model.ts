/**
 * Sales, POS Billing & Invoicing Models
 */

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Credit' | 'Split';
export type SaleType = 'POS' | 'Online' | 'Phone';

export interface SaleItem {
  id: number;
  saleId?: number;
  medicineId: number;
  medicineName: string;
  genericName?: string;
  batchId: number;
  batchNumber: string;
  expiryDate: string;
  quantity: number; // in packs/strips
  packSize: string;
  mrp: number;
  unitPrice: number; // Selling price per unit
  discountPercent: number;
  discountAmount: number;
  hsnCode: string;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount?: number;
  taxAmount: number;
  totalAmount: number;
}

export interface SplitPaymentDetail {
  cashAmount: number;
  upiAmount: number;
  cardAmount: number;
  creditAmount: number;
}

export interface Sale {
  id: number;
  invoiceNumber: string; // e.g. "INV-2026-1048"
  saleType: SaleType;
  customerId?: number;
  customerName: string;
  customerPhone?: string;
  doctorName?: string;
  prescriptionNumber?: string;
  items: SaleItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  cgstTotal: number;
  sgstTotal: number;
  taxTotal: number;
  roundOff: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  splitPayment?: SplitPaymentDetail;
  amountReceived: number;
  changeGiven: number;
  cashierId: number;
  cashierName: string;
  storeId: number;
  notes?: string;
  createdAt: string; // ISO datetime
  isReturned: boolean;
}

export interface SaleReturnItem {
  saleItemId: number;
  medicineId: number;
  medicineName: string;
  batchId: number;
  batchNumber: string;
  returnQuantity: number;
  unitPrice: number;
  taxAmount: number;
  refundAmount: number;
  reason: 'Damaged' | 'Wrong Item' | 'Doctor Changed' | 'Expired' | 'Other';
}

export interface SaleReturn {
  id: number;
  returnNumber: string; // e.g. "RET-2026-0012"
  originalInvoiceNumber: string;
  originalSaleId: number;
  customerId?: number;
  customerName: string;
  items: SaleReturnItem[];
  totalRefundAmount: number;
  refundMethod: 'Cash' | 'UPI' | 'Store Credit';
  processedBy: string;
  createdAt: string;
  notes?: string;
}
