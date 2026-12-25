import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    loadComponent: () => import('./pages/products/products-page').then(m => m.ProductsPage)
  },
  {
    path: 'cart',
    loadComponent: () => import('./pages/cart/cart-page').then(m => m.CartPage)
  },
  {
    path: 'orders',
    loadComponent: () => import('./pages/orders/orders-page').then(m => m.OrdersPage)
  },
  {
    path: 'orders/:id',
    loadComponent: () => import('./pages/order-detail/order-detail-page').then(m => m.OrderDetailPage)
  },
  { path: '**', redirectTo: 'products' }
];
