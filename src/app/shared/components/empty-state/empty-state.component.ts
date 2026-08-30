import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { LucidePackageOpen, LucidePlus, LucideIconBase } from '@lucide/angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [NgComponentOutlet, LucidePackageOpen, LucidePlus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state">
      <div class="empty-state__icon">
        @if (icon) {
          <ng-container *ngComponentOutlet="icon" />
        } @else {
          <svg lucidePackageOpen [size]="36"></svg>
        }
      </div>
      <h3 class="empty-state__title">{{ title }}</h3>
      <p class="empty-state__description">{{ description }}</p>

      @if (actionLabel) {
        <button type="button" class="btn btn-primary empty-state__action" (click)="actionClick.emit()">
          <svg lucidePlus [size]="16"></svg>
          {{ actionLabel }}
        </button>
      }
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 3rem 1.5rem;
      background-color: var(--bg-surface);
      border-radius: var(--radius-lg);
      border: 1px dashed var(--border-default);
    }

    .empty-state__icon {
      width: 64px;
      height: 64px;
      border-radius: 16px;
      background-color: var(--bg-subtle);
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
    }

    .empty-state__title {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.375rem;
    }

    .empty-state__description {
      font-size: 0.875rem;
      color: var(--text-secondary);
      max-width: 380px;
      margin: 0 0 1.25rem;
      line-height: 1.5;
    }

    .empty-state__action {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
  `],
})
export class EmptyStateComponent {
  @Input() title = 'No records found';
  @Input() description = 'There are no items matching your criteria.';
  @Input() icon?: Type<LucideIconBase>;
  @Input() actionLabel?: string;
  @Output() actionClick = new EventEmitter<void>();
}
