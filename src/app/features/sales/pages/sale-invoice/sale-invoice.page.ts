import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../../../shared/components/feature-placeholder/feature-placeholder.component';
@Component({ selector: 'app-sale-invoice', standalone: true, imports: [FeaturePlaceholderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-feature-placeholder title="Invoice" description="Printable invoice with GST breakdown and payment information." [phase]="11" />`
})
export class SaleInvoicePage {}

