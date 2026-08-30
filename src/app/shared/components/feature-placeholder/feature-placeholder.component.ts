import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { LucideConstruction } from '@lucide/angular';

/**
 * FeaturePlaceholder — temporary placeholder for unimplemented feature routes.
 */
@Component({
  selector: 'app-feature-placeholder',
  standalone: true,
  imports: [LucideConstruction],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <div class="placeholder-page">
        <div class="placeholder-icon">
          <svg lucideConstruction [size]="40"></svg>
        </div>
        <h2 class="placeholder-title">{{ title }}</h2>
        <p class="placeholder-desc">{{ description }}</p>
        <div class="placeholder-phase">
          <span class="badge badge-info">Phase {{ phase }}</span>
          <span class="placeholder-phase-label">Coming up next</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .placeholder-page { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: calc(100vh - var(--header-height) - 4rem); text-align: center; gap: 1rem; }
    .placeholder-icon { width: 80px; height: 80px; border-radius: 20px; background: var(--status-info-bg); color: var(--status-info-text); display: flex; align-items: center; justify-content: center; margin-bottom: 0.5rem; }
    .placeholder-title { font-size: 1.5rem; font-weight: 700; color: var(--text-primary); margin: 0; }
    .placeholder-desc { font-size: 1rem; color: var(--text-secondary); margin: 0; max-width: 400px; line-height: 1.6; }
    .placeholder-phase { display: flex; align-items: center; gap: 0.5rem; }
    .placeholder-phase-label { font-size: 0.875rem; color: var(--text-muted); }
  `],
})
export class FeaturePlaceholderComponent {
  @Input() title = 'Feature Coming Soon';
  @Input() description = 'This feature is being implemented in the next phase.';
  @Input() phase = 3;
}
