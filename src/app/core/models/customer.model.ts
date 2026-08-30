/**
 * Customer & Prescription Models
 */

export interface Prescription {
  id: number;
  customerId: number;
  customerName: string;
  doctorName: string;
  clinicName?: string;
  prescriptionDate: string;
  imageUrl: string;
  extractedMedicines?: string[];
  status: 'Pending' | 'Approved' | 'Rejected';
  notes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  pincode?: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  loyaltyPoints: number;
  outstandingCredit: number;
  totalOrders: number;
  totalSpent: number;
  prescriptions?: Prescription[];
  allergies?: string[];
  isActive: boolean;
  createdAt: string;
}
