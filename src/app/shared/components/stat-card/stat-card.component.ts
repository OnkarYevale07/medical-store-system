import { ChangeDetectionStrategy, Component, Input, Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { LucideTrendingUp, LucideTrendingDown, LucideIconBase } from '@lucide/angular';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [NgComponentOutlet, LucideTrendingUp, LucideTrendingDown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stat-card" [class.stat-card--clickable]="clickable">
      <div class="stat-card__top">
        <div class="stat-card__icon" [style.background]="iconBg" [style.color]="iconColor">
          @if (icon) {
            <ng-container *ngComponentOutlet="icon" />
          }
        </div>
        @if (change !== undefined) {
          <span
            class="stat-card__badge"
            [class.stat-card__badge--up]="change > 0"
            [class.stat-card__badge--down]="change < 0"
            [class.stat-card__badge--neutral]="change === 0"
          >
            @if (change > 0) {
              <svg lucideTrendingUp [size]="12"></svg>
              +{{ change }}%
            } @else if (change < 0) {
              <svg lucideTrendingDown [size]="12"></svg>
              {{ change }}%
            } @else {
              0%
            }
          </span>
        }
      </div>

      <div class="stat-card__content">
        <div class="stat-card__value">{{ value }}</div>
        <div class="stat-card__title">{{ title }}</div>
        @if (subtitle) {
          <div class="stat-card__subtitle">{{ subtitle }}</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
      box-shadow: var(--shadow-sm);
      transition: all 180ms cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .stat-card:hover {
      box-shadow: var(--shadow-md);
      border-color: var(--border-strong);
    }

    .stat-card--clickable {
      cursor: pointer;
    }
    .stat-card--clickable:hover {
      transform: translateY(-2px);
    }

    .stat-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .stat-card__icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .stat-card__badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 9999px;
    }

    .stat-card__badge--up {
      background-color: var(--status-success-bg);
      color: var(--status-success-text);
    }
    .stat-card__badge--down {
      background-color: var(--status-danger-bg);
      color: var(--status-danger-text);
    }
    .stat-card__badge--neutral {
      background-color: var(--bg-muted);
      color: var(--text-secondary);
    }

    .stat-card__value {
      font-size: 1.625rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1.2;
      margin-bottom: 0.125rem;
    }

    .stat-card__title {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .stat-card__subtitle {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
  `],
})
export class StatCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: string | number;
  @Input() subtitle?: string;
  @Input() change?: number;
  @Input() icon?: Type<LucideIconBase>;
  @Input() iconBg = 'var(--bg-subtle)';
  @Input() iconColor = 'var(--color-brand-600)';
  @Input() clickable = false;
}
