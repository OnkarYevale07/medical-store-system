/**
 * Application & Store Configuration Models
 */

export interface StoreSettings {
  storeName: string;
  tagline: string;
  drugLicenseNumber: string;
  fssaiNumber?: string;
  gstin: string;
  contactEmail: string;
  contactPhone: string;
  alternatePhone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  currencySymbol: string;
  currencyCode: string;
  upiId: string;
  upiMerchantName: string;
  lowStockAlertDays: number;
  expiryWarningDays: number;
  expiryCriticalDays: number;
  defaultGstRate: number;
  enableThermalPrint: boolean;
  thermalPrinterWidth: '58mm' | '80mm';
  invoiceHeaderMessage?: string;
  invoiceFooterMessage?: string;
  invoiceTerms?: string;
}
