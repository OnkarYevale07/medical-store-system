/**
 * Purchase Order Models
 */

export type PurchaseOrderStatus = 
  | 'Draft' 
  | 'Pending Approval' 
  | 'Approved' 
  | 'Partially Received' 
  | 'Received' 
  | 'Cancelled';

export interface PurchaseOrderItem {
  id: number;
  purchaseOrderId?: number;
  medicineId: number;
  medicineName: string;
  packSize: string;
  quantity: number; // Ordered quantity
  receivedQuantity: number;
  purchaseRate: number; // per pack
  mrp: number; // MRP per pack
  discountPercent: number; // e.g. 5%
  gstRate: number; // e.g. 12%
  taxAmount: number;
  totalAmount: number;
  // Receiving details (populated when receiving stock)
  batchNumber?: string;
  manufactureDate?: string;
  expiryDate?: string;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string; // e.g. "PO-2026-0042"
  supplierId: number;
  supplierName: string;
  supplierGstin?: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: PurchaseOrderStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingCharges: number;
  grandTotal: number;
  paymentStatus: 'Unpaid' | 'Partially Paid' | 'Paid';
  paidAmount: number;
  notes?: string;
  approvedBy?: string;
  approvedAt?: string;
  receivedBy?: string;
  receivedAt?: string;
  createdAt: string;
}
