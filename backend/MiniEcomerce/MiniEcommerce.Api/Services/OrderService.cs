using Microsoft.EntityFrameworkCore;
using MiniEcommerce.Api.Data;
using MiniEcommerce.Api.Domain;
using MiniEcommerce.Api.Dtos.Orders;
using MiniEcommerce.Api.Exceptions;

namespace MiniEcommerce.Api.Services;

public class OrderService(AppDbContext db)
{
    public async Task<OrderDto> CreateAsync(CreateOrderDto? request, CancellationToken cancellationToken)
    {
        var quantities = Normalize(request);

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        var ids = quantities.Keys.ToArray();
        var products = await db.Products.AsNoTracking()
            .Where(product => ids.Contains(product.Id))
            .ToDictionaryAsync(product => product.Id, cancellationToken);

        foreach (var id in ids)
        {
            if (!products.TryGetValue(id, out var product))
                throw new OrderException(404, "Product not found", $"Product {id} does not exist.");
            if (!product.IsActive)
                throw new OrderException(409, "Product unavailable", $"Product {id} is inactive.");
        }

        foreach (var (id, quantity) in quantities.OrderBy(pair => pair.Key))
        {
            var updated = await db.Products
                .Where(product => product.Id == id && product.IsActive && product.StockQuantity >= quantity)
                .ExecuteUpdateAsync(setters => setters.SetProperty(
                    product => product.StockQuantity, product => product.StockQuantity - quantity), cancellationToken);

            if (updated != 1)
                throw new OrderException(409, "Insufficient stock", $"Product {id} does not have enough stock.");
        }

        var order = new Order { CreatedAt = DateTime.UtcNow };
        foreach (var (id, quantity) in quantities.OrderBy(pair => pair.Key))
        {
            var price = products[id].Price;
            order.Items.Add(new OrderItem { ProductId = id, Quantity = quantity, UnitPrice = price });
            order.Total = checked(order.Total + price * quantity);
        }

        db.Orders.Add(order);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new OrderDto(order.Id, order.Total, order.CreatedAt, order.Items.Select(item =>
            new OrderItemDto(item.Id, item.ProductId, products[item.ProductId].Name, item.Quantity, item.UnitPrice)).ToList());
    }

    public Task<List<OrderDto>> GetAllAsync(CancellationToken cancellationToken) =>
        ProjectOrders(db.Orders.AsNoTracking().OrderByDescending(order => order.CreatedAt).ThenByDescending(order => order.Id))
            .ToListAsync(cancellationToken);

    public Task<OrderDto?> GetByIdAsync(int id, CancellationToken cancellationToken) =>
        ProjectOrders(db.Orders.AsNoTracking().Where(order => order.Id == id)).FirstOrDefaultAsync(cancellationToken);

    private static IQueryable<OrderDto> ProjectOrders(IQueryable<Order> orders) => orders.Select(order =>
        new OrderDto(order.Id, order.Total, order.CreatedAt, order.Items.OrderBy(item => item.Id).Select(item =>
            new OrderItemDto(item.Id, item.ProductId, item.Product.Name, item.Quantity, item.UnitPrice)).ToList()));

    private static Dictionary<int, int> Normalize(CreateOrderDto? request)
    {
        if (request?.Items is not { Count: > 0 })
            throw new OrderException(400, "Invalid order", "At least one order item is required.");

        var quantities = new Dictionary<int, int>();
        foreach (var item in request.Items)
        {
            if (item is null || item.ProductId <= 0 || item.Quantity < 1)
                throw new OrderException(400, "Invalid order", "Each item needs a positive product ID and quantity.");

            var existing = quantities.GetValueOrDefault(item.ProductId);
            if (item.Quantity > int.MaxValue - existing)
                throw new OrderException(400, "Invalid order", "The combined quantity is too large.");
            quantities[item.ProductId] = existing + item.Quantity;
        }
        return quantities;
    }
}
