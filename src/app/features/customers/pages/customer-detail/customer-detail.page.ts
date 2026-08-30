import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideUsers,
  LucideAward,
  LucideCreditCard,
  LucideFileCheck,
  LucidePlus,
  LucideCheckCircle,
  LucideXCircle,
  LucideEye,
} from '@lucide/angular';

import { CustomerFacade } from '../../services/customer.facade';
import { Prescription } from '../../../../core/models/customer.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucidePlus,
    LucideCheckCircle,
    LucideXCircle,
    BreadcrumbsComponent,
    StatCardComponent,
    BadgeComponent,
    ModalComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs()" />

      @if (customer()) {
        <!-- Header Banner -->
        <div class="detail-header-card card p-6">
          <div class="flex items-center gap-4">
            <div class="customer-hero-icon">
              <span class="font-bold text-xl">{{ (customer()?.name || 'C').charAt(0) }}</span>
            </div>
            <div>
              <div class="flex items-center gap-3">
                <h1 class="detail-title">{{ customer()?.name }}</h1>
                @if (customer()?.isActive) {
                  <app-badge variant="success" size="md" [showDot]="true">Active Patient</app-badge>
                } @else {
                  <app-badge variant="neutral" size="md">Inactive</app-badge>
                }
              </div>
              <p class="text-secondary text-sm mt-1 mb-0">
                Phone: <strong>{{ customer()?.phone }}</strong> •
                Location: <strong>{{ customer()?.city }}, {{ customer()?.pincode }}</strong>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <a routerLink="/customers" class="btn btn-secondary">
              <svg lucideArrowLeft [size]="16"></svg>
              Back
            </a>
            <button type="button" class="btn btn-primary" (click)="rxModalOpen.set(true)">
              <svg lucidePlus [size]="16"></svg>
              Upload Prescription
            </button>
          </div>
        </div>

        <!-- KPI Stats -->
        <div class="customer-stats-grid mt-4">
          <app-stat-card
            title="Lifetime Purchases"
            [value]="(customer()?.totalSpent || 0) | currencyInr"
            [subtitle]="sales().length + ' completed orders'"
            [icon]="LucideUsersIcon"
            iconBg="rgba(51, 153, 240, 0.12)"
            iconColor="var(--color-brand-600)"
          />
          <app-stat-card
            title="Loyalty Reward Points"
            [value]="customer()?.loyaltyPoints || 0"
            subtitle="Available store credit"
            [icon]="LucideAwardIcon"
            iconBg="rgba(245, 158, 11, 0.12)"
            iconColor="var(--color-warning-600)"
          />
          <app-stat-card
            title="Outstanding Dues"
            [value]="(customer()?.outstandingCredit || 0) | currencyInr"
            [subtitle]="(customer()?.outstandingCredit || 0) > 0 ? 'Pending payment' : 'No credit balance'"
            [icon]="LucideCreditCardIcon"
            iconBg="rgba(239, 68, 68, 0.12)"
            iconColor="var(--color-danger-600)"
          />
          <app-stat-card
            title="Prescriptions"
            [value]="(customer()?.prescriptions?.length || 0)"
            subtitle="Uploaded medical scripts"
            [icon]="LucideFileCheckIcon"
            iconBg="rgba(34, 197, 94, 0.12)"
            iconColor="var(--color-success-600)"
          />
        </div>

        <!-- 2-Column Section -->
        <div class="grid grid-cols-2 gap-4 mt-4">

          <!-- Left: Patient Details & Medical Notes -->
          <div class="card p-6">
            <h3 class="section-title">Patient Profile & Health Notes</h3>

            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Full Name</span>
                <span class="info-value font-bold text-primary">{{ customer()?.name }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Gender / Age</span>
                <span class="info-value">{{ customer()?.gender || 'N/A' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email</span>
                <span class="info-value text-secondary">{{ customer()?.email || '—' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Delivery Address</span>
                <span class="info-value text-secondary">{{ customer()?.address || '—' }}, {{ customer()?.city }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Allergies & Chronic</span>
                <span class="info-value">
                  @if (customer()?.allergies && (customer()?.allergies?.length || 0) > 0) {
                    <div class="flex gap-1 flex-wrap justify-end">
                      @for (a of customer()?.allergies; track a) {
                        <app-badge variant="danger" size="sm">{{ a }}</app-badge>
                      }
                    </div>
                  } @else {
                    <span class="text-muted">None Reported</span>
                  }
                </span>
              </div>
            </div>
          </div>

          <!-- Right: Prescriptions Tab -->
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="section-title mb-0">Prescription Records</h3>
              <button type="button" class="btn btn-sm btn-secondary" (click)="rxModalOpen.set(true)">
                <svg lucidePlus [size]="14"></svg>
                Add Rx
              </button>
            </div>

            <div class="table-container border-0 shadow-none">
              <table class="table" aria-label="Prescriptions list">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th class="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  @if (!customer()?.prescriptions || (customer()?.prescriptions?.length || 0) === 0) {
                    <tr>
                      <td colspan="4" class="text-center py-4 text-muted">No prescriptions recorded.</td>
                    </tr>
                  } @else {
                    @for (rx of customer()?.prescriptions; track rx.id) {
                      <tr>
                        <td>
                          <span class="font-semibold text-primary block">{{ rx.doctorName }}</span>
                          <span class="text-xs text-muted">{{ rx.clinicName || 'Clinic' }}</span>
                        </td>
                        <td class="text-secondary text-sm">{{ rx.prescriptionDate }}</td>
                        <td>
                          @switch (rx.status) {
                            @case ('Approved') {
                              <app-badge variant="success" size="sm" [showDot]="true">Approved</app-badge>
                            }
                            @case ('Rejected') {
                              <app-badge variant="danger" size="sm">Rejected</app-badge>
                            }
                            @default {
                              <app-badge variant="warning" size="sm">Pending</app-badge>
                            }
                          }
                        </td>
                        <td class="text-right">
                          @if (rx.status === 'Pending') {
                            <div class="flex gap-1 justify-end">
                              <button
                                type="button"
                                class="btn-icon-action text-success"
                                (click)="onUpdateRxStatus(rx, 'Approved')"
                                title="Approve Prescription"
                              >
                                <svg lucideCheckCircle [size]="14"></svg>
                              </button>
                              <button
                                type="button"
                                class="btn-icon-action text-danger"
                                (click)="onUpdateRxStatus(rx, 'Rejected')"
                                title="Reject Prescription"
                              >
                                <svg lucideXCircle [size]="14"></svg>
                              </button>
                            </div>
                          } @else {
                            <span class="text-xs text-muted">Audited</span>
                          }
                        </td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Purchase Orders History Table -->
        <div class="card mt-4">
          <div class="p-6 border-b flex items-center justify-between">
            <div>
              <h3 class="section-title mb-0">Purchase History & Counter Invoices</h3>
              <p class="text-sm text-muted">Invoices billed to this customer.</p>
            </div>
            <a routerLink="/pos" class="btn btn-sm btn-primary">
              New Bill
            </a>
          </div>

          <div class="table-container border-0 shadow-none">
            <table class="table" aria-label="Sales orders">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Date</th>
                  <th>Payment Mode</th>
                  <th>Items</th>
                  <th class="text-right">Total Amount</th>
                  <th class="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @if (sales().length === 0) {
                  <tr>
                    <td colspan="6" class="text-center py-6 text-muted">No sales on record for this customer.</td>
                  </tr>
                } @else {
                  @for (s of sales(); track s.id) {
                    <tr>
                      <td class="font-mono font-bold text-primary">{{ s.invoiceNumber }}</td>
                      <td class="text-secondary text-sm">{{ s.createdAt | date:'short' }}</td>
                      <td>
                        <app-badge variant="info" size="sm">{{ s.paymentMethod }}</app-badge>
                      </td>
                      <td>{{ s.items.length }} Medicines</td>
                      <td class="text-right font-bold text-primary">{{ s.grandTotal | currencyInr }}</td>
                      <td class="text-right">
                        <a [routerLink]="['/pos/sales', s.id]" class="btn btn-sm btn-secondary">
                          View Invoice
                        </a>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Upload Prescription Modal -->
        <app-modal
          [isOpen]="rxModalOpen()"
          title="Upload Patient Prescription"
          subtitle="Record prescribing doctor and medicines for Schedule drug dispensing"
          (close)="rxModalOpen.set(false)"
        >
          <form [formGroup]="rxForm" class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="docName" class="label label-required">Prescribing Doctor</label>
                <input id="docName" type="text" formControlName="doctorName" class="input" placeholder="Dr. S. K. Joshi" />
              </div>

              <div class="form-field">
                <label for="clinicName" class="label">Clinic / Hospital</label>
                <input id="clinicName" type="text" formControlName="clinicName" class="input" placeholder="Apollo Clinic" />
              </div>
            </div>

            <div class="form-field">
              <label for="rxDate" class="label label-required">Prescription Date</label>
              <input id="rxDate" type="date" formControlName="prescriptionDate" class="input" />
            </div>

            <div class="form-field">
              <label for="rxNotes" class="label">Medicines / Dosage Instructions</label>
              <textarea
                id="rxNotes"
                formControlName="notes"
                class="input"
                rows="3"
                placeholder="e.g. Augmentin 625 Duo 1 tab BD x 5 days, Pan-D 1 tab OD before food..."
              ></textarea>
            </div>
          </form>

          <div modal-footer class="flex items-center justify-end gap-2 w-full">
            <button type="button" class="btn btn-secondary" (click)="rxModalOpen.set(false)">Cancel</button>
            <button
              type="button"
              class="btn btn-primary"
              [disabled]="rxForm.invalid || facade.loading()"
              (click)="onUploadRx()"
            >
              Upload Prescription
            </button>
          </div>
        </app-modal>

      } @else {
        <div class="card p-12 text-center">
          <p class="text-lg font-semibold text-primary">Customer not found</p>
          <p class="text-sm text-muted mt-2">The customer ID {{ id }} was not found.</p>
          <a routerLink="/customers" class="btn btn-primary mt-4">Return to Customers</a>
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

    .customer-hero-icon {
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

    .customer-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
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

    .btn-icon-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border-radius: 6px;
      border: 1px solid var(--border-default);
      background-color: var(--bg-surface);
      cursor: pointer;
      transition: all 150ms;

      &:hover {
        background-color: var(--bg-subtle);
      }
    }

    .p-6 { padding: 1.5rem; }
    .p-12 { padding: 3rem; }
    .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
    .py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-4 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .border-0 { border: none !important; }
    .shadow-none { box-shadow: none !important; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .text-success { color: var(--color-success-600); }
    .text-danger { color: var(--color-danger-600); }
    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
    .block { display: block; }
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
    .justify-end { justify-content: flex-end; }
    .flex-wrap { flex-wrap: wrap; }
    .w-full { width: 100%; }
  `],
})
export class CustomerDetailPage {
  @Input() id!: string;

  protected readonly facade = inject(CustomerFacade);
  private readonly fb = inject(FormBuilder);

  protected readonly LucideUsersIcon = LucideUsers;
  protected readonly LucideAwardIcon = LucideAward;
  protected readonly LucideCreditCardIcon = LucideCreditCard;
  protected readonly LucideFileCheckIcon = LucideFileCheck;

  protected readonly rxModalOpen = signal(false);

  protected readonly customer = computed(() => this.facade.getCustomerById(Number(this.id)));
  protected readonly sales = computed(() => this.facade.getSalesForCustomer(Number(this.id)));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Customers', route: '/customers' },
    { label: this.customer()?.name || 'Details' },
  ]);

  protected readonly rxForm: FormGroup = this.fb.group({
    doctorName: ['', [Validators.required]],
    clinicName: [''],
    prescriptionDate: [new Date().toISOString().split('T')[0], [Validators.required]],
    notes: [''],
  });

  onUploadRx(): void {
    if (this.rxForm.invalid || !this.customer()) return;

    const val = this.rxForm.value;
    this.facade.savePrescription({
      customerId: Number(this.id),
      customerName: this.customer()!.name,
      doctorName: val.doctorName,
      clinicName: val.clinicName,
      prescriptionDate: val.prescriptionDate,
      imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800',
      status: 'Approved',
      notes: val.notes,
      reviewedBy: 'Pharmacist (Onkar)',
      reviewedAt: new Date().toISOString(),
    }, () => {
      this.rxModalOpen.set(false);
      this.rxForm.reset({ prescriptionDate: new Date().toISOString().split('T')[0] });
    });
  }

  onUpdateRxStatus(rx: Prescription, status: 'Approved' | 'Rejected'): void {
    this.facade.updatePrescriptionStatus(Number(this.id), rx.id, status);
  }
}
