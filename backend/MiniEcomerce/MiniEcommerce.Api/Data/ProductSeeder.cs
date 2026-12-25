using Microsoft.EntityFrameworkCore;
using MiniEcommerce.Api.Domain;

namespace MiniEcommerce.Api.Data;

public static class ProductSeeder
{
    private static Product[] CreateProducts() =>
    [
        new() { Name = "Wireless Headphones", Description = "Over-ear headphones with soft cushions and wireless audio.", Price = 79.99m, StockQuantity = 24, ImageUrl = "/images/headphones.svg", IsActive = true },
        new() { Name = "Mechanical Keyboard", Description = "Compact keyboard with tactile mechanical switches.", Price = 89.00m, StockQuantity = 18, ImageUrl = "/images/keyboard.svg", IsActive = true },
        new() { Name = "Desk Lamp", Description = "Adjustable LED desk lamp with a warm light setting.", Price = 34.50m, StockQuantity = 32, ImageUrl = "/images/lamp.svg", IsActive = true },
        new() { Name = "Travel Mug", Description = "Insulated stainless steel mug with a spill-resistant lid.", Price = 19.95m, StockQuantity = 45, ImageUrl = "/images/mug.svg", IsActive = true }
    ];

    public static void Seed(DbContext context)
    {
        if (context.Set<Product>().Any()) return;
        context.Set<Product>().AddRange(CreateProducts());
        context.SaveChanges();
    }

    public static async Task SeedAsync(DbContext context, CancellationToken cancellationToken)
    {
        if (await context.Set<Product>().AnyAsync(cancellationToken)) return;
        context.Set<Product>().AddRange(CreateProducts());
        await context.SaveChangesAsync(cancellationToken);
    }
}
