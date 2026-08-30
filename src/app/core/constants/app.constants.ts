/**
 * Application-wide constants.
 * Use these instead of magic strings/numbers throughout the codebase.
 */

export const APP_NAME = 'MediStore';
export const APP_SUBTITLE = 'Medical Store Management System';
export const APP_VERSION = '1.0.0';

/** Default page size for all paginated lists */
export const DEFAULT_PAGE_SIZE = 20;

/** Available page size options */
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

/** Debounce time in ms for search inputs */
export const SEARCH_DEBOUNCE_MS = 400;

/** LocalStorage keys */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'medi_auth_token',
  AUTH_USER: 'medi_auth_user',
  THEME: 'medi_theme',
  SIDEBAR_COLLAPSED: 'medi_sidebar_collapsed',
  CART: 'medi_pos_cart',
  ONLINE_CART: 'medi_online_cart',
} as const;

/** Route paths — single source of truth for navigation */
export const APP_ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  MEDICINES: '/medicines',
  MEDICINE_CREATE: '/medicines/new',
  MEDICINE_DETAIL: (id: number) => `/medicines/${id}`,
  MEDICINE_EDIT: (id: number) => `/medicines/${id}/edit`,
  CATEGORIES: '/categories',
  MANUFACTURERS: '/manufacturers',
  SUPPLIERS: '/suppliers',
  SUPPLIER_DETAIL: (id: number) => `/suppliers/${id}`,
  INVENTORY: '/inventory',
  INVENTORY_BATCHES: '/inventory/batches',
  INVENTORY_ADJUSTMENTS: '/inventory/adjustments',
  INVENTORY_TRANSACTIONS: '/inventory/transactions',
  EXPIRY: '/expiry',
  PURCHASES: '/purchases',
  PURCHASE_CREATE: '/purchases/new',
  PURCHASE_DETAIL: (id: number) => `/purchases/${id}`,
  POS: '/pos',
  SALES: '/sales',
  SALE_DETAIL: (id: number) => `/sales/${id}`,
  SALE_INVOICE: (id: number) => `/sales/${id}/invoice`,
  RETURNS: '/returns',
  CUSTOMERS: '/customers',
  CUSTOMER_DETAIL: (id: number) => `/customers/${id}`,
  ORDERS: '/orders',
  ORDER_DETAIL: (id: number) => `/orders/${id}`,
  NOTIFICATIONS: '/notifications',
  REPORTS: '/reports',
  USERS: '/users',
  ROLES: '/roles',
  SETTINGS: '/settings',
} as const;

/** GST slabs used in India */
export const GST_SLABS = [0, 5, 12, 18, 28] as const;

/** Currency */
export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';

/** Expiry thresholds in days */
export const EXPIRY_THRESHOLDS = {
  CRITICAL: 7,
  WARNING: 30,
  ATTENTION: 90,
} as const;

/** Low stock multiplier — if quantity <= reorder level * MULTIPLIER → low stock */
export const LOW_STOCK_BUFFER_MULTIPLIER = 1.2;
