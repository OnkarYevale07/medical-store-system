/**
 * Supplier & Vendor Models
 */

export interface Supplier {
  id: number;
  name: string;
  code: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstin: string; // Indian GSTIN (15 chars)
  panNumber?: string;
  dlNumber?: string; // Drug License Number
  paymentTermsDays: number; // e.g. 30 days credit
  outstandingBalance: number; // in INR
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  isActive: boolean;
  createdAt: string;
}

export interface SupplierPayment {
  id: number;
  supplierId: number;
  supplierName: string;
  paymentNumber: string;
  amount: number;
  paymentMode: 'Bank Transfer' | 'Cheque' | 'UPI' | 'Cash';
  referenceNumber?: string;
  paymentDate: string;
  notes?: string;
}
