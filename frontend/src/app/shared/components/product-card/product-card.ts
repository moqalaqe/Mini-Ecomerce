import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ProductDto } from '../../../core/models/product.dto';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss'
})
export class ProductCard {
  readonly product = input.required<ProductDto>();
  readonly quantityInCart = input(0);
  readonly addToCart = output<ProductDto>();
}
