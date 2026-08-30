import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../../../shared/components/feature-placeholder/feature-placeholder.component';
@Component({ selector: 'app-sales-list', standalone: true, imports: [FeaturePlaceholderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-feature-placeholder title="Sales Management" description="View all sales with filtering by date, customer, payment method, and cashier." [phase]="11" />`
})
export class SalesListPage {}

