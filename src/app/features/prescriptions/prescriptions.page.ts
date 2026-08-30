import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideFileCheck,
  LucideClock,
  LucideCheckCircle,
  LucideXCircle,
  LucideEye,
  LucideShoppingCart,
} from '@lucide/angular';

import { CustomerFacade } from '../customers/services/customer.facade';
import { Prescription } from '../../core/models/customer.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LucideCheckCircle,
    LucideXCircle,
    LucideEye,
    LucideShoppingCart,
    BreadcrumbsComponent,
    SearchInputComponent,
    StatCardComponent,
    BadgeComponent,
    ModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Prescription Verification & Audit Hub</h1>
          <p class="page-subtitle">Verify doctor prescriptions, audit Schedule H/H1 compliance, and approve digital orders.</p>
        </div>
        <a routerLink="/pos" class="btn btn-primary">
          <svg lucideShoppingCart [size]="16"></svg>
          Open POS Billing
        </a>
      </div>

      <!-- KPI Stats -->
      <div class="rx-stats-grid">
        <app-stat-card
          title="Pending Verification"
          [value]="pendingCount()"
          subtitle="Awaiting pharmacist sign-off"
          [icon]="LucideClockIcon"
          iconBg="rgba(245, 158, 11, 0.12)"
          iconColor="var(--color-warning-600)"
          [clickable]="true"
          (click)="filterStatus.set('Pending')"
        />
        <app-stat-card
          title="Approved Prescriptions"
          [value]="approvedCount()"
          subtitle="Valid for dispensing"
          [icon]="LucideCheckCircleIcon"
          iconBg="rgba(34, 197, 94, 0.12)"
          iconColor="var(--color-success-600)"
          [clickable]="true"
          (click)="filterStatus.set('Approved')"
        />
        <app-stat-card
          title="Total Audited Records"
          [value]="allPrescriptions().length"
          subtitle="All-time prescription vault"
          [icon]="LucideFileCheckIcon"
          iconBg="rgba(51, 153, 240, 0.12)"
          iconColor="var(--color-brand-600)"
          [clickable]="true"
          (click)="filterStatus.set('all')"
        />
      </div>

      <!-- Search & Filters -->
      <div class="card p-4 mb-4">
        <div class="flex items-center justify-between gap-4 flex-wrap pb-3 border-b">
          <div class="filter-tabs">
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="filterStatus() === 'all'"
              (click)="filterStatus.set('all')"
            >
              All Prescriptions ({{ allPrescriptions().length }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="filterStatus() === 'Pending'"
              (click)="filterStatus.set('Pending')"
            >
              Pending Audit ({{ pendingCount() }})
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="filterStatus() === 'Approved'"
              (click)="filterStatus.set('Approved')"
            >
              Approved
            </button>
            <button
              type="button"
              class="filter-tab"
              [class.filter-tab--active]="filterStatus() === 'Rejected'"
              (click)="filterStatus.set('Rejected')"
            >
              Rejected
            </button>
          </div>
        </div>

        <div class="pt-3 max-w-md">
          <app-search-input
            placeholder="Search by patient, doctor, clinic, medicines..."
            (searchChange)="searchTerm.set($event)"
          />
        </div>
      </div>

      <!-- Prescriptions Grid Cards -->
      <div class="rx-grid">
        @if (filteredPrescriptions().length === 0) {
          <div class="card p-12 text-center col-span-full">
            <p class="text-lg font-semibold text-primary">No prescriptions found</p>
            <p class="text-sm text-muted mt-1">No uploaded doctor prescriptions match your filter.</p>
          </div>
        } @else {
          @for (rx of filteredPrescriptions(); track rx.id) {
            <div class="card rx-card p-5">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="rx-doctor-name">{{ rx.doctorName }}</h3>
                  <p class="rx-clinic-name">{{ rx.clinicName || 'General Practitioner' }}</p>
                </div>
                @switch (rx.status) {
                  @case ('Approved') {
                    <app-badge variant="success" size="sm" [showDot]="true">Approved</app-badge>
                  }
                  @case ('Rejected') {
                    <app-badge variant="danger" size="sm">Rejected</app-badge>
                  }
                  @default {
                    <app-badge variant="warning" size="sm">Pending Review</app-badge>
                  }
                }
              </div>

              <div class="rx-patient-meta mt-3 p-2 bg-subtle rounded text-xs">
                <div class="flex justify-between">
                  <span class="text-muted">Patient:</span>
                  <strong class="text-primary">{{ rx.customerName }}</strong>
                </div>
                <div class="flex justify-between mt-1">
                  <span class="text-muted">Date:</span>
                  <span>{{ rx.prescriptionDate }}</span>
                </div>
              </div>

              @if (rx.notes) {
                <p class="rx-notes-text mt-2">{{ rx.notes }}</p>
              }

              <div class="rx-card-actions mt-4 pt-3 border-t flex items-center justify-between">
                <button type="button" class="btn btn-sm btn-secondary" (click)="openAuditModal(rx)">
                  <svg lucideEye [size]="14"></svg>
                  Audit Rx
                </button>

                @if (rx.status === 'Pending') {
                  <div class="flex gap-1">
                    <button
                      type="button"
                      class="btn btn-sm btn-success"
                      (click)="onQuickApprove(rx)"
                      title="Approve Rx"
                    >
                      <svg lucideCheckCircle [size]="14"></svg>
                      Approve
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-danger"
                      (click)="onQuickReject(rx)"
                      title="Reject Rx"
                    >
                      <svg lucideXCircle [size]="14"></svg>
                    </button>
                  </div>
                }
              </div>
            </div>
          }
        }
      </div>

      <!-- Audit Prescription Modal -->
      <app-modal
        [isOpen]="auditModalOpen()"
        title="Pharmacist Prescription Verification"
        subtitle="Verify drug safety, dosage validity, and doctor authorization"
        size="lg"
        (close)="auditModalOpen.set(false)"
      >
        @if (selectedRx(); as rx) {
          <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4 p-3 bg-subtle rounded">
              <div>
                <p class="text-xs text-muted mb-0">Prescribing Doctor</p>
                <p class="font-bold text-primary mb-0">{{ rx.doctorName }}</p>
                <p class="text-xs text-secondary">{{ rx.clinicName || 'Clinic' }}</p>
              </div>
              <div>
                <p class="text-xs text-muted mb-0">Patient Name</p>
                <p class="font-bold text-primary mb-0">{{ rx.customerName }}</p>
                <p class="text-xs text-secondary">Date: {{ rx.prescriptionDate }}</p>
              </div>
            </div>

            <div>
              <label class="label">Prescribed Formulations & Notes</label>
              <div class="p-3 bg-surface border rounded font-mono text-sm">
                {{ rx.notes || 'No formulation notes provided with this upload.' }}
              </div>
            </div>

            <div class="form-field">
              <label for="reviewNotes" class="label">Pharmacist Verification Remarks</label>
              <textarea
                id="reviewNotes"
                [(ngModel)]="verificationNotes"
                class="input"
                rows="2"
                placeholder="Optional audit remarks or dosage validation notes..."
              ></textarea>
            </div>
          </div>
        }

        <div modal-footer class="flex items-center justify-between w-full">
          <button type="button" class="btn btn-secondary" (click)="auditModalOpen.set(false)">Close</button>
          @if (selectedRx(); as rx) {
            <div class="flex gap-2">
              <button
                type="button"
                class="btn btn-danger"
                (click)="onConfirmAudit(rx, 'Rejected')"
              >
                Reject Prescription
              </button>
              <button
                type="button"
                class="btn btn-primary"
                (click)="onConfirmAudit(rx, 'Approved')"
              >
                <svg lucideCheckCircle [size]="16"></svg>
                Approve & Validate
              </button>
            </div>
          }
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .rx-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .filter-tabs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      overflow-x: auto;
    }

    .filter-tab {
      padding: 0.375rem 0.875rem;
      border-radius: 9999px;
      font-size: 0.8125rem;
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

    .filter-tab--active {
      background-color: var(--color-brand-600) !important;
      border-color: var(--color-brand-600) !important;
      color: white !important;
    }

    .rx-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }

    .rx-doctor-name {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .rx-clinic-name {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin: 0;
    }

    .rx-notes-text {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .p-2 { padding: 0.5rem; }
    .p-3 { padding: 0.75rem; }
    .p-4 { padding: 1rem; }
    .p-5 { padding: 1.25rem; }
    .p-12 { padding: 3rem; }
    .pt-3 { padding-top: 0.75rem; }
    .pb-3 { padding-bottom: 0.75rem; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-3 { margin-top: 0.75rem; }
    .mt-4 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-4 { margin-bottom: 1rem; }
    .max-w-md { max-width: 28rem; }
    .col-span-full { grid-column: 1 / -1; }
    .border-b { border-bottom: 1px solid var(--border-default); }
    .border-t { border-top: 1px solid var(--border-subtle); }
    .rounded { border-radius: var(--radius-sm); }
    .bg-subtle { background-color: var(--bg-subtle); }
    .bg-surface { background-color: var(--bg-surface); }
    .border { border: 1px solid var(--border-default); }
    .text-center { text-align: center; }
    .text-muted { color: var(--text-muted); }
    .text-secondary { color: var(--text-secondary); }
    .text-primary { color: var(--text-primary); }
    .font-bold { font-weight: 700; }
    .font-semibold { font-weight: 600; }
    .font-mono { font-family: monospace; }
    .text-xs { font-size: 0.75rem; }
    .text-sm { font-size: 0.875rem; }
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
    .items-start { align-items: flex-start; }
    .justify-between { justify-content: space-between; }
    .flex-wrap { flex-wrap: wrap; }
    .w-full { width: 100%; }
  `],
})
export class PrescriptionsPage {
  protected readonly facade = inject(CustomerFacade);

  protected readonly LucideClockIcon = LucideClock;
  protected readonly LucideCheckCircleIcon = LucideCheckCircle;
  protected readonly LucideFileCheckIcon = LucideFileCheck;

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Prescriptions', route: '/prescriptions' },
  ];

  protected readonly searchTerm = signal('');
  protected readonly filterStatus = signal<'all' | 'Pending' | 'Approved' | 'Rejected'>('all');
  protected readonly auditModalOpen = signal(false);
  protected readonly selectedRx = signal<any | null>(null);
  protected verificationNotes = '';

  protected readonly allPrescriptions = computed(() => this.facade.allPrescriptions());

  protected readonly pendingCount = computed(() =>
    this.allPrescriptions().filter(r => r.status === 'Pending').length
  );

  protected readonly approvedCount = computed(() =>
    this.allPrescriptions().filter(r => r.status === 'Approved').length
  );

  protected readonly filteredPrescriptions = computed(() => {
    const list = this.allPrescriptions();
    const status = this.filterStatus();
    const term = this.searchTerm().toLowerCase().trim();

    return list.filter(r => {
      if (status !== 'all' && r.status !== status) return false;
      if (term) {
        return (
          r.doctorName.toLowerCase().includes(term) ||
          r.customerName.toLowerCase().includes(term) ||
          (r.clinicName || '').toLowerCase().includes(term) ||
          (r.notes || '').toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  openAuditModal(rx: any): void {
    this.selectedRx.set(rx);
    this.verificationNotes = rx.notes || '';
    this.auditModalOpen.set(true);
  }

  onQuickApprove(rx: any): void {
    this.facade.updatePrescriptionStatus(rx.customerId, rx.id, 'Approved');
  }

  onQuickReject(rx: any): void {
    this.facade.updatePrescriptionStatus(rx.customerId, rx.id, 'Rejected');
  }

  onConfirmAudit(rx: any, status: 'Approved' | 'Rejected'): void {
    this.facade.updatePrescriptionStatus(
      rx.customerId,
      rx.id,
      status,
      this.verificationNotes,
      () => this.auditModalOpen.set(false)
    );
  }
}
