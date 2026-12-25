using Microsoft.EntityFrameworkCore;
using MiniEcommerce.Api.Data.Configurations;
using MiniEcommerce.Api.Domain;

namespace MiniEcommerce.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new ProductConfiguration());
    }
}
