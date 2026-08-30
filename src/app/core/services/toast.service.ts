import { Injectable, computed, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  title: string;
  message?: string;
  duration: number; // ms — 0 = persistent
}

/**
 * ToastService — global notification toast queue.
 *
 * WHY SIGNALS?
 *   Toasts are a list that changes frequently (push/pop) and is displayed
 *   in a global component (ui-toast). Signals provide fine-grained reactivity:
 *   only the toast container re-renders when the queue changes.
 *
 * USAGE:
 *   inject(ToastService).success('Medicine saved!');
 *   inject(ToastService).error('Failed to load data.', 'Error message details');
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private _idCounter = 0;
  private readonly _toasts = signal<Toast[]>([]);

  /** Public read-only signal for the toast container component */
  readonly toasts = computed(() => this._toasts());

  /** Show a success toast */
  success(title: string, message?: string, duration = 4000): void {
    this.add({ type: 'success', title, message, duration });
  }

  /** Show an error toast */
  error(title: string, message?: string, duration = 6000): void {
    this.add({ type: 'error', title, message, duration });
  }

  /** Show a warning toast */
  warning(title: string, message?: string, duration = 5000): void {
    this.add({ type: 'warning', title, message, duration });
  }

  /** Show an info toast */
  info(title: string, message?: string, duration = 4000): void {
    this.add({ type: 'info', title, message, duration });
  }

  /** Remove a specific toast by ID */
  remove(id: number): void {
    this._toasts.update(toasts => toasts.filter(t => t.id !== id));
  }

  /** Clear all toasts */
  clear(): void {
    this._toasts.set([]);
  }

  private add(config: Omit<Toast, 'id'>): void {
    const id = ++this._idCounter;
    const toast: Toast = { id, ...config };

    this._toasts.update(toasts => [...toasts, toast]);

    // Auto-dismiss after duration
    if (config.duration > 0) {
      setTimeout(() => this.remove(id), config.duration);
    }
  }
}
