using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using MiniEcommerce.Api.Data;
using MiniEcommerce.Api.Domain;

namespace MiniEcommerce.Tests;

internal sealed class TestDatabase : IAsyncDisposable
{
    private readonly string path = Path.Combine(Path.GetTempPath(), $"mini-ecommerce-test-{Guid.NewGuid():N}.db");

    public AppDbContext CreateContext()
    {
        var connection = new SqliteConnectionStringBuilder { DataSource = path, Pooling = false }.ToString();
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(connection).Options;
        return new AppDbContext(options);
    }

    public static async Task<TestDatabase> CreateAsync()
    {
        var database = new TestDatabase();
        await using var db = database.CreateContext();
        await db.Database.MigrateAsync();
        return database;
    }

    public static Product Product(string name, decimal price, int stock, bool active = true) => new()
    {
        Name = name, Description = name, Price = price, StockQuantity = stock,
        ImageUrl = "/images/test.svg", IsActive = active
    };

    public ValueTask DisposeAsync()
    {
        File.Delete(path);
        return ValueTask.CompletedTask;
    }
}
