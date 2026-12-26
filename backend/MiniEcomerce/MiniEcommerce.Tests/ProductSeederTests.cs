using Microsoft.EntityFrameworkCore;
using MiniEcommerce.Api.Data;

namespace MiniEcommerce.Tests;

public class ProductSeederTests
{
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task RepeatedSeedingAddsMissingProductsWithoutDuplicates(bool asynchronous)
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var db = database.CreateContext();
        db.Products.Add(TestDatabase.Product("Wireless Headphones", 1m, 2));
        await db.SaveChangesAsync();

        if (asynchronous)
        {
            await ProductSeeder.SeedAsync(db, default);
            await ProductSeeder.SeedAsync(db, default);
        }
        else
        {
            ProductSeeder.Seed(db);
            ProductSeeder.Seed(db);
        }

        var products = await db.Products.AsNoTracking().ToListAsync();
        Assert.Equal(10, products.Count);
        Assert.Equal(products.Count, products.Select(product => product.Name).Distinct().Count());
        Assert.Equal(1m, products.Single(product => product.Name == "Wireless Headphones").Price);
    }
}
