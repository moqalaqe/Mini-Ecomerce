using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MiniEcommerce.Api.Dtos.Orders;
using MiniEcommerce.Api.Exceptions;
using MiniEcommerce.Api.Services;

namespace MiniEcommerce.Tests;

public class OrderServiceTests
{
    [Fact]
    public async Task TwoClientsBuyingTheLastItem_OnlyOneOrderCommits()
    {
        await using var database = await TestDatabase.CreateAsync();
        int productId;
        await using (var db = database.CreateContext())
        {
            var product = TestDatabase.Product("Last item", 12.50m, 1);
            db.Products.Add(product);
            await db.SaveChangesAsync();
            productId = product.Id;
        }

        var start = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        Task<int> Buy() => Task.Run(async () =>
        {
            await start.Task;
            await using var db = database.CreateContext();
            try
            {
                await new OrderService(db).CreateAsync(new CreateOrderDto([new(productId, 1)]), default);
                return 201;
            }
            catch (OrderException ex) { return ex.StatusCode; }
        });

        var first = Buy();
        var second = Buy();
        start.SetResult();
        var results = await Task.WhenAll(first, second);
        Assert.Equal(new[] { 201, 409 }, results.OrderBy(status => status));
        await using var verify = database.CreateContext();
        Assert.Equal(0, (await verify.Products.SingleAsync()).StockQuantity);
        Assert.Equal(1, await verify.Orders.CountAsync());
        Assert.Equal(1, await verify.OrderItems.CountAsync());
    }

    [Fact]
    public async Task UsesDatabasePricesAndCombinesDuplicateLines()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var db = database.CreateContext();
        var first = TestDatabase.Product("First", 12.35m, 10);
        var second = TestDatabase.Product("Second", 2.10m, 10);
        db.Products.AddRange(first, second);
        await db.SaveChangesAsync();
        var json = $$"""{"total":1,"items":[{"productId":{{first.Id}},"quantity":1,"unitPrice":0.01},{"productId":{{first.Id}},"quantity":2},{"productId":{{second.Id}},"quantity":2}]}""";
        var request = JsonSerializer.Deserialize<CreateOrderDto>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web));

        var result = await new OrderService(db).CreateAsync(request, default);

        Assert.Equal(41.25m, result.Total);
        Assert.Equal(2, result.Items.Count);
        Assert.Equal(3, result.Items.Single(item => item.ProductId == first.Id).Quantity);
        Assert.Equal(12.35m, result.Items.Single(item => item.ProductId == first.Id).UnitPrice);
        await using var verify = database.CreateContext();
        Assert.Equal(41.25m, (await verify.Orders.SingleAsync()).Total);
        Assert.Equal(7, (await verify.Products.SingleAsync(p => p.Id == first.Id)).StockQuantity);
    }

    [Theory]
    [InlineData("null")]
    [InlineData("{}")]
    [InlineData("{\"items\":[]}")]
    [InlineData("{\"items\":[null]}")]
    [InlineData("{\"items\":[{\"productId\":0,\"quantity\":1}]}")]
    [InlineData("{\"items\":[{\"productId\":1,\"quantity\":0}]}")]
    [InlineData("{\"items\":[{\"productId\":1,\"quantity\":-1}]}")]
    [InlineData("{\"items\":[{\"productId\":1,\"quantity\":2147483647},{\"productId\":1,\"quantity\":1}]}")]
    public async Task InvalidInputIsRejectedBeforeWriting(string json)
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var db = database.CreateContext();
        var request = JsonSerializer.Deserialize<CreateOrderDto>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web));
        var error = await Assert.ThrowsAsync<OrderException>(() => new OrderService(db).CreateAsync(request, default));
        Assert.Equal(400, error.StatusCode);
        Assert.Empty(await db.Orders.ToListAsync());
    }

    [Fact]
    public async Task MissingAndInactiveProductsAreRejected()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var db = database.CreateContext();
        var inactive = TestDatabase.Product("Inactive", 1m, 2, false);
        db.Products.Add(inactive);
        await db.SaveChangesAsync();
        var service = new OrderService(db);
        var missing = await Assert.ThrowsAsync<OrderException>(() => service.CreateAsync(new([new(999, 1)]), default));
        var unavailable = await Assert.ThrowsAsync<OrderException>(() => service.CreateAsync(new([new(inactive.Id, 1)]), default));
        Assert.Equal(404, missing.StatusCode);
        Assert.Equal(409, unavailable.StatusCode);
        Assert.Empty(await db.Orders.ToListAsync());
    }

    [Fact]
    public async Task InsufficientStockRollsBackEarlierDeductions()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var db = database.CreateContext();
        var first = TestDatabase.Product("First", 1m, 5);
        var second = TestDatabase.Product("Second", 1m, 0);
        db.Products.AddRange(first, second);
        await db.SaveChangesAsync();
        var error = await Assert.ThrowsAsync<OrderException>(() => new OrderService(db)
            .CreateAsync(new([new(first.Id, 2), new(second.Id, 1)]), default));
        Assert.Equal(409, error.StatusCode);
        Assert.Equal(5, (await db.Products.AsNoTracking().SingleAsync(p => p.Id == first.Id)).StockQuantity);
        Assert.Empty(await db.Orders.ToListAsync());
    }
}
