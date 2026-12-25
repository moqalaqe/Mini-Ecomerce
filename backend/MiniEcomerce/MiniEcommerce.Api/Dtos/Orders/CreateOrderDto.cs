namespace MiniEcommerce.Api.Dtos.Orders;

public record CreateOrderDto(List<CreateOrderItemDto?>? Items);

public record CreateOrderItemDto(int ProductId, int Quantity);
