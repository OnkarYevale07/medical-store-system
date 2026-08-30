import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideAlertTriangle, LucideInfo } from '@lucide/angular';
import { ModalComponent } from '../modal/modal.component';

export type ConfirmType = 'danger' | 'warning' | 'info';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent, LucideAlertTriangle, LucideInfo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [isOpen]="isOpen" [size]="'sm'" [showFooter]="false" (close)="cancel.emit()">
      <div class="confirm-body">
        <div class="confirm-icon" [class]="'confirm-icon--' + type">
          @if (type === 'danger' || type === 'warning') {
            <svg lucideAlertTriangle [size]="28"></svg>
          } @else {
            <svg lucideInfo [size]="28"></svg>
          }
        </div>

        <div class="confirm-content">
          <h4 class="confirm-title">{{ title }}</h4>
          <p class="confirm-message">{{ message }}</p>
        </div>

        <div class="confirm-actions">
          <button type="button" class="btn btn-secondary" (click)="cancel.emit()">
            {{ cancelText }}
          </button>
          <button
            type="button"
            class="btn"
            [class]="type === 'danger' ? 'btn-danger' : 'btn-primary'"
            (click)="confirm.emit()"
          >
            {{ confirmText }}
          </button>
        </div>
      </div>
    </app-modal>
  `,
  styles: [`
    .confirm-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1.25rem;
    }

    .confirm-icon {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .confirm-icon--danger {
      background-color: var(--status-danger-bg);
      color: var(--color-danger-600);
    }
    .confirm-icon--warning {
      background-color: var(--status-warning-bg);
      color: var(--color-warning-600);
    }
    .confirm-icon--info {
      background-color: var(--status-info-bg);
      color: var(--color-brand-600);
    }

    .confirm-content {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .confirm-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .confirm-message {
      font-size: 0.875rem;
      color: var(--text-secondary);
      margin: 0;
      line-height: 1.5;
    }

    .confirm-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      width: 100%;
      margin-top: 0.5rem;

      .btn {
        flex: 1;
      }
    }
  `],
})
export class ConfirmDialogComponent {
  @Input({ required: true }) isOpen = false;
  @Input() title = 'Are you sure?';
  @Input() message = 'This action cannot be undone.';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';
  @Input() type: ConfirmType = 'danger';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
