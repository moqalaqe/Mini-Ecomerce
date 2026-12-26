import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { OrderDto } from '../../core/models/order.dto';
import { ProductDto } from '../../core/models/product.dto';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { ProductsService } from '../../core/services/products.service';
import { CartPage } from './cart-page';

const product: ProductDto = {
  id: 1, name: 'Mouse', description: 'Wireless mouse', price: 19.95,
  stockQuantity: 2, imageUrl: '/mouse.svg', isActive: true,
};

describe('CartPage', () => {
  let response: Subject<HttpResponse<OrderDto>>;
  let stock: Subject<ProductDto[]>;
  let placeOrder: ReturnType<typeof vi.fn>;
  let cart: CartService;

  beforeEach(() => {
    localStorage.clear();
    response = new Subject();
    stock = new Subject();
    placeOrder = vi.fn(() => response);
    TestBed.configureTestingModule({
      imports: [CartPage],
      providers: [provideRouter([]),
        { provide: OrdersService, useValue: { placeOrder } },
        { provide: ProductsService, useValue: { getProducts: () => stock } }],
    });
    cart = TestBed.inject(CartService);
    cart.addProduct(product);
    cart.addProduct(product);
  });

  afterEach(() => localStorage.clear());

  it('disables repeated submission and clears the cart on 201', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(CartPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    page.placeOrder();
    page.placeOrder();
    fixture.detectChanges();
    expect(placeOrder).toHaveBeenCalledExactlyOnceWith({ items: [{ productId: 1, quantity: 2 }] });
    expect((fixture.nativeElement.querySelector('.checkout-button') as HTMLButtonElement).disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Submitting order');
    response.next(new HttpResponse({ status: 201, body: { id: 7, total: 39.9, createdAt: '', items: [] } }));
    response.complete();
    expect(cart.itemCount()).toBe(0);
    expect(JSON.parse(localStorage.getItem('mini-ecommerce-cart')!)).toEqual({ items: [] });
    expect(navigate).toHaveBeenCalledWith(['/orders', 7]);
  });

  it('shows the conflict detail and refreshes stock without clearing the cart', () => {
    const fixture = TestBed.createComponent(CartPage);
    fixture.detectChanges();
    fixture.componentInstance.placeOrder();
    response.error(new HttpErrorResponse({ status: 409, error: { detail: 'Only one remains.' } }));
    stock.next([{ ...product, stockQuantity: 1 }]);
    stock.complete();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Only one remains.');
    expect(fixture.nativeElement.textContent).toContain('Only 1 available');
    expect(cart.quantityFor(1)).toBe(2);
    expect(cart.canCheckout()).toBe(false);
    cart.setQuantity(1, 1);
    expect(cart.canCheckout()).toBe(true);
  });

  it('displays subtotal and total and validates an unavailable cart', () => {
    cart.refreshProducts([{ ...product, stockQuantity: 0 }]);
    const fixture = TestBed.createComponent(CartPage);
    fixture.detectChanges();
    fixture.componentInstance.placeOrder();
    fixture.detectChanges();
    expect(placeOrder).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Adjust unavailable items');
    expect(fixture.nativeElement.textContent).toContain('Subtotal');
    expect(fixture.nativeElement.textContent).toContain('Total');
  });
});
