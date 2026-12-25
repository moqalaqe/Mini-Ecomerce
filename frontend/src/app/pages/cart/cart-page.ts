import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProblemDetails } from '../../core/models/order.dto';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { ProductsService } from '../../core/services/products.service';

@Component({
  selector: 'app-cart-page',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.scss',
})
export class CartPage {
  readonly cart = inject(CartService);
  private readonly orders = inject(OrdersService);
  private readonly products = inject(ProductsService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly isSubmitting = signal(false);
  readonly checkoutError = signal<string | null>(null);
  readonly validationMessage = signal<string | null>(null);
  readonly isRefreshingStock = signal(false);
  readonly stockRefreshFailed = signal(false);

  placeOrder(): void {
    if (this.isSubmitting() || this.isRefreshingStock() || this.stockRefreshFailed()) return;
    this.validationMessage.set(null);
    this.checkoutError.set(null);
    if (!this.cart.canCheckout()) {
      this.validationMessage.set('Adjust unavailable items or quantities before placing your order.');
      return;
    }

    const items = this.cart.items().map(item => ({ productId: item.product.id, quantity: item.quantity }));
    this.isSubmitting.set(true);
    this.orders.placeOrder({ items }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isSubmitting.set(false)),
    ).subscribe({
      next: response => {
        if (response.status !== 201 || !response.body) {
          this.checkoutError.set('The order confirmation could not be read. Check your order history before retrying.');
          return;
        }
        this.cart.clear();
        void this.router.navigate(['/orders', response.body.id]);
      },
      error: (error: unknown) => {
        const problem = error instanceof HttpErrorResponse ? error.error as ProblemDetails | null : null;
        const detail = typeof problem?.detail === 'string' ? problem.detail : null;
        if (error instanceof HttpErrorResponse && error.status === 409) {
          this.checkoutError.set(detail ?? 'Stock has changed. Review your cart and try again.');
          this.refreshStock();
        } else {
          this.checkoutError.set(detail ?? 'Could not place your order. Check your order history before retrying.');
        }
      },
    });
  }

  refreshStock(): void {
    if (this.isRefreshingStock()) return;
    this.isRefreshingStock.set(true);
    this.stockRefreshFailed.set(false);
    this.products.getProducts().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isRefreshingStock.set(false)),
    ).subscribe({
      next: products => this.cart.refreshProducts(products),
      error: () => this.stockRefreshFailed.set(true),
    });
  }
}
