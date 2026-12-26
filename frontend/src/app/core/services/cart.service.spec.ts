import { TestBed } from '@angular/core/testing';
import { ProductDto } from '../models/product.dto';
import { CartService } from './cart.service';

const product: ProductDto = {
  id: 1, name: 'Mouse', description: 'Wireless mouse', price: 19.95,
  stockQuantity: 2, imageUrl: '/mouse.svg', isActive: true,
};

describe('CartService', () => {
  let cart: CartService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    cart = TestBed.inject(CartService);
  });

  afterEach(() => localStorage.clear());

  it('updates count, subtotal, total and storage as items change', () => {
    expect(cart.itemCount()).toBe(0);
    expect(cart.addProduct(product)).toBe(true);
    expect(cart.addProduct(product)).toBe(true);
    expect(cart.addProduct(product)).toBe(false);
    expect(cart.itemCount()).toBe(2);
    expect(cart.subtotal()).toBe(39.90);
    expect(cart.total()).toBe(39.90);
    expect(JSON.parse(localStorage.getItem('mini-ecommerce-cart')!).items[0].quantity).toBe(2);
    cart.setQuantity(1, 1);
    expect(cart.total()).toBe(19.95);
    cart.removeProduct(1);
    expect(cart.items()).toEqual([]);
    cart.addProduct(product);
    cart.clear();
    expect(cart.total()).toBe(0);
    expect(JSON.parse(localStorage.getItem('mini-ecommerce-cart')!)).toEqual({ items: [] });
  });

  it('rejects unavailable products and preserves quantities when stock refreshes', () => {
    expect(cart.addProduct({ ...product, stockQuantity: 0 })).toBe(false);
    expect(cart.addProduct({ ...product, isActive: false })).toBe(false);
    cart.addProduct(product);
    cart.addProduct(product);
    cart.refreshProducts([{ ...product, stockQuantity: 1 }]);
    expect(cart.quantityFor(1)).toBe(2);
    expect(cart.canCheckout()).toBe(false);
    cart.setQuantity(1, 1);
    expect(cart.canCheckout()).toBe(true);
    cart.refreshProducts([]);
    expect(cart.canCheckout()).toBe(false);
    expect(cart.items()[0].product.isActive).toBe(false);
  });

  it('loads a saved cart and ignores malformed entries', () => {
    TestBed.resetTestingModule();
    localStorage.setItem('mini-ecommerce-cart', JSON.stringify({ items: [
      { product, quantity: 3 }, { product: {}, quantity: 1 },
    ] }));
    const restored = TestBed.inject(CartService);
    expect(restored.itemCount()).toBe(3);
    expect(restored.canCheckout()).toBe(false);
  });
});
