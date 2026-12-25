namespace MiniEcommerce.Api.Domain;

public class Product
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Description { get; set; }
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public required string ImageUrl { get; set; }
    public bool IsActive { get; set; }
}
