import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { OrderDto } from '../../core/models/order.dto';
import { OrdersService } from '../../core/services/orders.service';

interface OrdersState {
  orders: OrderDto[];
  loading: boolean;
  error: string | null;
}

@Component({
  selector: 'app-orders-page',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.scss',
})
export class OrdersPage {
  private readonly orders = inject(OrdersService);
  readonly state$ = this.orders.getOrders().pipe(
    map((orders): OrdersState => ({ orders, loading: false, error: null })),
    catchError(() => of<OrdersState>({ orders: [], loading: false, error: 'Could not load order history.' })),
    startWith<OrdersState>({ orders: [], loading: true, error: null }),
  );
}
