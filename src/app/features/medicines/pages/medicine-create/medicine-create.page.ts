import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  LucideArrowLeft,
  LucideSave,
  LucideSparkles,
  LucidePill,
  LucideCheck,
} from '@lucide/angular';

import { MedicineFacade } from '../../services/medicine.facade';
import { DosageForm, ScheduleDrugType } from '../../../../core/models/medicine.model';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../../../layout/breadcrumbs/breadcrumbs.component';
import { CurrencyInrPipe } from '../../../../shared/pipes/currency-inr.pipe';
import { positiveNumberValidator, nonNegativeValidator } from '../../../../shared/validators/form.validators';

@Component({
  selector: 'app-medicine-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideSave,
    LucideSparkles,
    BreadcrumbsComponent,
    CurrencyInrPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <!-- Breadcrumbs -->
      <app-breadcrumbs [items]="breadcrumbs" />

      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Add New Medicine</h1>
          <p class="page-subtitle">Add a new pharmaceutical formulation, strength, and pricing to your store catalog.</p>
        </div>
        <div class="flex items-center gap-3">
          <a routerLink="/medicines" class="btn btn-secondary">
            <svg lucideArrowLeft [size]="16"></svg>
            Back to List
          </a>
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="form.invalid || facade.loading()"
            (click)="onSubmit()"
          >
            <svg lucideSave [size]="16"></svg>
            Save Medicine
          </button>
        </div>
      </div>

      <!-- Form Grid -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="medicine-form-grid">

        <!-- Column 1: Clinical & Product Information -->
        <div class="form-column">

          <!-- Card: General Information -->
          <div class="card p-6">
            <h3 class="section-title">General Information</h3>

            <div class="form-grid-2">
              <div class="form-field">
                <label for="brandName" class="label label-required">Brand Name / Commercial Name</label>
                <input
                  id="brandName"
                  type="text"
                  formControlName="brandName"
                  class="input"
                  placeholder="e.g. Dolo 650, Augmentin 625 Duo"
                />
                @if (form.get('brandName')?.invalid && form.get('brandName')?.touched) {
                  <p class="form-error">Brand name is required</p>
                }
              </div>

              <div class="form-field">
                <label for="genericName" class="label label-required">Generic / Active Chemical Name</label>
                <input
                  id="genericName"
                  type="text"
                  formControlName="genericName"
                  class="input"
                  placeholder="e.g. Paracetamol, Amoxicillin"
                />
                @if (form.get('genericName')?.invalid && form.get('genericName')?.touched) {
                  <p class="form-error">Generic name is required</p>
                }
              </div>
            </div>

            <div class="form-grid-3 mt-4">
              <div class="form-field">
                <label for="code" class="label label-required">SKU / Item Code</label>
                <div class="flex gap-2">
                  <input
                    id="code"
                    type="text"
                    formControlName="code"
                    class="input"
                    placeholder="e.g. MED-DOL-650"
                  />
                  <button
                    type="button"
                    class="btn btn-secondary btn-icon"
                    (click)="autoGenerateSku()"
                    title="Auto-generate SKU"
                  >
                    <svg lucideSparkles [size]="16"></svg>
                  </button>
                </div>
              </div>

              <div class="form-field">
                <label for="categoryId" class="label label-required">Category</label>
                <select id="categoryId" formControlName="categoryId" class="select">
                  <option [value]="null">Select Category</option>
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
                @if (form.get('categoryId')?.invalid && form.get('categoryId')?.touched) {
                  <p class="form-error">Category is required</p>
                }
              </div>

              <div class="form-field">
                <label for="manufacturerId" class="label label-required">Manufacturer</label>
                <select id="manufacturerId" formControlName="manufacturerId" class="select">
                  <option [value]="null">Select Manufacturer</option>
                  @for (manu of manufacturers(); track manu.id) {
                    <option [value]="manu.id">{{ manu.name }}</option>
                  }
                </select>
                @if (form.get('manufacturerId')?.invalid && form.get('manufacturerId')?.touched) {
                  <p class="form-error">Manufacturer is required</p>
                }
              </div>
            </div>

            <div class="form-field mt-4">
              <label for="composition" class="label label-required">Detailed Salt Composition</label>
              <textarea
                id="composition"
                formControlName="composition"
                class="input"
                rows="2"
                placeholder="e.g. Paracetamol IP 650mg, Caffeine Anhydrous IP 50mg"
              ></textarea>
              @if (form.get('composition')?.invalid && form.get('composition')?.touched) {
                <p class="form-error">Composition details are required</p>
              }
            </div>
          </div>

          <!-- Card: Dosage, Pack & Regulatory -->
          <div class="card p-6 mt-4">
            <h3 class="section-title">Dosage, Pack & Regulatory</h3>

            <div class="form-grid-3">
              <div class="form-field">
                <label for="dosageForm" class="label label-required">Dosage Form</label>
                <select id="dosageForm" formControlName="dosageForm" class="select">
                  @for (form of dosageForms; track form) {
                    <option [value]="form">{{ form }}</option>
                  }
                </select>
              </div>

              <div class="form-field">
                <label for="strength" class="label label-required">Strength</label>
                <input
                  id="strength"
                  type="text"
                  formControlName="strength"
                  class="input"
                  placeholder="e.g. 500 mg, 10 mg/ml"
                />
              </div>

              <div class="form-field">
                <label for="packSize" class="label label-required">Pack Size Description</label>
                <input
                  id="packSize"
                  type="text"
                  formControlName="packSize"
                  class="input"
                  placeholder="e.g. 15 Tablets (Strip), 100 ml"
                />
              </div>
            </div>

            <div class="form-grid-3 mt-4">
              <div class="form-field">
                <label for="unitsPerPack" class="label label-required">Units Per Pack</label>
                <input
                  id="unitsPerPack"
                  type="number"
                  formControlName="unitsPerPack"
                  class="input"
                  min="1"
                />
              </div>

              <div class="form-field">
                <label for="scheduleType" class="label label-required">Drug Schedule</label>
                <select id="scheduleType" formControlName="scheduleType" class="select">
                  @for (sch of scheduleTypes; track sch) {
                    <option [value]="sch">{{ sch }}</option>
                  }
                </select>
              </div>

              <div class="form-field flex items-center pt-6">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    formControlName="requiresPrescription"
                    class="rounded border-default text-brand-600 focus:ring-brand-500 h-4 w-4"
                  />
                  <span class="text-sm font-semibold text-primary">Rx Prescription Required</span>
                </label>
              </div>
            </div>
          </div>

        </div>

        <!-- Column 2: Commercial Pricing, Tax & Inventory Settings -->
        <div class="form-column">

          <!-- Card: Commercials & Pricing -->
          <div class="card p-6">
            <h3 class="section-title">Commercials & Pricing</h3>

            <div class="form-grid-2">
              <div class="form-field">
                <label for="hsnCode" class="label label-required">HSN Code (India)</label>
                <input
                  id="hsnCode"
                  type="text"
                  formControlName="hsnCode"
                  class="input"
                  placeholder="3004"
                />
              </div>

              <div class="form-field">
                <label for="gstRate" class="label label-required">GST Rate (%)</label>
                <select id="gstRate" formControlName="gstRate" class="select">
                  <option [value]="0">0% (Nil / Exempted)</option>
                  <option [value]="5">5% (Essential Life Saving)</option>
                  <option [value]="12">12% (Standard Pharmaceuticals)</option>
                  <option [value]="18">18% (Supplements & Cosmetics)</option>
                </select>
              </div>
            </div>

            <div class="form-grid-3 mt-4">
              <div class="form-field">
                <label for="mrp" class="label label-required">MRP (₹ / Pack)</label>
                <input
                  id="mrp"
                  type="number"
                  step="0.01"
                  formControlName="mrp"
                  class="input font-bold"
                  placeholder="0.00"
                />
              </div>

              <div class="form-field">
                <label for="purchaseRate" class="label label-required">Purchase Cost (₹)</label>
                <input
                  id="purchaseRate"
                  type="number"
                  step="0.01"
                  formControlName="purchaseRate"
                  class="input"
                  placeholder="0.00"
                />
              </div>

              <div class="form-field">
                <label for="saleRate" class="label label-required">Sale Rate (₹)</label>
                <input
                  id="saleRate"
                  type="number"
                  step="0.01"
                  formControlName="saleRate"
                  class="input font-bold"
                  placeholder="0.00"
                />
              </div>
            </div>

            <!-- Profit Summary Box -->
            <div class="margin-preview-box mt-4">
              <div class="margin-preview-item">
                <span class="text-xs text-muted">Est. Profit Margin</span>
                <span class="text-sm font-bold" style="color: var(--color-success-600)">
                  {{ profitMargin() | currencyInr }} ({{ profitPercent() }}%)
                </span>
              </div>
              <div class="margin-preview-item text-right">
                <span class="text-xs text-muted">Customer Discount</span>
                <span class="text-sm font-semibold" style="color: var(--color-brand-600)">
                  {{ customerDiscount() | currencyInr }} off MRP
                </span>
              </div>
            </div>
          </div>

          <!-- Card: Storage & Stock Thresholds -->
          <div class="card p-6 mt-4">
            <h3 class="section-title">Storage & Stock Thresholds</h3>

            <div class="form-grid-2">
              <div class="form-field">
                <label for="minStockLevel" class="label label-required">Min Reorder Level</label>
                <input
                  id="minStockLevel"
                  type="number"
                  formControlName="minStockLevel"
                  class="input"
                  placeholder="e.g. 20"
                />
              </div>

              <div class="form-field">
                <label for="maxStockLevel" class="label label-required">Max Stock Capacity</label>
                <input
                  id="maxStockLevel"
                  type="number"
                  formControlName="maxStockLevel"
                  class="input"
                  placeholder="e.g. 200"
                />
              </div>
            </div>

            <div class="form-field mt-4">
              <label for="rackLocation" class="label label-required">Physical Rack / Shelf Location</label>
              <input
                id="rackLocation"
                type="text"
                formControlName="rackLocation"
                class="input"
                placeholder="e.g. Rack A - Shelf 2"
              />
            </div>

            <div class="form-field mt-4">
              <label for="storageCondition" class="label">Storage Condition</label>
              <input
                id="storageCondition"
                type="text"
                formControlName="storageCondition"
                class="input"
                placeholder="e.g. Store below 25°C, protect from direct light"
              />
            </div>
          </div>

        </div>
      </form>
    </div>
  `,
  styles: [`
    .medicine-form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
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

    .form-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;

      @media (max-width: 640px) {
        grid-template-columns: 1fr;
      }
    }

    .form-grid-3 {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 1rem;

      @media (max-width: 640px) {
        grid-template-columns: 1fr;
      }
    }

    .margin-preview-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.875rem 1rem;
      border-radius: var(--radius-md);
      background-color: var(--bg-subtle);
      border: 1px solid var(--border-default);
    }

    .margin-preview-item {
      display: flex;
      flex-direction: column;
    }

    .p-6 { padding: 1.5rem; }
    .mt-4 { margin-top: 1rem; }
    .pt-6 { padding-top: 1.5rem; }
    .text-right { text-align: right; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .font-bold { font-weight: 700; }
    .font-semibold { font-weight: 600; }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--text-primary); }
    .flex { display: flex; }
    .gap-2 { gap: 0.5rem; }
    .gap-3 { gap: 0.75rem; }
    .items-center { align-items: center; }
  `],
})
export class MedicineCreatePage {
  protected readonly facade = inject(MedicineFacade);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly categories = computed(() => this.facade.categories());
  protected readonly manufacturers = computed(() => this.facade.manufacturers());

  protected readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Medicines', route: '/medicines' },
    { label: 'Add Medicine' },
  ];

  protected readonly dosageForms: DosageForm[] = [
    'Tablet', 'Capsule', 'Syrup', 'Suspension', 'Injection', 'Ointment', 'Gel', 'Drops', 'Inhaler', 'Powder', 'Lotion', 'Cream'
  ];

  protected readonly scheduleTypes: ScheduleDrugType[] = [
    'None', 'Schedule H', 'Schedule H1', 'Schedule X', 'Schedule G'
  ];

  protected readonly form: FormGroup = this.fb.group({
    brandName: ['', [Validators.required, Validators.minLength(2)]],
    genericName: ['', [Validators.required, Validators.minLength(2)]],
    code: ['', [Validators.required]],
    categoryId: [null, [Validators.required]],
    manufacturerId: [null, [Validators.required]],
    dosageForm: ['Tablet', [Validators.required]],
    strength: ['500 mg', [Validators.required]],
    packSize: ['10 Tablets (Strip)', [Validators.required]],
    unitsPerPack: [10, [Validators.required, positiveNumberValidator()]],
    hsnCode: ['3004', [Validators.required]],
    gstRate: [12, [Validators.required]],
    mrp: [100.00, [Validators.required, positiveNumberValidator()]],
    purchaseRate: [75.00, [Validators.required, positiveNumberValidator()]],
    saleRate: [95.00, [Validators.required, positiveNumberValidator()]],
    scheduleType: ['None', [Validators.required]],
    requiresPrescription: [false],
    minStockLevel: [30, [Validators.required, nonNegativeValidator()]],
    maxStockLevel: [300, [Validators.required, positiveNumberValidator()]],
    rackLocation: ['Rack A - Shelf 1', [Validators.required]],
    composition: ['', [Validators.required]],
    storageCondition: ['Store below 25°C in a dry place'],
  });

  protected readonly profitMargin = computed(() => {
    const sale = Number(this.form.get('saleRate')?.value || 0);
    const purchase = Number(this.form.get('purchaseRate')?.value || 0);
    return Math.max(0, sale - purchase);
  });

  protected readonly profitPercent = computed(() => {
    const purchase = Number(this.form.get('purchaseRate')?.value || 0);
    if (purchase <= 0) return 0;
    return Math.round((this.profitMargin() / purchase) * 100);
  });

  protected readonly customerDiscount = computed(() => {
    const mrp = Number(this.form.get('mrp')?.value || 0);
    const sale = Number(this.form.get('saleRate')?.value || 0);
    return Math.max(0, mrp - sale);
  });

  autoGenerateSku(): void {
    const brand = this.form.get('brandName')?.value || 'MED';
    const cleanBrand = String(brand).replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase();
    const random = Math.floor(100 + Math.random() * 900);
    this.form.get('code')?.setValue(`MED-${cleanBrand}-${random}`);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.value;
    const name = `${val.brandName} ${val.strength} ${val.dosageForm}`;

    this.facade.saveMedicine({
      ...val,
      name,
      categoryId: Number(val.categoryId),
      manufacturerId: Number(val.manufacturerId),
      unitsPerPack: Number(val.unitsPerPack),
      gstRate: Number(val.gstRate),
      mrp: Number(val.mrp),
      purchaseRate: Number(val.purchaseRate),
      saleRate: Number(val.saleRate),
      minStockLevel: Number(val.minStockLevel),
      maxStockLevel: Number(val.maxStockLevel),
      isActive: true,
    });
  }
}
