/**
 * Online Orders Lifecycle Models
 */

export type OnlineOrderStatus = 
  | 'New' 
  | 'Under Review' 
  | 'Approved' 
  | 'Processing' 
  | 'Ready for Pickup' 
  | 'Out for Delivery' 
  | 'Delivered' 
  | 'Cancelled';

export interface OnlineOrderItem {
  id: number;
  medicineId: number;
  medicineName: string;
  dosageForm: string;
  packSize: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  batchAssigned?: string;
}

export interface OnlineOrder {
  id: number;
  orderNumber: string; // e.g. "ORD-2026-1045"
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryType: 'Home Delivery' | 'Store Pickup';
  deliveryAddress?: string;
  deliveryPincode?: string;
  items: OnlineOrderItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  grandTotal: number;
  paymentStatus: 'Pending' | 'Paid (Online)' | 'Cash on Delivery';
  paymentTransactionId?: string;
  status: OnlineOrderStatus;
  prescriptionUrl?: string;
  isPrescriptionVerified: boolean;
  notes?: string;
  estimatedDelivery?: string;
  createdAt: string;
  updatedAt: string;
}
