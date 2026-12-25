namespace MiniEcommerce.Api.Dtos.Orders;

public record OrderDto(int Id, decimal Total, DateTime CreatedAt, List<OrderItemDto> Items);

public record OrderItemDto(int Id, int ProductId, string ProductName, int Quantity, decimal UnitPrice);
