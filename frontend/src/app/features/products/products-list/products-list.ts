import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ProductDto } from '../../../core/models/product.dto';
import { ProductsService } from '../../../core/services/products.service';
import { ProductCard } from '../../../shared/components/product-card/product-card';

interface ProductsListState {
  products: ProductDto[];
  loading: boolean;
  error: string | null;
}

@Component({
  selector: 'app-products-list',
  imports: [AsyncPipe, ReactiveFormsModule, ProductCard],
  templateUrl: './products-list.html',
  styleUrl: './products-list.scss'
})
export class ProductsList {
  private readonly productsService = inject(ProductsService);
  readonly search = new FormControl('', { nonNullable: true });

  readonly state$ = this.search.valueChanges.pipe(
    startWith(''),
    debounceTime(250),
    distinctUntilChanged(),
    switchMap(search => this.productsService.getProducts(search).pipe(
      map((products): ProductsListState => ({
        products: products.map(product => ({
          ...product,
          imageUrl: new URL(product.imageUrl, new URL(environment.apiBaseUrl, window.location.origin)).href
        })),
        loading: false,
        error: null
      })),
      catchError(() => of<ProductsListState>({ products: [], loading: false, error: 'Could not load products. Please try again.' })),
      startWith<ProductsListState>({ products: [], loading: true, error: null })
    ))
  );
}
