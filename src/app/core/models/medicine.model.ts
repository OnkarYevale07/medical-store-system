/**
 * Medicine & Catalog Models
 * Follows Indian Drug & Cosmetics Act standards (Schedule H, H1, X, G, etc.)
 */

export type DosageForm = 
  | 'Tablet' 
  | 'Capsule' 
  | 'Syrup' 
  | 'Suspension' 
  | 'Injection' 
  | 'Ointment' 
  | 'Gel' 
  | 'Drops' 
  | 'Inhaler' 
  | 'Powder' 
  | 'Lotion' 
  | 'Cream';

export type ScheduleDrugType = 'None' | 'Schedule H' | 'Schedule H1' | 'Schedule X' | 'Schedule G';

export interface Category {
  id: number;
  name: string;
  code: string;
  description?: string;
  iconName?: string;
  isActive: boolean;
  medicineCount?: number;
}

export interface Manufacturer {
  id: number;
  name: string;
  code: string;
  country: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
  medicineCount?: number;
}

export interface Medicine {
  id: number;
  name: string;
  brandName: string;
  genericName: string;
  code: string; // SKU or barcode
  categoryId: number;
  categoryName?: string;
  manufacturerId: number;
  manufacturerName?: string;
  dosageForm: DosageForm;
  strength: string; // e.g. "500 mg", "10 mg/ml"
  packSize: string; // e.g. "10 Tablets", "100 ml Bottle"
  unitsPerPack: number; // e.g. 10
  hsnCode: string; // Indian HSN (e.g., "3004")
  gstRate: number; // e.g. 0, 5, 12, 18
  mrp: number; // Maximum Retail Price per pack
  purchaseRate: number; // Default purchase cost per pack
  saleRate: number; // Selling price per pack (<= MRP)
  scheduleType: ScheduleDrugType;
  requiresPrescription: boolean;
  minStockLevel: number; // Reorder alert threshold
  maxStockLevel: number;
  rackLocation: string; // e.g. "Rack A - Shelf 3"
  composition: string;
  sideEffects?: string;
  storageCondition?: string; // e.g. "Store below 25°C in a dry place"
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalStock?: number;
}

export interface MedicineFilter {
  searchTerm?: string;
  categoryId?: number;
  manufacturerId?: number;
  dosageForm?: DosageForm;
  scheduleType?: ScheduleDrugType;
  requiresPrescription?: boolean;
  stockStatus?: 'all' | 'inStock' | 'lowStock' | 'outOfStock';
  isActive?: boolean;
}
