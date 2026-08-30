import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'purple';
export type BadgeSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="app-badge"
      [class]="'app-badge--' + variant + ' app-badge--' + size"
      [class.app-badge--dot]="showDot"
    >
      @if (showDot) {
        <span class="app-badge__dot"></span>
      }
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    .app-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-weight: 600;
      border-radius: 9999px;
      line-height: 1;
      white-space: nowrap;
      text-transform: capitalize;
    }

    /* Sizes */
    .app-badge--sm {
      font-size: 0.6875rem;
      padding: 0.2rem 0.5rem;
    }

    .app-badge--md {
      font-size: 0.75rem;
      padding: 0.25rem 0.625rem;
    }

    .app-badge--lg {
      font-size: 0.8125rem;
      padding: 0.375rem 0.75rem;
    }

    /* Variants */
    .app-badge--success {
      background-color: var(--status-success-bg);
      color: var(--status-success-text);
      border: 1px solid rgba(34, 197, 94, 0.2);
    }
    .app-badge--danger {
      background-color: var(--status-danger-bg);
      color: var(--status-danger-text);
      border: 1px solid rgba(239, 68, 68, 0.2);
    }
    .app-badge--warning {
      background-color: var(--status-warning-bg);
      color: var(--status-warning-text);
      border: 1px solid rgba(245, 158, 11, 0.2);
    }
    .app-badge--info {
      background-color: var(--status-info-bg);
      color: var(--status-info-text);
      border: 1px solid rgba(51, 153, 240, 0.2);
    }
    .app-badge--neutral {
      background-color: var(--bg-muted);
      color: var(--text-secondary);
      border: 1px solid var(--border-default);
    }
    .app-badge--purple {
      background-color: rgba(139, 92, 246, 0.12);
      color: #7c3aed;
      border: 1px solid rgba(139, 92, 246, 0.2);
    }

    .app-badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: currentColor;
    }
  `],
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'neutral';
  @Input() size: BadgeSize = 'md';
  @Input() showDot = false;
}
