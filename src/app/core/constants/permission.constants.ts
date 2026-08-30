/**
 * Permission constants.
 * Follow Resource.Action naming convention.
 * These must match the Permission enum in the future .NET API.
 *
 * Usage:
 *   route data: { permission: PERMISSIONS.MEDICINE_READ }
 *   directive:  *hasPermission="PERMISSIONS.MEDICINE_CREATE"
 */

export const PERMISSIONS = {
  // Medicine
  MEDICINE_READ:   'Medicine.Read',
  MEDICINE_CREATE: 'Medicine.Create',
  MEDICINE_UPDATE: 'Medicine.Update',
  MEDICINE_DELETE: 'Medicine.Delete',

  // Categories
  CATEGORY_READ:   'Category.Read',
  CATEGORY_CREATE: 'Category.Create',
  CATEGORY_UPDATE: 'Category.Update',
  CATEGORY_DELETE: 'Category.Delete',

  // Manufacturers
  MANUFACTURER_READ:   'Manufacturer.Read',
  MANUFACTURER_CREATE: 'Manufacturer.Create',
  MANUFACTURER_UPDATE: 'Manufacturer.Update',

  // Suppliers
  SUPPLIER_READ:   'Supplier.Read',
  SUPPLIER_CREATE: 'Supplier.Create',
  SUPPLIER_UPDATE: 'Supplier.Update',

  // Inventory
  INVENTORY_READ:   'Inventory.Read',
  INVENTORY_CREATE: 'Inventory.Create',
  INVENTORY_UPDATE: 'Inventory.Update',
  INVENTORY_ADJUST: 'Inventory.Adjust',

  // Purchase Orders
  PURCHASE_READ:   'Purchase.Read',
  PURCHASE_CREATE: 'Purchase.Create',
  PURCHASE_UPDATE: 'Purchase.Update',
  PURCHASE_APPROVE:'Purchase.Approve',
  PURCHASE_RECEIVE:'Purchase.Receive',

  // POS / Sales
  POS_ACCESS:    'POS.Access',
  SALES_READ:    'Sales.Read',
  SALES_CREATE:  'Sales.Create',
  SALES_RETURN:  'Sales.Return',
  SALES_DISCOUNT:'Sales.Discount',

  // Customers
  CUSTOMER_READ:   'Customer.Read',
  CUSTOMER_CREATE: 'Customer.Create',
  CUSTOMER_UPDATE: 'Customer.Update',

  // Online Orders
  ORDER_READ:   'Order.Read',
  ORDER_UPDATE: 'Order.Update',
  ORDER_CANCEL: 'Order.Cancel',

  // Prescriptions
  PRESCRIPTION_READ:   'Prescription.Read',
  PRESCRIPTION_APPROVE:'Prescription.Approve',

  // Reports
  REPORTS_READ: 'Reports.Read',
  REPORTS_EXPORT: 'Reports.Export',

  // Users
  USER_READ:   'User.Read',
  USER_CREATE: 'User.Create',
  USER_UPDATE: 'User.Update',
  USER_DELETE: 'User.Delete',

  // Roles
  ROLE_READ:   'Role.Read',
  ROLE_MANAGE: 'Role.Manage',

  // Settings
  SETTINGS_READ:   'Settings.Read',
  SETTINGS_UPDATE: 'Settings.Update',
} as const;

/** All permissions array — for admin role setup */
export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Role-based default permission sets (mock).
 * The real authoritative permission list comes from the backend.
 */
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  Admin: ALL_PERMISSIONS as Permission[],
  Pharmacist: [
    PERMISSIONS.MEDICINE_READ,
    PERMISSIONS.MEDICINE_CREATE,
    PERMISSIONS.MEDICINE_UPDATE,
    PERMISSIONS.CATEGORY_READ,
    PERMISSIONS.MANUFACTURER_READ,
    PERMISSIONS.SUPPLIER_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_CREATE,
    PERMISSIONS.INVENTORY_UPDATE,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.PURCHASE_READ,
    PERMISSIONS.PURCHASE_CREATE,
    PERMISSIONS.PURCHASE_RECEIVE,
    PERMISSIONS.POS_ACCESS,
    PERMISSIONS.SALES_READ,
    PERMISSIONS.SALES_CREATE,
    PERMISSIONS.SALES_RETURN,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.CUSTOMER_CREATE,
    PERMISSIONS.ORDER_READ,
    PERMISSIONS.ORDER_UPDATE,
    PERMISSIONS.PRESCRIPTION_READ,
    PERMISSIONS.PRESCRIPTION_APPROVE,
    PERMISSIONS.REPORTS_READ,
  ],
  Cashier: [
    PERMISSIONS.MEDICINE_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.POS_ACCESS,
    PERMISSIONS.SALES_READ,
    PERMISSIONS.SALES_CREATE,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.CUSTOMER_CREATE,
  ],
};
