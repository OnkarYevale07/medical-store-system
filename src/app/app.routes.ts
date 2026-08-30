import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { noAuthGuard } from './core/guards/permission.guard';
import { permissionGuard } from './core/guards/permission.guard';
import { PERMISSIONS } from './core/constants/permission.constants';
import { ShellComponent } from './layout/shell/shell.component';

/**
 * Application Route Tree
 *
 * Structure:
 *  /login                    → LoginPage (eager, no auth required)
 *  /                         → ShellComponent (authGuard)
 *    /dashboard              → DashboardPage
 *    /medicines              → MedicinesListPage (lazy, Phase 5)
 *    ...
 *
 * WHY LAZY LOADING?
 *  Each feature is loaded on demand. Initial bundle only contains:
 *  - App bootstrap code
 *  - Login page
 *  - Shell (sidebar + header)
 *
 *  This significantly reduces initial load time.
 *  Feature bundles load only when navigated to.
 *
 * WHY authGuard ON SHELL INSTEAD OF EACH ROUTE?
 *  The shell route acts as a gateway for all protected routes.
 *  A single authGuard here protects all children without repeating it.
 *  permissionGuard is still applied per-route for fine-grained control.
 */
export const routes: Routes = [
  // ── Public routes (no auth required) ────────────────────────────────────
  {
    path: 'login',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./features/auth/pages/login/login.page').then(m => m.LoginPage),
    title: 'Sign In — MediStore',
  },

  // ── Protected routes (auth required) ────────────────────────────────────
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [

      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.page').then(m => m.DashboardPage),
        title: 'Dashboard — MediStore',
        data: { breadcrumb: 'Dashboard' },
      },

      // Medicines
      {
        path: 'medicines',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.MEDICINE_READ, breadcrumb: 'Medicines' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/medicines/pages/medicine-list/medicine-list.page')
                .then(m => m.MedicineListPage),
            title: 'Medicines — MediStore',
          },
          {
            path: 'new',
            canActivate: [permissionGuard],
            data: { permission: PERMISSIONS.MEDICINE_CREATE },
            loadComponent: () =>
              import('./features/medicines/pages/medicine-create/medicine-create.page')
                .then(m => m.MedicineCreatePage),
            title: 'Add Medicine — MediStore',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/medicines/pages/medicine-detail/medicine-detail.page')
                .then(m => m.MedicineDetailPage),
            title: 'Medicine Details — MediStore',
          },
          {
            path: ':id/edit',
            canActivate: [permissionGuard],
            data: { permission: PERMISSIONS.MEDICINE_UPDATE },
            loadComponent: () =>
              import('./features/medicines/pages/medicine-edit/medicine-edit.page')
                .then(m => m.MedicineEditPage),
            title: 'Edit Medicine — MediStore',
          },
        ],
      },

      // Categories
      {
        path: 'categories',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.CATEGORY_READ, breadcrumb: 'Categories' },
        loadComponent: () =>
          import('./features/categories/categories.page').then(m => m.CategoriesPage),
        title: 'Categories — MediStore',
      },

      // Manufacturers
      {
        path: 'manufacturers',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.MANUFACTURER_READ, breadcrumb: 'Manufacturers' },
        loadComponent: () =>
          import('./features/manufacturers/manufacturers.page').then(m => m.ManufacturersPage),
        title: 'Manufacturers — MediStore',
      },

      // Suppliers
      {
        path: 'suppliers',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.SUPPLIER_READ, breadcrumb: 'Suppliers' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/suppliers/pages/supplier-list/supplier-list.page')
                .then(m => m.SupplierListPage),
            title: 'Suppliers — MediStore',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/suppliers/pages/supplier-detail/supplier-detail.page')
                .then(m => m.SupplierDetailPage),
            title: 'Supplier Details — MediStore',
          },
        ],
      },

      // Inventory
      {
        path: 'inventory',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.INVENTORY_READ, breadcrumb: 'Inventory' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/inventory/pages/inventory-list/inventory-list.page')
                .then(m => m.InventoryListPage),
            title: 'Inventory — MediStore',
          },
          {
            path: 'batches',
            loadComponent: () =>
              import('./features/inventory/pages/batch-list/batch-list.page')
                .then(m => m.BatchListPage),
            title: 'Batches — MediStore',
          },
          {
            path: 'adjustments',
            loadComponent: () =>
              import('./features/inventory/pages/stock-adjustments/stock-adjustments.page')
                .then(m => m.StockAdjustmentsPage),
            title: 'Stock Adjustments — MediStore',
          },
          {
            path: 'transactions',
            loadComponent: () =>
              import('./features/inventory/pages/stock-transactions/stock-transactions.page')
                .then(m => m.StockTransactionsPage),
            title: 'Stock Transactions — MediStore',
          },
        ],
      },

      // Expiry Management
      {
        path: 'expiry',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.INVENTORY_READ, breadcrumb: 'Expiry Management' },
        loadComponent: () =>
          import('./features/expiry-management/expiry-management.page')
            .then(m => m.ExpiryManagementPage),
        title: 'Expiry Management — MediStore',
      },

      // Purchase Orders
      {
        path: 'purchases',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.PURCHASE_READ, breadcrumb: 'Purchase Orders' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/purchase-orders/pages/purchase-list/purchase-list.page')
                .then(m => m.PurchaseListPage),
            title: 'Purchase Orders — MediStore',
          },
          {
            path: 'new',
            canActivate: [permissionGuard],
            data: { permission: PERMISSIONS.PURCHASE_CREATE },
            loadComponent: () =>
              import('./features/purchase-orders/pages/purchase-create/purchase-create.page')
                .then(m => m.PurchaseCreatePage),
            title: 'Create Purchase Order — MediStore',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/purchase-orders/pages/purchase-detail/purchase-detail.page')
                .then(m => m.PurchaseDetailPage),
            title: 'Purchase Order — MediStore',
          },
        ],
      },

      // POS
      {
        path: 'pos',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.POS_ACCESS, breadcrumb: 'POS Billing' },
        loadComponent: () =>
          import('./features/pos/pos.page').then(m => m.PosPage),
        title: 'POS Billing — MediStore',
      },

      // Sales
      {
        path: 'sales',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.SALES_READ, breadcrumb: 'Sales' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/sales/pages/sales-list/sales-list.page')
                .then(m => m.SalesListPage),
            title: 'Sales — MediStore',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/sales/pages/sale-detail/sale-detail.page')
                .then(m => m.SaleDetailPage),
            title: 'Sale Details — MediStore',
          },
          {
            path: ':id/invoice',
            loadComponent: () =>
              import('./features/sales/pages/sale-invoice/sale-invoice.page')
                .then(m => m.SaleInvoicePage),
            title: 'Invoice — MediStore',
          },
        ],
      },

      // Returns
      {
        path: 'returns',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.SALES_RETURN, breadcrumb: 'Returns' },
        loadComponent: () =>
          import('./features/returns/returns.page').then(m => m.ReturnsPage),
        title: 'Returns — MediStore',
      },

      // Customers
      {
        path: 'customers',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.CUSTOMER_READ, breadcrumb: 'Customers' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/customers/pages/customer-list/customer-list.page')
                .then(m => m.CustomerListPage),
            title: 'Customers — MediStore',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/customers/pages/customer-detail/customer-detail.page')
                .then(m => m.CustomerDetailPage),
            title: 'Customer Details — MediStore',
          },
        ],
      },

      // Online Orders
      {
        path: 'orders',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.ORDER_READ, breadcrumb: 'Online Orders' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/online-orders/pages/order-list/order-list.page')
                .then(m => m.OrderListPage),
            title: 'Online Orders — MediStore',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/online-orders/pages/order-detail/order-detail.page')
                .then(m => m.OrderDetailPage),
            title: 'Order Details — MediStore',
          },
        ],
      },

      // Prescriptions
      {
        path: 'prescriptions',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.PRESCRIPTION_READ, breadcrumb: 'Prescriptions' },
        loadComponent: () =>
          import('./features/prescriptions/prescriptions.page').then(m => m.PrescriptionsPage),
        title: 'Prescriptions — MediStore',
      },

      // Notifications
      {
        path: 'notifications',
        data: { breadcrumb: 'Notifications' },
        loadComponent: () =>
          import('./features/notifications/notifications.page').then(m => m.NotificationsPage),
        title: 'Notifications — MediStore',
      },

      // Reports
      {
        path: 'reports',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.REPORTS_READ, breadcrumb: 'Reports' },
        loadComponent: () =>
          import('./features/reports/reports.page').then(m => m.ReportsPage),
        title: 'Reports — MediStore',
      },

      // Users
      {
        path: 'users',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.USER_READ, breadcrumb: 'Users' },
        loadComponent: () =>
          import('./features/users/users.page').then(m => m.UsersPage),
        title: 'Users — MediStore',
      },

      // Roles
      {
        path: 'roles',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.ROLE_READ, breadcrumb: 'Roles & Permissions' },
        loadComponent: () =>
          import('./features/roles/roles.page').then(m => m.RolesPage),
        title: 'Roles & Permissions — MediStore',
      },

      // Settings
      {
        path: 'settings',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.SETTINGS_READ, breadcrumb: 'Settings' },
        loadComponent: () =>
          import('./features/settings/settings.page').then(m => m.SettingsPage),
        title: 'Settings — MediStore',
      },

      // Default redirect
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // Catch-all → redirect to dashboard (auth guard will redirect to login if needed)
  { path: '**', redirectTo: 'dashboard' },
];
