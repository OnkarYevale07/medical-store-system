import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideSettings,
  LucideSave,
  LucideRotateCcw,
  LucideStore,
  LucideBell,
  LucidePrinter,
  LucideShield,
} from '@lucide/angular';

import { MockDatabaseService } from '../../core/mock-data/mock-database.service';
import { ToastService } from '../../core/services/toast.service';
import { StoreSettings } from '../../core/models/settings.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../layout/breadcrumbs/breadcrumbs.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideSave,
    LucideRotateCcw,
    BreadcrumbsComponent,
    ConfirmDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <app-breadcrumbs [items]="breadcrumbs" />

      <div class="page-header">
        <div>
          <h1 class="page-title">Store Settings & Configuration</h1>
          <p class="page-subtitle">Configure pharmacy registration licenses, GSTIN, expiry alert thresholds, and thermal billing.</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="btn btn-secondary" (click)="resetConfirmOpen.set(true)">
            <svg lucideRotateCcw [size]="16"></svg>
            Reset Demo Data
          </button>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid || saving()"
            (click)="onSaveSettings()"
          >
            <svg lucideSave [size]="16"></svg>
            {{ saving() ? 'Saving Changes...' : 'Save Settings' }}
          </button>
        </div>
      </div>

      <form [formGroup]="form" class="settings-form-grid">

        <!-- Left Column: Business & Regulatory Info -->
        <div class="form-column">

          <!-- Store Profile Card -->
          <div class="card p-6 mb-4">
            <h3 class="section-title">Pharmacy Profile & Licenses</h3>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="stName" class="label label-required">Medical Store Name</label>
                <input id="stName" type="text" formControlName="storeName" class="input font-bold" />
              </div>

              <div class="form-field">
                <label for="stTag" class="label">Tagline</label>
                <input id="stTag" type="text" formControlName="tagline" class="input" />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4 mt-4">
              <div class="form-field">
                <label for="stDl" class="label label-required">Drug License No. (DL 20B/21B)</label>
                <input id="stDl" type="text" formControlName="drugLicenseNumber" class="input font-mono" />
              </div>

              <div class="form-field">
                <label for="stGst" class="label label-required">GSTIN (15 Digits)</label>
                <input id="stGst" type="text" formControlName="gstin" class="input font-mono" />
              </div>

              <div class="form-field">
                <label for="stFssai" class="label">FSSAI Number</label>
                <input id="stFssai" type="text" formControlName="fssaiNumber" class="input font-mono" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4 mt-4">
              <div class="form-field">
                <label for="stPhone" class="label label-required">Contact Phone</label>
                <input id="stPhone" type="text" formControlName="contactPhone" class="input" />
              </div>

              <div class="form-field">
                <label for="stEmail" class="label label-required">Contact Email</label>
                <input id="stEmail" type="email" formControlName="contactEmail" class="input" />
              </div>
            </div>

            <div class="form-field mt-4">
              <label for="stAddr" class="label label-required">Store Address</label>
              <input id="stAddr" type="text" formControlName="addressLine1" class="input" />
            </div>

            <div class="grid grid-cols-3 gap-4 mt-4">
              <div class="form-field">
                <label for="stCity" class="label label-required">City</label>
                <input id="stCity" type="text" formControlName="city" class="input" />
              </div>
              <div class="form-field">
                <label for="stState" class="label label-required">State</label>
                <input id="stState" type="text" formControlName="state" class="input" />
              </div>
              <div class="form-field">
                <label for="stPin" class="label label-required">Pincode</label>
                <input id="stPin" type="text" formControlName="pincode" class="input" />
              </div>
            </div>
          </div>

          <!-- Digital Payments & UPI Card -->
          <div class="card p-6">
            <h3 class="section-title">UPI & Digital Payment VPA</h3>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="upiId" class="label">UPI ID / VPA</label>
                <input id="upiId" type="text" formControlName="upiId" class="input font-mono" placeholder="medistore@upi" />
              </div>

              <div class="form-field">
                <label for="upiMerchant" class="label">UPI Merchant Name</label>
                <input id="upiMerchant" type="text" formControlName="upiMerchantName" class="input" placeholder="MediStore Pharmacy" />
              </div>
            </div>
          </div>

        </div>

        <!-- Right Column: Inventory Thresholds & POS Printing -->
        <div class="form-column">

          <!-- Expiry & Low Stock Thresholds -->
          <div class="card p-6 mb-4">
            <h3 class="section-title">Inventory Alerts & Thresholds</h3>

            <div class="form-field">
              <label for="lowStock" class="label label-required">Low Stock Warning Limit (Days)</label>
              <input id="lowStock" type="number" formControlName="lowStockAlertDays" class="input" />
            </div>

            <div class="grid grid-cols-2 gap-4 mt-4">
              <div class="form-field">
                <label for="expWarn" class="label label-required">Expiry Warning (Days)</label>
                <input id="expWarn" type="number" formControlName="expiryWarningDays" class="input" />
              </div>

              <div class="form-field">
                <label for="expCrit" class="label label-required">Critical Expiry (Days)</label>
                <input id="expCrit" type="number" formControlName="expiryCriticalDays" class="input" />
              </div>
            </div>
          </div>

          <!-- Thermal Receipt Invoicing Settings -->
          <div class="card p-6">
            <h3 class="section-title">POS Thermal Billing & Invoicing</h3>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-field">
                <label for="printerWidth" class="label">Printer Paper Width</label>
                <select id="printerWidth" formControlName="thermalPrinterWidth" class="select">
                  <option value="80mm">80mm (Standard POS)</option>
                  <option value="58mm">58mm (Compact Receipt)</option>
                </select>
              </div>

              <div class="form-field">
                <label for="defGst" class="label">Default GST %</label>
                <select id="defGst" formControlName="defaultGstRate" class="select">
                  <option [value]="0">0%</option>
                  <option [value]="5">5%</option>
                  <option [value]="12">12% (Standard)</option>
                  <option [value]="18">18%</option>
                </select>
              </div>
            </div>

            <div class="form-field mt-4">
              <label for="footMsg" class="label">Thermal Invoice Footer Message</label>
              <input id="footMsg" type="text" formControlName="invoiceFooterMessage" class="input" />
            </div>

            <div class="form-field mt-4">
              <label for="terms" class="label">Invoice Terms & Policy</label>
              <textarea id="terms" formControlName="invoiceTerms" class="input" rows="3"></textarea>
            </div>
          </div>

        </div>

      </form>

      <!-- Reset Confirmation Dialog -->
      <app-confirm-dialog
        [isOpen]="resetConfirmOpen()"
        title="Reset Application Data?"
        message="This will reset all medicines, batches, stock adjustments, purchase orders, sales invoices, and customer accounts back to default initial seed values. LocalStorage cache will be refreshed."
        confirmText="Reset Database"
        confirmVariant="danger"
        (confirm)="onConfirmReset()"
        (cancel)="resetConfirmOpen.set(false)"
      />

    </div>
  `,
  styles: [`
    .settings-form-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 1.5rem;
      align-items: start;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .form-column {
      display: flex;
      flex-direction: column;
    }

    .p-6 { padding: 1.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mt-4 { margin-top: 1rem; }
    .font-bold { font-weight: 700; }
    .font-mono { font-family: monospace; }
    .flex { display: flex; }
    .grid { display: grid; }
    .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    .items-center { align-items: center; }
  `],
})
export class SettingsPage {
  private readonly db = inject(MockDatabaseService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Settings', route: '/settings' },
  ];

  protected readonly saving = signal(false);
  protected readonly resetConfirmOpen = signal(false);

  protected readonly form: FormGroup = this.fb.group({
    storeName: ['', [Validators.required]],
    tagline: [''],
    drugLicenseNumber: ['', [Validators.required]],
    gstin: ['', [Validators.required]],
    fssaiNumber: [''],
    contactPhone: ['', [Validators.required]],
    contactEmail: ['', [Validators.required, Validators.email]],
    addressLine1: ['', [Validators.required]],
    city: ['', [Validators.required]],
    state: ['', [Validators.required]],
    pincode: ['', [Validators.required]],
    upiId: [''],
    upiMerchantName: [''],
    lowStockAlertDays: [15, [Validators.required]],
    expiryWarningDays: [60, [Validators.required]],
    expiryCriticalDays: [30, [Validators.required]],
    defaultGstRate: [12, [Validators.required]],
    enableThermalPrint: [true],
    thermalPrinterWidth: ['80mm', [Validators.required]],
    invoiceFooterMessage: [''],
    invoiceTerms: [''],
  });

  constructor() {
    const current = this.db.settings();
    this.form.patchValue(current);
  }

  onSaveSettings(): void {
    if (this.form.invalid) return;

    this.saving.set(true);
    const val: StoreSettings = {
      ...this.db.settings(),
      ...this.form.value,
    };

    this.db.saveSettings(val).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Settings Saved', 'Pharmacy store configuration updated successfully.');
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.toast.error('Failed to save settings', err.message);
      }
    });
  }

  onConfirmReset(): void {
    this.resetConfirmOpen.set(false);
    this.db.resetToDefaults();
    this.form.patchValue(this.db.settings());
    this.toast.success('Database Reset', 'All data refreshed to initial pharmaceutical demo state.');
  }
}
