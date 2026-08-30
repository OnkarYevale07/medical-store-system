/**
 * API endpoint constants.
 * All API URL segments are defined here.
 * When .NET APIs are connected, update these to match backend routes.
 * Components and services never hard-code URLs directly.
 */

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: 'auth/login',
    LOGOUT: 'auth/logout',
    REFRESH: 'auth/refresh',
    FORGOT_PASSWORD: 'auth/forgot-password',
    RESET_PASSWORD: 'auth/reset-password',
    ME: 'auth/me',
  },
  MEDICINES: {
    BASE: 'medicines',
    BY_ID: (id: number) => `medicines/${id}`,
    DEACTIVATE: (id: number) => `medicines/${id}/deactivate`,
    ACTIVATE: (id: number) => `medicines/${id}/activate`,
    SEARCH: 'medicines/search',
  },
  CATEGORIES: {
    BASE: 'categories',
    BY_ID: (id: number) => `categories/${id}`,
  },
  MANUFACTURERS: {
    BASE: 'manufacturers',
    BY_ID: (id: number) => `manufacturers/${id}`,
  },
  SUPPLIERS: {
    BASE: 'suppliers',
    BY_ID: (id: number) => `suppliers/${id}`,
    PURCHASE_HISTORY: (id: number) => `suppliers/${id}/purchase-history`,
  },
  INVENTORY: {
    BASE: 'inventory',
    BATCHES: 'inventory/batches',
    BATCH_BY_ID: (id: number) => `inventory/batches/${id}`,
    ADJUSTMENTS: 'inventory/adjustments',
    TRANSACTIONS: 'inventory/transactions',
    LOW_STOCK: 'inventory/low-stock',
    EXPIRING: 'inventory/expiring',
  },
  PURCHASE_ORDERS: {
    BASE: 'purchase-orders',
    BY_ID: (id: number) => `purchase-orders/${id}`,
    APPROVE: (id: number) => `purchase-orders/${id}/approve`,
    RECEIVE: (id: number) => `purchase-orders/${id}/receive`,
    CANCEL: (id: number) => `purchase-orders/${id}/cancel`,
  },
  SALES: {
    BASE: 'sales',
    BY_ID: (id: number) => `sales/${id}`,
    INVOICE: (id: number) => `sales/${id}/invoice`,
  },
  RETURNS: {
    BASE: 'returns',
    BY_ID: (id: number) => `returns/${id}`,
  },
  CUSTOMERS: {
    BASE: 'customers',
    BY_ID: (id: number) => `customers/${id}`,
    PURCHASE_HISTORY: (id: number) => `customers/${id}/purchase-history`,
  },
  ORDERS: {
    BASE: 'orders',
    BY_ID: (id: number) => `orders/${id}`,
    CONFIRM: (id: number) => `orders/${id}/confirm`,
    CANCEL: (id: number) => `orders/${id}/cancel`,
    DELIVER: (id: number) => `orders/${id}/deliver`,
  },
  PRESCRIPTIONS: {
    BASE: 'prescriptions',
    BY_ID: (id: number) => `prescriptions/${id}`,
    APPROVE: (id: number) => `prescriptions/${id}/approve`,
    REJECT: (id: number) => `prescriptions/${id}/reject`,
  },
  NOTIFICATIONS: {
    BASE: 'notifications',
    MARK_READ: (id: number) => `notifications/${id}/read`,
    MARK_ALL_READ: 'notifications/read-all',
  },
  REPORTS: {
    SALES_DAILY: 'reports/sales/daily',
    SALES_MONTHLY: 'reports/sales/monthly',
    INVENTORY: 'reports/inventory',
    LOW_STOCK: 'reports/inventory/low-stock',
    EXPIRY: 'reports/inventory/expiry',
    PURCHASES: 'reports/purchases',
    CUSTOMERS: 'reports/customers',
  },
  USERS: {
    BASE: 'users',
    BY_ID: (id: number) => `users/${id}`,
    ACTIVATE: (id: number) => `users/${id}/activate`,
    DEACTIVATE: (id: number) => `users/${id}/deactivate`,
  },
  ROLES: {
    BASE: 'roles',
    BY_ID: (id: number) => `roles/${id}`,
    PERMISSIONS: 'roles/permissions',
  },
} as const;
