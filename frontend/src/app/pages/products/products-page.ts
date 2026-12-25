import { Component } from '@angular/core';
import { ProductsList } from '../../features/products/products-list/products-list';

@Component({
  selector: 'app-products-page',
  imports: [ProductsList],
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss'
})
export class ProductsPage {}
