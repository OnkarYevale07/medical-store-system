import { ChangeDetectionStrategy, Component, Input, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucidePackage,
  LucideTruck,
  LucideCheckCircle,
  LucideShieldCheck,
  LucideClock,
  LucideXCircle,
} from '@lucide/angular';

import { OrderFacade } from '../../services/order.facade';
import { OnlineOrderStatus } from '../../../../core/models/order.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideArrowLeft,
    LucidePackage,
    LucideTruck,
    LucideCheckCircle,
    LucideShieldCheck,
    LucideXCircle,
    BreadcrumbsComponent,
    BadgeComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs()" />

      @if (order()) {
        <!-- Header Banner -->
        <div class="detail-header-card card p-6">
          <div class="flex items-center gap-4">
            <div class="order-hero-icon">
              <svg lucidePackage [size]="28"></svg>
            </div>
            <div>
              <div class="flex items-center gap-3">
                <h1 class="detail-title">{{ order()?.orderNumber }}</h1>
                @switch (order()?.status) {
                  @case ('Delivered') {
                    <app-badge variant="success" size="md" [showDot]="true">Delivered</app-badge>
                  }
                  @case ('Out for Delivery') {
                    <app-badge variant="purple" size="md" [showDot]="true">Out for Delivery</app-badge>
                  }
                  @case ('Processing') {
                    <app-badge variant="info" size="md">In Packaging</app-badge>
                  }
                  @case ('New') {
                    <app-badge variant="warning" size="md" [showDot]="true">New Order</app-badge>
                  }
                  @default {
                    <app-badge variant="danger" size="md">Cancelled</app-badge>
                  }
                }
              </div>
              <p class="text-secondary text-sm mt-1 mb-0">
                Customer: <strong class="text-primary">{{ order()?.customerName }}</strong> ({{ order()?.customerPhone }}) •
                Placed: <strong>{{ order()?.createdAt | date:'medium' }}</strong>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3 flex-wrap">
            <a routerLink="/online-orders" class="btn btn-secondary">
              <svg lucideArrowLeft [size]="16"></svg>
              Back
            </a>

            <!-- Status Transition Buttons -->
            @if (order()?.status === 'New' || order()?.status === 'Under Review') {
              <button type="button" class="btn btn-primary" (click)="onSetStatus('Processing')">
                <svg lucidePackage [size]="16"></svg>
                Approve & Pack
              </button>
            }

            @if (order()?.status === 'Processing' || order()?.status === 'Approved') {
              <button type="button" class="btn btn-primary" (click)="onSetStatus('Out for Delivery')">
                <svg lucideTruck [size]="16"></svg>
                Dispatch for Delivery
              </button>
            }

            @if (order()?.status === 'Out for Delivery' || order()?.status === 'Ready for Pickup') {
              <button type="button" class="btn btn-primary" (click)="onSetStatus('Delivered')">
                <svg lucideCheckCircle [size]="16"></svg>
                Mark as Delivered
              </button>
            }

            @if (order()?.status !== 'Delivered' && order()?.status !== 'Cancelled') {
              <button type="button" class="btn btn-danger" (click)="onSetStatus('Cancelled')">
                <svg lucideXCircle [size]="16"></svg>
                Cancel
              </button>
            }
          </div>
        </div>

        <!-- 2-Column Section -->
        <div class="grid grid-cols-2 gap-4 mt-4">

          <!-- Left: Customer & Shipping Details -->
          <div class="card p-6">
            <h3 class="section-title">Shipping & Delivery Details</h3>

            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Customer Name</span>
                <span class="info-value font-bold text-primary">{{ order()?.customerName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Contact Phone</span>
                <span class="info-value font-mono">{{ order()?.customerPhone }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Fulfillment Mode</span>
                <span class="info-value">
                  <app-badge variant="info" size="sm">{{ order()?.deliveryType }}</app-badge>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Delivery Address</span>
                <span class="info-value text-secondary">
                  {{ order()?.deliveryAddress || 'Store Pickup at Pharmacy Counter' }}
                  @if (order()?.deliveryPincode) {
                    - {{ order()?.deliveryPincode }}
                  }
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Payment Status</span>
                <span class="info-value font-bold text-success">{{ order()?.paymentStatus }}</span>
              </div>
            </div>
          </div>

          <!-- Right: Prescription Audit -->
          <div class="card p-6">
            <h3 class="section-title">Prescription Compliance Check</h3>

            @if (order()?.prescriptionUrl) {
              <div class="p-4 bg-subtle rounded border flex flex-col gap-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-bold text-primary flex items-center gap-1.5">
                    <svg lucideShieldCheck [size]="18" class="text-success"></svg>
                    Prescription Uploaded by Patient
                  </span>
                  <app-badge [variant]="order()?.isPrescriptionVerified ? 'success' : 'warning'" size="sm">
                    {{ order()?.isPrescriptionVerified ? 'Pharmacist Verified' : 'Pending Review' }}
                  </app-badge>
                </div>
                <p class="text-xs text-muted mb-0">Doctor prescription document attached with this digital order.</p>
                <div class="flex gap-2 mt-2">
                  <a [href]="order()?.prescriptionUrl" target="_blank" class="btn btn-sm btn-secondary">
                    View Uploaded Document
                  </a>
                </div>
              </div>
            } @else {
              <div class="p-4 bg-subtle rounded text-center text-muted text-sm">
                No prescription required / attached for this order.
              </div>
            }
          </div>

        </div>

        <!-- Ordered Items Table -->
        <div class="card p-6 mt-4">
          <h3 class="section-title mb-4">Ordered Medicines & Packaging Checklist</h3>

          <div class="table-container border-0 shadow-none">
            <table class="table" aria-label="Order items">
              <thead>
                <tr>
                  <th>Medicine Formulation</th>
                  <th>Dosage / Pack</th>
                  <th>Assigned Batch</th>
                  <th class="text-right">Qty</th>
                  <th class="text-right">Unit Price</th>
                  <th class="text-right">Line Total</th>
                </tr>
              </thead>
              <tbody>
                @for (item of order()?.items; track item.id) {
                  <tr>
                    <td class="font-semibold text-primary">{{ item.medicineName }}</td>
                    <td class="text-secondary text-sm">{{ item.dosageForm }} ({{ item.packSize }})</td>
                    <td class="font-mono text-sm font-bold">{{ item.batchAssigned || 'Auto-FEFO' }}</td>
                    <td class="text-right font-bold">{{ item.quantity }}</td>
                    <td class="text-right">{{ item.unitPrice | currencyInr }}</td>
                    <td class="text-right font-bold text-primary">{{ item.totalPrice | currencyInr }}</td>
                  </tr>
                }
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="4" class="text-right font-semibold text-muted">Subtotal:</td>
                  <td colspan="2" class="text-right font-semibold">{{ order()?.subtotal | currencyInr }}</td>
                </tr>
                <tr>
                  <td colspan="4" class="text-right font-semibold text-muted">Delivery Charges:</td>
                  <td colspan="2" class="text-right font-semibold text-secondary">{{ order()?.deliveryFee | currencyInr }}</td>
                </tr>
                <tr class="font-bold text-base">
                  <td colspan="4" class="text-right text-primary">Grand Total:</td>
                  <td colspan="2" class="text-right text-primary text-lg">{{ order()?.grandTotal | currencyInr }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

      } @else {
        <div class="card p-12 text-center">
          <p class="text-lg font-semibold text-primary">Order not found</p>
          <p class="text-sm text-muted mt-2">The order ID {{ id }} was not found.</p>
          <a routerLink="/online-orders" class="btn btn-primary mt-4">Return to Online Orders</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-header-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .order-hero-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400));
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .detail-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-primary);
      margin: 0;
      line-height: 1.2;
    }

    .info-list {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }

    .info-item {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
      font-size: 0.875rem;

      &:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }
    }

    .info-label {
      color: var(--text-muted);
      width: 40%;
    }

    .info-value {
      color: var(--text-primary);
      width: 60%;
      text-align: right;
    }

    .p-4 { padding: 1rem; }
    .p-6 { padding: 1.5rem; }
    .p-12 { padding: 3rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-4 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .border { border: 1px solid var(--border-default); }
    .border-0 { border: none !important; }
    .shadow-none { box-shadow: none !important; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .text-success { color: var(--color-success-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .text-base { font-size: 1rem; }
    .text-lg { font-size: 1.125rem; }
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .flex-wrap { flex-wrap: wrap; }
  `],
})
export class OrderDetailPage {
  @Input() id!: string;

  protected readonly facade = inject(OrderFacade);

  protected readonly order = computed(() => this.facade.getOrderById(Number(this.id)));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Online Orders', route: '/online-orders' },
    { label: this.order()?.orderNumber || 'Details' },
  ]);

  onSetStatus(status: OnlineOrderStatus): void {
    this.facade.updateStatus(Number(this.id), status);
  }
}
