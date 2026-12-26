import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { OrderDto } from '../../core/models/order.dto';
import { OrdersService } from '../../core/services/orders.service';

interface OrderState {
  order: OrderDto | null;
  loading: boolean;
  error: string | null;
}

@Component({
  selector: 'app-order-detail-page',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './order-detail-page.html',
  styleUrl: './order-detail-page.scss',
})
export class OrderDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly orders = inject(OrdersService);

  subtotal(order: OrderDto): number {
    return order.items.reduce((cents, item) => cents + Math.round(item.unitPrice * 100) * item.quantity, 0) / 100;
  }

  readonly state$ = this.route.paramMap.pipe(switchMap(params => {
    const id = Number(params.get('id'));
    if (!Number.isSafeInteger(id) || id < 1) {
      return of<OrderState>({ order: null, loading: false, error: 'Invalid order ID.' });
    }
    return this.orders.getOrder(id).pipe(
      map((order): OrderState => ({ order, loading: false, error: null })),
      catchError(() => of<OrderState>({ order: null, loading: false, error: 'Could not load this order.' })),
      startWith<OrderState>({ order: null, loading: true, error: null }),
    );
  }));
}
