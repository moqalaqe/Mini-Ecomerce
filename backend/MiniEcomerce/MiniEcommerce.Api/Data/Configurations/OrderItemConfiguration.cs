using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MiniEcommerce.Api.Domain;

namespace MiniEcommerce.Api.Data.Configurations;

public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.ToTable("OrderItems", table => table.HasCheckConstraint("CK_OrderItems_Quantity", "\"Quantity\" >= 1"));
        builder.HasKey(item => item.Id);
        builder.Property(item => item.UnitPrice).HasPrecision(18, 2);
        builder.HasOne(item => item.Product).WithMany()
            .HasForeignKey(item => item.ProductId).OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(item => new { item.OrderId, item.ProductId }).IsUnique();
    }
}
