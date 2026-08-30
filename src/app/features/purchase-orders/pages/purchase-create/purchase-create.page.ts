import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../../../shared/components/feature-placeholder/feature-placeholder.component';
@Component({ selector: 'app-purchase-create', standalone: true, imports: [FeaturePlaceholderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-feature-placeholder title="Create Purchase Order" description="Create new purchase orders with line items, supplier selection, and pricing." [phase]="9" />`
})
export class PurchaseCreatePage {}

