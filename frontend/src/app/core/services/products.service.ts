import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductDto } from '../models/product.dto';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/products`;

  getProducts(search = ''): Observable<ProductDto[]> {
    const term = search.trim();
    const params = term ? new HttpParams().set('search', term) : undefined;
    return this.http.get<ProductDto[]>(this.url, { params }).pipe(map(products => products.map(product => ({
      ...product,
      imageUrl: new URL(product.imageUrl, new URL(environment.apiBaseUrl, window.location.origin)).href,
    }))));
  }
}
