import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateOrderDto, OrderDto } from '../models/order.dto';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/orders`;

  placeOrder(order: CreateOrderDto): Observable<HttpResponse<OrderDto>> {
    return this.http.post<OrderDto>(this.url, order, { observe: 'response' });
  }

  getOrders(): Observable<OrderDto[]> {
    return this.http.get<OrderDto[]>(this.url);
  }

  getOrder(id: number): Observable<OrderDto> {
    return this.http.get<OrderDto>(`${this.url}/${id}`);
  }
}
