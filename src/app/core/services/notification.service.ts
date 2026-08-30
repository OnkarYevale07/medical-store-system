import { Injectable, computed, signal } from '@angular/core';
import { relativeTime } from '../utils/date.utils';

export type NotificationType =
  | 'LOW_STOCK'
  | 'EXPIRY_ALERT'
  | 'NEW_ORDER'
  | 'ORDER_UPDATE'
  | 'PURCHASE_APPROVED'
  | 'PURCHASE_RECEIVED'
  | 'SYSTEM'
  | 'PRESCRIPTION_REVIEW';

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  link?: string; // Route to navigate on click
  metadata?: Record<string, unknown>; // Additional data for the notification
}

/**
 * NotificationService — manages in-app notifications.
 *
 * CURRENT IMPLEMENTATION: Mock data.
 *
 * FUTURE INTEGRATION: SignalR / WebSocket.
 *   When the .NET API is ready, replace loadMockNotifications() with
 *   a SignalR HubConnection that pushes notifications in real-time.
 *
 *   Hub subscription would look like:
 *     this.hubConnection.on('ReceiveNotification', (notification) => {
 *       this._notifications.update(n => [notification, ...n]);
 *     });
 *
 * The signal-based state here is compatible with that future addition
 * — no component changes needed.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _notifications = signal<AppNotification[]>([]);

  /** All notifications */
  readonly notifications = computed(() => this._notifications());

  /** Unread count — shown in header badge */
  readonly unreadCount = computed(() =>
    this._notifications().filter(n => !n.isRead).length
  );

  /** Only unread notifications */
  readonly unreadNotifications = computed(() =>
    this._notifications().filter(n => !n.isRead)
  );

  constructor() {
    this.loadMockNotifications();
  }

  markAsRead(id: number): void {
    this._notifications.update(notifications =>
      notifications.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
  }

  markAllAsRead(): void {
    this._notifications.update(notifications =>
      notifications.map(n => ({ ...n, isRead: true }))
    );
  }

  addNotification(notification: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>): void {
    const newNotification: AppNotification = {
      ...notification,
      id: Date.now(),
      createdAt: new Date(),
      isRead: false,
    };
    this._notifications.update(n => [newNotification, ...n]);
  }

  getRelativeTime(date: Date): string {
    return relativeTime(date);
  }

  private loadMockNotifications(): void {
    const now = new Date();
    const mock: AppNotification[] = [
      {
        id: 1,
        type: 'LOW_STOCK',
        title: 'Low Stock Alert',
        message: 'Paracetamol 500mg is running low (12 strips remaining)',
        isRead: false,
        createdAt: new Date(now.getTime() - 5 * 60 * 1000), // 5 min ago
        link: '/inventory',
      },
      {
        id: 2,
        type: 'EXPIRY_ALERT',
        title: 'Expiry Alert',
        message: 'Amoxicillin 500mg (Batch: BTC-2024-089) expires in 18 days',
        isRead: false,
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2h ago
        link: '/expiry',
      },
      {
        id: 3,
        type: 'NEW_ORDER',
        title: 'New Online Order',
        message: 'Order #ORD-2026-1045 received from Kavya Mehta',
        isRead: false,
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000), // 4h ago
        link: '/orders/1045',
      },
      {
        id: 4,
        type: 'PURCHASE_APPROVED',
        title: 'Purchase Order Approved',
        message: 'PO #PO-2026-089 has been approved by Manager',
        isRead: true,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 1 day ago
        link: '/purchases/89',
      },
      {
        id: 5,
        type: 'LOW_STOCK',
        title: 'Low Stock Alert',
        message: 'Cetirizine 10mg stock has fallen below reorder level',
        isRead: true,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        link: '/inventory',
      },
      {
        id: 6,
        type: 'PRESCRIPTION_REVIEW',
        title: 'Prescription Pending Review',
        message: 'Customer Arjun Singh uploaded a prescription for order #ORD-2026-1042',
        isRead: false,
        createdAt: new Date(now.getTime() - 30 * 60 * 1000), // 30 min ago
        link: '/prescriptions',
      },
    ];
    this._notifications.set(mock);
  }
}
