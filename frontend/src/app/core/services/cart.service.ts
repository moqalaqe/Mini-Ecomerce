import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Cart, CartItem } from '../models/cart';
import { ProductDto } from '../models/product.dto';
import { readCart, watchCart, writeCart } from './cart-storage';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cart = signal<Cart>(readCart());

  readonly items = computed(() => this.cart().items);
  readonly itemCount = computed(() => this.items().reduce((count, item) => count + item.quantity, 0));
  readonly canCheckout = computed(() => this.items().length > 0 && this.items().every(item =>
    item.product.isActive && item.quantity <= item.product.stockQuantity));
  readonly subtotal = computed(() => this.items().reduce(
    (cents, item) => cents + Math.round(item.product.price * 100) * item.quantity, 0
  ) / 100);
  readonly total = computed(() => this.subtotal());

  constructor() {
    const stopWatching = watchCart(cart => this.cart.set(cart));
    this.destroyRef.onDestroy(stopWatching);
  }

  quantityFor(productId: number): number {
    return this.items().find(item => item.product.id === productId)?.quantity ?? 0;
  }

  addProduct(product: ProductDto): boolean {
    if (!product.isActive || !Number.isInteger(product.stockQuantity) || product.stockQuantity <= 0) return false;

    const quantity = this.quantityFor(product.id);
    if (quantity >= product.stockQuantity) return false;

    const items = this.items();
    this.updateCart(quantity === 0
      ? [...items, { product, quantity: 1 }]
      : items.map(item => item.product.id === product.id ? { product, quantity: item.quantity + 1 } : item));
    return true;
  }

  setQuantity(productId: number, quantity: number): void {
    if (!Number.isInteger(quantity)) return;
    this.updateCart(this.items().map(item => item.product.id === productId
      ? { ...item, quantity: Math.max(1, Math.min(quantity, Math.max(item.quantity, item.product.stockQuantity))) }
      : item));
  }

  refreshProducts(products: ProductDto[]): void {
    const byId = new Map(products.map(product => [product.id, product]));
    this.updateCart(this.items().map(item => ({
      ...item,
      product: byId.get(item.product.id) ?? { ...item.product, isActive: false, stockQuantity: 0 },
    })));
  }

  removeProduct(productId: number): void {
    this.updateCart(this.items().filter(item => item.product.id !== productId));
  }

  clear(): void {
    this.updateCart([]);
  }

  private updateCart(items: CartItem[]): void {
    const cart = { items };
    this.cart.set(cart);
    writeCart(cart);
  }
}
