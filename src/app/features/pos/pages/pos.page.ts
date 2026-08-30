import { ChangeDetectionStrategy, Component, computed, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideShoppingCart,
  LucidePlus,
  LucideMinus,
  LucideTrash2,
  LucidePrinter,
  LucideUser,
  LucideShieldAlert,
} from '@lucide/angular';

import { PosFacade, PosCartItem } from '../services/pos.facade';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../layout/breadcrumbs/breadcrumbs.component';
import { SearchInputComponent } from '../../../shared/components/search-input/search-input.component';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../shared/pipes/currency-inr.pipe';
import { ExpiryStatusPipe } from '../../../shared/pipes/expiry-status.pipe';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LucideShoppingCart,
    LucidePlus,
    LucideMinus,
    LucideTrash2,
    LucidePrinter,
    LucideUser,
    LucideShieldAlert,
    SearchInputComponent,
    BadgeComponent,
    ModalComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pos-layout">

      <!-- Top Header & Fast Navigation -->
      <div class="pos-top-bar card p-3">
        <div class="flex items-center gap-3">
          <div class="pos-icon-box">
            <svg lucideShoppingCart [size]="20"></svg>
          </div>
          <div>
            <h1 class="pos-title">Fast POS Billing Counter</h1>
            <p class="pos-subtitle">Indian GST Invoicing • FEFO Auto-Batch • Schedule H/H1 Audited</p>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <span class="shortcut-pill"><kbd>F2</kbd> Search</span>
          <span class="shortcut-pill"><kbd>F9</kbd> Pay & Print</span>
          <span class="shortcut-pill"><kbd>Esc</kbd> Clear</span>
          <a routerLink="/pos/sales" class="btn btn-sm btn-secondary">
            Sales Invoices Ledger
          </a>
        </div>
      </div>

      <!-- Main 2-Column POS Workspace -->
      <div class="pos-workspace">

        <!-- Left Column: Search & Product Catalog Grid (62%) -->
        <div class="pos-products-panel">

          <!-- Search & Category Filters -->
          <div class="card p-3 mb-3">
            <app-search-input
              id="posSearchInput"
              placeholder="Scan Barcode or Search by Medicine, Formula, SKU... (F2)"
              (searchChange)="facade.searchTerm.set($event)"
            />

            <!-- Category Filter Chips -->
            <div class="category-chips mt-3">
              <button
                type="button"
                class="category-chip"
                [class.category-chip--active]="facade.selectedCategoryId() === null"
                (click)="facade.selectedCategoryId.set(null)"
              >
                All Categories
              </button>
              @for (cat of categories(); track cat.id) {
                <button
                  type="button"
                  class="category-chip"
                  [class.category-chip--active]="facade.selectedCategoryId() === cat.id"
                  (click)="facade.selectedCategoryId.set(cat.id)"
                >
                  {{ cat.name }}
                </button>
              }
            </div>
          </div>

          <!-- Medicines Grid -->
          <div class="pos-medicines-grid">
            @if (medicines().length === 0) {
              <div class="card p-8 text-center col-span-full">
                <p class="text-muted text-sm">No medicines found matching your search query.</p>
              </div>
            } @else {
              @for (med of medicines(); track med.id) {
                <div
                  class="card medicine-pos-card"
                  [class.medicine-pos-card--disabled]="med.availableStock === 0"
                  (click)="onMedicineCardClick(med)"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <h4 class="med-brand-name">{{ med.brandName }}</h4>
                      <p class="med-generic-name">{{ med.genericName }} • {{ med.strength }}</p>
                    </div>
                    @if (med.scheduleType === 'Schedule H1') {
                      <app-badge variant="danger" size="sm">H1</app-badge>
                    } @else if (med.scheduleType === 'Schedule H') {
                      <app-badge variant="warning" size="sm">H</app-badge>
                    } @else if (med.requiresPrescription) {
                      <app-badge variant="purple" size="sm">Rx</app-badge>
                    }
                  </div>

                  <div class="med-batch-meta mt-2">
                    @if (med.activeBatch) {
                      <div class="flex items-center justify-between text-xs text-muted">
                        <span>Batch: <strong class="text-primary">{{ med.activeBatch.batchNumber }}</strong></span>
                        <span>Exp: <strong>{{ med.activeBatch.expiryDate }}</strong></span>
                      </div>
                    } @else {
                      <span class="text-xs text-danger font-medium">No active unexpired batches</span>
                    }
                  </div>

                  <div class="med-card-footer mt-3 flex items-center justify-between">
                    <div>
                      <span class="text-xs text-muted block">MRP: {{ med.mrp | currencyInr }}</span>
                      <span class="font-bold text-base text-primary">{{ med.saleRate | currencyInr }}</span>
                    </div>

                    <div class="text-right">
                      <span
                        class="stock-badge"
                        [class.stock-badge--low]="med.availableStock > 0 && med.availableStock <= med.minStockLevel"
                        [class.stock-badge--out]="med.availableStock === 0"
                      >
                        {{ med.availableStock > 0 ? med.availableStock + ' in stock' : 'Out of Stock' }}
                      </span>
                    </div>
                  </div>
                </div>
              }
            }
          </div>

        </div>

        <!-- Right Column: Active Cart & Fast Checkout (38%) -->
        <div class="pos-cart-panel card">

          <!-- Cart Top: Customer & Rx Bar -->
          <div class="cart-header p-4 border-b">
            <div class="flex items-center justify-between mb-2">
              <span class="font-bold text-sm text-primary flex items-center gap-1.5">
                <svg lucideUser [size]="16"></svg>
                Customer Details
              </span>
              @if (selectedCustomer()) {
                <span class="text-xs font-semibold text-success">Points: {{ selectedCustomer()?.loyaltyPoints || 0 }}</span>
              }
            </div>

            <div class="grid grid-cols-2 gap-2">
              <select
                class="select text-xs"
                [ngModel]="selectedCustomer()?.id"
                (ngModelChange)="onCustomerSelect($event)"
                aria-label="Select customer"
              >
                <option [ngValue]="null">Walk-in Customer</option>
                @for (c of customers(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }} ({{ c.phone }})</option>
                }
              </select>

              <input
                type="text"
                class="input text-xs"
                placeholder="Patient Name / Mobile"
                [ngModel]="facade.patientName()"
                (ngModelChange)="facade.patientName.set($event)"
              />
            </div>

            <!-- Schedule H/H1 Regulatory Prompt Box (Conditional) -->
            @if (facade.requiresPrescriptionAudit()) {
              <div class="rx-warning-box mt-3">
                <div class="flex items-center gap-1.5 text-xs font-bold text-danger mb-1">
                  <svg lucideShieldAlert [size]="14"></svg>
                  Schedule H/H1 Prescription Audit Required
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    class="input text-xs"
                    placeholder="Doctor Name (e.g. Dr. Kulkarni)"
                    [ngModel]="facade.doctorName()"
                    (ngModelChange)="facade.doctorName.set($event)"
                  />
                  <input
                    type="text"
                    class="input text-xs"
                    placeholder="Prescription #"
                    [ngModel]="facade.prescriptionNumber()"
                    (ngModelChange)="facade.prescriptionNumber.set($event)"
                  />
                </div>
              </div>
            }
          </div>

          <!-- Cart Items List -->
          <div class="cart-items-scroll">
            @if (cart().length === 0) {
              <div class="p-8 text-center text-muted">
                <svg lucideShoppingCart [size]="36" class="mx-auto text-subtle mb-2"></svg>
                <p class="font-semibold text-sm text-primary mb-1">Billing cart is empty</p>
                <p class="text-xs">Click medicines or scan barcode to add items.</p>
              </div>
            } @else {
              <div class="cart-items-list">
                @for (item of cart(); track item.medicine.id + '-' + item.batch.id; let i = $index) {
                  <div class="cart-item-row">
                    <div class="cart-item-info">
                      <p class="cart-item-name">{{ item.medicine.brandName }}</p>
                      <p class="cart-item-meta">
                        Batch: <strong>{{ item.batch.batchNumber }}</strong> •
                        Exp: {{ item.batch.expiryDate }} •
                        GST: {{ item.gstRate }}%
                      </p>
                    </div>

                    <div class="cart-item-controls">
                      <div class="stepper">
                        <button
                          type="button"
                          class="stepper-btn"
                          (click)="facade.updateQuantity(i, item.quantity - 1)"
                        >
                          <svg lucideMinus [size]="12"></svg>
                        </button>
                        <span class="stepper-value">{{ item.quantity }}</span>
                        <button
                          type="button"
                          class="stepper-btn"
                          (click)="facade.updateQuantity(i, item.quantity + 1)"
                        >
                          <svg lucidePlus [size]="12"></svg>
                        </button>
                      </div>

                      <div class="cart-item-price text-right">
                        <span class="font-bold text-sm text-primary block">
                          {{ item.total | currencyInr }}
                        </span>
                        <span class="text-xs text-muted">
                          {{ item.unitRate | currencyInr }}/pack
                        </span>
                      </div>

                      <button
                        type="button"
                        class="btn-icon-delete"
                        (click)="facade.removeFromCart(i)"
                        title="Remove item"
                      >
                        <svg lucideTrash2 [size]="14"></svg>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Cart Bottom: Sticky Financials & Tender Cash -->
          <div class="cart-footer p-4 border-t">

            <!-- Summary Breakdown -->
            <div class="cart-summary-breakdown text-xs">
              <div class="flex justify-between text-muted mb-1">
                <span>Subtotal ({{ cart().length }} Items):</span>
                <span class="font-semibold text-primary">{{ facade.subtotal() | currencyInr }}</span>
              </div>

              <div class="flex justify-between items-center text-muted mb-1">
                <span class="flex items-center gap-1">
                  Discount (%):
                  <input
                    type="number"
                    min="0"
                    max="50"
                    class="input input-discount"
                    [ngModel]="facade.discountPercent()"
                    (ngModelChange)="facade.discountPercent.set($event)"
                  />
                </span>
                <span class="font-semibold text-success">-{{ facade.discountAmount() | currencyInr }}</span>
              </div>

              <div class="flex justify-between text-muted mb-1">
                <span>GST Tax (CGST + SGST):</span>
                <span class="font-semibold text-secondary">+{{ facade.taxAmount() | currencyInr }}</span>
              </div>

              <div class="divider my-2"></div>

              <div class="flex justify-between items-baseline mb-3">
                <span class="font-bold text-base text-primary">Net Payable:</span>
                <span class="font-bold text-2xl text-primary">{{ facade.grandTotal() | currencyInr }}</span>
              </div>
            </div>

            <!-- Payment Method Chips -->
            <div class="payment-methods mb-3">
              <button
                type="button"
                class="pay-method-chip"
                [class.pay-method-chip--active]="facade.paymentMethod() === 'Cash'"
                (click)="facade.paymentMethod.set('Cash')"
              >
                Cash
              </button>
              <button
                type="button"
                class="pay-method-chip"
                [class.pay-method-chip--active]="facade.paymentMethod() === 'UPI'"
                (click)="facade.paymentMethod.set('UPI')"
              >
                UPI / QR
              </button>
              <button
                type="button"
                class="pay-method-chip"
                [class.pay-method-chip--active]="facade.paymentMethod() === 'Card'"
                (click)="facade.paymentMethod.set('Card')"
              >
                Card
              </button>
            </div>

            <!-- Quick Cash Tender Suggestions (If Cash) -->
            @if (facade.paymentMethod() === 'Cash' && facade.grandTotal() > 0) {
              <div class="quick-cash-row mb-3">
                <button type="button" class="cash-btn" (click)="onQuickCash(facade.grandTotal())">
                  Exact ({{ facade.grandTotal() | currencyInr }})
                </button>
                <button type="button" class="cash-btn" (click)="onQuickCash(100)">₹100</button>
                <button type="button" class="cash-btn" (click)="onQuickCash(200)">₹200</button>
                <button type="button" class="cash-btn" (click)="onQuickCash(500)">₹500</button>
                <button type="button" class="cash-btn" (click)="onQuickCash(2000)">₹2000</button>
              </div>

              <div class="flex items-center justify-between text-xs p-2 bg-subtle rounded mb-3">
                <span>Tendered: <strong>{{ (facade.tenderedAmount() || facade.grandTotal()) | currencyInr }}</strong></span>
                <span>Change Due: <strong class="text-success">{{ facade.changeDue() | currencyInr }}</strong></span>
              </div>
            }

            <!-- Big Checkout Button -->
            <div class="flex gap-2">
              <button
                type="button"
                class="btn btn-secondary flex-1"
                [disabled]="cart().length === 0"
                (click)="facade.clearCart()"
              >
                Clear (Esc)
              </button>
              <button
                type="button"
                class="btn btn-primary btn-checkout flex-2"
                [disabled]="cart().length === 0 || facade.loading()"
                (click)="onCompleteSale()"
              >
                <svg lucidePrinter [size]="18"></svg>
                Pay & Print (F9)
              </button>
            </div>

          </div>

        </div>

      </div>

      <!-- Thermal Receipt Preview Modal -->
      <app-modal
        [isOpen]="facade.receiptModalOpen()"
        title="Tax Invoice / Thermal Receipt"
        subtitle="GST Compliant 80mm Pharmaceutical Bill"
        size="md"
        (close)="facade.receiptModalOpen.set(false)"
      >
        @if (facade.completedSale(); as sale) {
          <div id="thermalReceipt" class="thermal-receipt">
            <div class="receipt-header text-center">
              <h2 class="store-name">{{ storeSettings().storeName }}</h2>
              <p class="store-address">{{ storeSettings().addressLine1 }}, {{ storeSettings().city }} - {{ storeSettings().pincode }}</p>
              <p class="store-contact">Phone: {{ storeSettings().contactPhone }} • Email: {{ storeSettings().contactEmail }}</p>
              <p class="store-license">
                GSTIN: <strong>{{ storeSettings().gstin }}</strong> | DL: <strong>{{ storeSettings().drugLicenseNumber }}</strong>
              </p>
            </div>

            <div class="receipt-divider"></div>

            <div class="receipt-meta">
              <div class="flex justify-between">
                <span>Invoice: <strong>{{ sale.invoiceNumber }}</strong></span>
                <span>Date: {{ sale.createdAt | date:'short' }}</span>
              </div>
              <div class="flex justify-between">
                <span>Customer: <strong>{{ sale.customerName }}</strong></span>
                <span>Cashier: {{ sale.cashierName }}</span>
              </div>
              @if (sale.doctorName) {
                <div class="flex justify-between text-xs text-secondary mt-1">
                  <span>Dr: <strong>{{ sale.doctorName }}</strong></span>
                  <span>Rx: <strong>{{ sale.prescriptionNumber || 'N/A' }}</strong></span>
                </div>
              }
            </div>

            <div class="receipt-divider"></div>

            <table class="receipt-table" aria-label="Receipt items">
              <thead>
                <tr>
                  <th style="width: 42%">Item / Batch</th>
                  <th style="width: 14%" class="text-right">Qty</th>
                  <th style="width: 20%" class="text-right">Rate</th>
                  <th style="width: 24%" class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                @for (item of sale.items; track item.id) {
                  <tr>
                    <td>
                      <span class="block font-semibold">{{ item.medicineName }}</span>
                      <span class="text-xs text-muted">B: {{ item.batchNumber }} | Exp: {{ item.expiryDate }}</span>
                    </td>
                    <td class="text-right">{{ item.quantity }}</td>
                    <td class="text-right">{{ item.unitPrice | currencyInr }}</td>
                    <td class="text-right font-semibold">{{ item.totalAmount | currencyInr }}</td>
                  </tr>
                }
              </tbody>
            </table>

            <div class="receipt-divider"></div>

            <div class="receipt-totals">
              <div class="flex justify-between">
                <span>Subtotal:</span>
                <span>{{ sale.subtotal | currencyInr }}</span>
              </div>
              @if (sale.discountAmount > 0) {
                <div class="flex justify-between text-success">
                  <span>Discount ({{ sale.discountPercent }}%):</span>
                  <span>-{{ sale.discountAmount | currencyInr }}</span>
                </div>
              }
              <div class="flex justify-between text-secondary">
                <span>Total GST:</span>
                <span>{{ sale.taxTotal | currencyInr }}</span>
              </div>
              <div class="receipt-divider"></div>
              <div class="flex justify-between font-bold text-lg">
                <span>TOTAL:</span>
                <span>{{ sale.grandTotal | currencyInr }}</span>
              </div>
              <div class="flex justify-between text-xs text-muted mt-1">
                <span>Paid Mode: {{ sale.paymentMethod }}</span>
                <span>Tendered: {{ (sale.amountReceived || sale.grandTotal) | currencyInr }}</span>
              </div>
              @if (sale.changeGiven && sale.changeGiven > 0) {
                <div class="flex justify-between text-xs text-muted">
                  <span>Change Returned:</span>
                  <span>{{ sale.changeGiven | currencyInr }}</span>
                </div>
              }
            </div>

            <div class="receipt-divider"></div>

            <div class="receipt-footer text-center">
              <p class="text-xs text-muted mb-1">Medicines once sold cannot be returned without original cash memo.</p>
              <p class="text-xs font-semibold">Wish You a Speedy Recovery! Thank You!</p>
            </div>
          </div>
        }

        <div modal-footer class="flex items-center justify-between w-full">
          <button type="button" class="btn btn-secondary" (click)="facade.receiptModalOpen.set(false)">
            Close
          </button>
          <button type="button" class="btn btn-primary" (click)="printReceipt()">
            <svg lucidePrinter [size]="16"></svg>
            Print Receipt (80mm)
          </button>
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .pos-layout {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 80px);
      gap: 0.75rem;
    }

    .pos-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .pos-icon-box {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400));
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .pos-title {
      font-size: 1.125rem;
      font-weight: 800;
      color: var(--text-primary);
      margin: 0;
    }

    .pos-subtitle {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin: 0;
    }

    .shortcut-pill {
      font-size: 0.75rem;
      color: var(--text-muted);
      background-color: var(--bg-subtle);
      border: 1px solid var(--border-default);
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);

      kbd {
        font-family: monospace;
        font-weight: 700;
        color: var(--text-primary);
      }
    }

    .pos-workspace {
      display: grid;
      grid-template-columns: 1.6fr 1fr;
      gap: 0.75rem;
      flex: 1;
      min-height: 0;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
        height: auto;
      }
    }

    .pos-products-panel {
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow-y: auto;
    }

    .category-chips {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      overflow-x: auto;
      padding-bottom: 0.25rem;
    }

    .category-chip {
      padding: 0.3rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      border: 1px solid var(--border-default);
      background: none;
      color: var(--text-secondary);
      cursor: pointer;
      white-space: nowrap;
      transition: all 150ms ease;

      &:hover {
        background-color: var(--bg-subtle);
        color: var(--text-primary);
      }
    }

    .category-chip--active {
      background-color: var(--color-brand-600) !important;
      border-color: var(--color-brand-600) !important;
      color: white !important;
    }

    .pos-medicines-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 0.75rem;
      overflow-y: auto;
      flex: 1;
      padding-right: 0.25rem;
    }

    .medicine-pos-card {
      padding: 0.875rem;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 180ms ease;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      &:hover {
        border-color: var(--color-brand-500);
        box-shadow: var(--shadow-md);
        transform: translateY(-2px);
      }
    }

    .medicine-pos-card--disabled {
      opacity: 0.55;
      cursor: not-allowed;
      &:hover {
        transform: none;
        box-shadow: none;
      }
    }

    .med-brand-name {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .med-generic-name {
      font-size: 0.6875rem;
      color: var(--text-muted);
      margin: 0.125rem 0 0;
    }

    .stock-badge {
      display: inline-block;
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--color-success-600);
      background-color: var(--status-success-bg);
      padding: 0.15rem 0.45rem;
      border-radius: 9999px;
    }

    .stock-badge--low {
      color: var(--color-warning-600);
      background-color: var(--status-warning-bg);
    }

    .stock-badge--out {
      color: var(--color-danger-600);
      background-color: var(--status-danger-bg);
    }

    .pos-cart-panel {
      display: flex;
      flex-direction: column;
      min-height: 0;
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .rx-warning-box {
      background-color: var(--status-danger-bg);
      border: 1px solid var(--color-danger-500);
      border-radius: var(--radius-sm);
      padding: 0.5rem;
    }

    .cart-items-scroll {
      flex: 1;
      overflow-y: auto;
      min-height: 160px;
    }

    .cart-item-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.625rem 1rem;
      border-bottom: 1px solid var(--border-subtle);
      gap: 0.75rem;

      &:hover {
        background-color: var(--bg-subtle);
      }
    }

    .cart-item-info {
      flex: 1;
      min-width: 0;
    }

    .cart-item-name {
      font-size: 0.8125rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cart-item-meta {
      font-size: 0.6875rem;
      color: var(--text-muted);
      margin: 0;
    }

    .cart-item-controls {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      flex-shrink: 0;
    }

    .stepper {
      display: flex;
      align-items: center;
      border: 1px solid var(--border-default);
      border-radius: var(--radius-sm);
      background-color: var(--bg-surface);
      overflow: hidden;
    }

    .stepper-btn {
      width: 24px;
      height: 24px;
      border: none;
      background: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);

      &:hover {
        background-color: var(--bg-subtle);
        color: var(--color-brand-600);
      }
    }

    .stepper-value {
      width: 28px;
      text-align: center;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .btn-icon-delete {
      border: none;
      background: none;
      cursor: pointer;
      color: var(--text-muted);
      padding: 0.25rem;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        color: var(--color-danger-600);
      }
    }

    .input-discount {
      width: 50px;
      padding: 0.15rem 0.3rem;
      font-size: 0.75rem;
      text-align: center;
    }

    .payment-methods {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.375rem;
    }

    .pay-method-chip {
      padding: 0.4rem;
      border-radius: var(--radius-sm);
      font-size: 0.75rem;
      font-weight: 700;
      border: 1px solid var(--border-default);
      background-color: var(--bg-surface);
      color: var(--text-secondary);
      cursor: pointer;
      text-align: center;

      &:hover {
        background-color: var(--bg-subtle);
      }
    }

    .pay-method-chip--active {
      background-color: var(--color-brand-600) !important;
      color: white !important;
      border-color: var(--color-brand-600) !important;
    }

    .quick-cash-row {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      overflow-x: auto;
    }

    .cash-btn {
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);
      font-size: 0.6875rem;
      font-weight: 700;
      border: 1px solid var(--border-default);
      background-color: var(--bg-subtle);
      color: var(--text-secondary);
      cursor: pointer;
      white-space: nowrap;

      &:hover {
        background-color: var(--color-brand-50);
        color: var(--color-brand-600);
      }
    }

    .btn-checkout {
      background: linear-gradient(135deg, var(--color-success-600), #16a34a);
      color: white;
      font-size: 0.9375rem;
      font-weight: 800;
      border: none;
      padding: 0.625rem 1.25rem;

      &:hover {
        background: linear-gradient(135deg, #16a34a, #15803d);
      }
    }

    .flex-2 { flex: 2; }
    .divider { height: 1px; background-color: var(--border-default); }

    /* ─── Thermal Receipt Styling ─── */
    .thermal-receipt {
      font-family: 'Courier New', Courier, monospace;
      font-size: 0.8125rem;
      color: #000;
      padding: 1rem;
      background-color: #fff;
    }

    .receipt-header {
      margin-bottom: 0.5rem;
    }

    .store-name {
      font-size: 1.125rem;
      font-weight: 900;
      margin: 0;
    }

    .store-address, .store-contact, .store-license {
      font-size: 0.6875rem;
      margin: 0.125rem 0;
    }

    .receipt-divider {
      border-top: 1px dashed #000;
      margin: 0.5rem 0;
    }

    .receipt-meta {
      font-size: 0.75rem;
    }

    .receipt-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.75rem;

      th {
        border-bottom: 1px solid #000;
        padding: 0.25rem 0;
        text-align: left;
      }

      td {
        padding: 0.25rem 0;
      }
    }

    .receipt-totals {
      font-size: 0.75rem;
    }
  `],
})
export class PosPage {
  protected readonly facade = inject(PosFacade);

  protected readonly medicines = computed(() => this.facade.posMedicines());
  protected readonly categories = computed(() => this.facade.categories());
  protected readonly customers = computed(() => this.facade.customers());
  protected readonly cart = computed(() => this.facade.cart());
  protected readonly selectedCustomer = computed(() => this.facade.selectedCustomer());
  protected readonly storeSettings = computed(() => this.facade.storeSettings());

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcuts(event: KeyboardEvent): void {
    if (event.key === 'F2') {
      event.preventDefault();
      const el = document.getElementById('posSearchInput') as HTMLInputElement;
      if (el) el.focus();
    } else if (event.key === 'F9') {
      event.preventDefault();
      this.onCompleteSale();
    } else if (event.key === 'Escape') {
      if (this.facade.receiptModalOpen()) {
        this.facade.receiptModalOpen.set(false);
      }
    }
  }

  onMedicineCardClick(medicine: any): void {
    if (medicine.availableStock === 0) return;
    this.facade.addToCart(medicine, medicine.activeBatch);
  }

  onCustomerSelect(customerId: number | null): void {
    const cust = customerId ? this.customers().find(c => c.id === customerId) : null;
    this.facade.selectedCustomer.set(cust || null);
    if (cust) {
      this.facade.patientName.set(cust.name);
    }
  }

  onQuickCash(amount: number): void {
    this.facade.tenderedAmount.set(amount);
  }

  onCompleteSale(): void {
    this.facade.checkout();
  }

  printReceipt(): void {
    window.print();
  }
}
