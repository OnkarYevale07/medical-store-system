import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../../../shared/components/feature-placeholder/feature-placeholder.component';
@Component({ selector: 'app-purchase-detail', standalone: true, imports: [FeaturePlaceholderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-feature-placeholder title="Purchase Order Details" description="View purchase order details and manage the approval and receiving workflow." [phase]="9" />`
})
export class PurchaseDetailPage {}

