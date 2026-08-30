import { Injectable, computed, inject, signal } from '@angular/core';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';
import { ToastService } from '../../../core/services/toast.service';
import { OnlineOrder, OnlineOrderStatus } from '../../../core/models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderFacade {
  private readonly db = inject(MockDatabaseService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly searchTerm = signal('');
  readonly filterStatus = signal<OnlineOrderStatus | 'all'>('all');

  readonly orders = computed(() => this.db.onlineOrders());

  readonly filteredOrders = computed(() => {
    const list = this.orders();
    const status = this.filterStatus();
    const term = this.searchTerm().toLowerCase().trim();

    return list.filter(o => {
      if (status !== 'all' && o.status !== status) return false;
      if (term) {
        return (
          o.orderNumber.toLowerCase().includes(term) ||
          o.customerName.toLowerCase().includes(term) ||
          o.customerPhone.includes(term) ||
          (o.deliveryAddress || '').toLowerCase().includes(term)
        );
      }
      return true;
    });
  });

  readonly stats = computed(() => {
    const list = this.orders();
    const newCount = list.filter(o => o.status === 'New' || o.status === 'Under Review').length;
    const processingCount = list.filter(o => o.status === 'Approved' || o.status === 'Processing').length;
    const outForDeliveryCount = list.filter(o => o.status === 'Out for Delivery' || o.status === 'Ready for Pickup').length;
    const deliveredCount = list.filter(o => o.status === 'Delivered').length;
    const totalRevenue = list.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.grandTotal, 0);

    return {
      newCount,
      processingCount,
      outForDeliveryCount,
      deliveredCount,
      totalRevenue,
    };
  });

  getOrderById(id: number): OnlineOrder | undefined {
    return this.orders().find(o => o.id === id);
  }

  updateStatus(orderId: number, status: OnlineOrderStatus, callback?: () => void): void {
    this.loading.set(true);
    this.db.updateOnlineOrderStatus(orderId, status).subscribe({
      next: (updated) => {
        this.loading.set(false);
        this.toast.success(
          'Order Status Updated',
          `Order ${updated.orderNumber} status changed to ${status}.`
        );
        if (callback) callback();
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.toast.error('Failed to update status', err.message);
      }
    });
  }
}
