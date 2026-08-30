import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { OnlineOrder, OnlineOrderStatus } from '../../../core/models/order.model';
import { MockDatabaseService } from '../../../core/mock-data/mock-database.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly db = inject(MockDatabaseService);

  getOrders(): Observable<OnlineOrder[]> {
    return of(this.db.onlineOrders());
  }

  getOrderById(id: number): Observable<OnlineOrder | undefined> {
    return of(this.db.onlineOrders().find(o => o.id === id));
  }

  updateOrderStatus(orderId: number, status: OnlineOrderStatus): Observable<OnlineOrder> {
    return this.db.updateOnlineOrderStatus(orderId, status);
  }
}
