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
        new() { Name = "Travel Mug", Description = "Insulated stainless steel mug with a spill-resistant lid.", Price = 19.95m, StockQuantity = 45, ImageUrl = "/images/mug.svg", IsActive = true },
        new() { Name = "Wireless Mouse", Description = "Compact wireless mouse with a quiet scroll wheel.", Price = 29.99m, StockQuantity = 35, ImageUrl = "/images/mouse.svg", IsActive = true },
        new() { Name = "USB Hub", Description = "Four-port USB hub for a laptop or desktop.", Price = 24.50m, StockQuantity = 27, ImageUrl = "/images/hub.svg", IsActive = true },
        new() { Name = "Portable Speaker", Description = "Portable speaker with a rechargeable battery.", Price = 49.90m, StockQuantity = 21, ImageUrl = "/images/speaker.svg", IsActive = true },
        new() { Name = "Notebook", Description = "Hardcover notebook with 160 lined pages.", Price = 12.75m, StockQuantity = 60, ImageUrl = "/images/notebook.svg", IsActive = true },
        new() { Name = "Monitor Stand", Description = "Raised desktop stand with space for a keyboard.", Price = 39.00m, StockQuantity = 16, ImageUrl = "/images/stand.svg", IsActive = true },
        new() { Name = "Water Bottle", Description = "Reusable 750 ml bottle with a screw-top lid.", Price = 17.50m, StockQuantity = 38, ImageUrl = "/images/bottle.svg", IsActive = true }
    ];

    public static void Seed(DbContext context)
    {
        var names = context.Set<Product>().Select(product => product.Name).ToList().ToHashSet(StringComparer.Ordinal);
        var missing = CreateProducts().Where(product => names.Add(product.Name)).ToArray();
        if (missing.Length == 0) return;
        context.Set<Product>().AddRange(missing);
        context.SaveChanges();
    }

    public static async Task SeedAsync(DbContext context, CancellationToken cancellationToken)
    {
        var names = (await context.Set<Product>().Select(product => product.Name).ToListAsync(cancellationToken))
            .ToHashSet(StringComparer.Ordinal);
        var missing = CreateProducts().Where(product => names.Add(product.Name)).ToArray();
        if (missing.Length == 0) return;
        context.Set<Product>().AddRange(missing);
        await context.SaveChangesAsync(cancellationToken);
    }
}
