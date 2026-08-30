import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService, Toast } from '../../../core/services/toast.service';
import {
  LucideX,
  LucideCheckCircle,
  LucideAlertCircle,
  LucideAlertTriangle,
  LucideInfo,
} from '@lucide/angular';

/**
 * Toast container — renders the global toast queue.
 * Uses @lucide/angular v1.37 standalone component API.
 */
@Component({
  selector: 'app-ui-toast',
  standalone: true,
  imports: [LucideX, LucideCheckCircle, LucideAlertCircle, LucideAlertTriangle, LucideInfo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-container" aria-live="polite" aria-label="Notifications">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast"
          [class]="'toast toast--' + toast.type"
          role="alert"
          (click)="dismiss(toast.id)"
        >
          <span class="toast__icon" [class]="'toast--' + toast.type + ' toast__icon'">
            @switch (toast.type) {
              @case ('success') {
                <svg lucideCheckCircle [size]="18"></svg>
              }
              @case ('error') {
                <svg lucideAlertCircle [size]="18"></svg>
              }
              @case ('warning') {
                <svg lucideAlertTriangle [size]="18"></svg>
              }
              @default {
                <svg lucideInfo [size]="18"></svg>
              }
            }
          </span>
          <div class="toast__content">
            <p class="toast__title">{{ toast.title }}</p>
            @if (toast.message) {
              <p class="toast__message">{{ toast.message }}</p>
            }
          </div>
          <button
            class="toast__close"
            (click)="$event.stopPropagation(); dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            <svg lucideX [size]="16"></svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      z-index: 9999;
      display: flex;
      flex-direction: column-reverse;
      gap: 0.75rem;
      max-width: 22rem;
      width: 100%;
      pointer-events: none;
    }

    .toast {
      pointer-events: all;
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.875rem 1rem;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-default);
      border-radius: 0.75rem;
      box-shadow: 0 20px 40px -12px rgba(0,0,0,0.2);
      animation: slideInRight 250ms cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;
      border-left-width: 4px;

      &:hover { box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); }
    }

    .toast--success { border-left-color: var(--color-success-500); }
    .toast--error   { border-left-color: var(--color-danger-500); }
    .toast--warning { border-left-color: var(--color-warning-500); }
    .toast--info    { border-left-color: var(--color-info-500); }

    .toast__icon {
      display: flex;
      align-items: center;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .toast--success .toast__icon { color: var(--color-success-600); }
    .toast--error   .toast__icon { color: var(--color-danger-600); }
    .toast--warning .toast__icon { color: var(--color-warning-600); }
    .toast--info    .toast__icon { color: var(--color-info-600); }

    .toast__content { flex: 1; min-width: 0; }

    .toast__title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
      line-height: 1.4;
    }

    .toast__message {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin: 0.25rem 0 0;
      line-height: 1.4;
    }

    .toast__close {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--text-muted);
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.125rem;
      border-radius: 0.25rem;
      transition: color 150ms ease;

      &:hover { color: var(--text-primary); }
    }

    @keyframes slideInRight {
      from { transform: translateX(calc(100% + 1.5rem)); opacity: 0; }
      to   { transform: translateX(0); opacity: 1; }
    }
  `],
})
export class UiToastComponent {
  protected readonly toastService = inject(ToastService);

  dismiss(id: number): void {
    this.toastService.remove(id);
  }
}
