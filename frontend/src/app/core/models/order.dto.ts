export interface CreateOrderItemDto {
  productId: number;
  quantity: number;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
}

export interface OrderItemDto {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderDto {
  id: number;
  total: number;
  createdAt: string;
  items: OrderItemDto[];
}

export interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
}
