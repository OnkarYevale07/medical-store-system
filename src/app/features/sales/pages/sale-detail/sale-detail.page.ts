import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../../../shared/components/feature-placeholder/feature-placeholder.component';
@Component({ selector: 'app-sale-detail', standalone: true, imports: [FeaturePlaceholderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-feature-placeholder title="Sale Details" description="View complete sale information, items, payment, and customer details." [phase]="11" />`
})
export class SaleDetailPage {}

