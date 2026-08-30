import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/components/feature-placeholder/feature-placeholder.component';
@Component({ selector: 'app-pos', standalone: true, imports: [FeaturePlaceholderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-feature-placeholder title="POS Billing" description="Fast point-of-sale with barcode scanning, cart management, and invoice generation." [phase]="10" />`
})
export class PosPage {}

