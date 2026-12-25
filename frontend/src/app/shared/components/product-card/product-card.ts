import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { ProductDto } from '../../../core/models/product.dto';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss'
})
export class ProductCard {
  readonly product = input.required<ProductDto>();
}
