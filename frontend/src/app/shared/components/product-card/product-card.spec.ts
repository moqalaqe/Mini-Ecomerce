import { TestBed } from '@angular/core/testing';
import { ProductDto } from '../../../core/models/product.dto';
import { ProductCard } from './product-card';

const product: ProductDto = {
  id: 1, name: 'Mouse', description: 'Wireless mouse', price: 19.95,
  stockQuantity: 2, imageUrl: '/mouse.svg', isActive: true,
};

describe('ProductCard', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [ProductCard] }));

  it('disables adding when unavailable or at the cart stock limit', () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', { ...product, stockQuantity: 0 });
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fixture.componentRef.setInput('product', product);
    fixture.componentRef.setInput('quantityInCart', 2);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    fixture.componentRef.setInput('product', { ...product, isActive: false });
    fixture.componentRef.setInput('quantityInCart', 0);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });

  it('emits the product when the enabled button is clicked', () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', product);
    const emitted = vi.fn();
    fixture.componentInstance.addToCart.subscribe(emitted);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(emitted).toHaveBeenCalledExactlyOnceWith(product);
  });
});
