namespace MiniEcommerce.Api.Exceptions;

public class OrderException(int statusCode, string title, string message) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
    public string Title { get; } = title;
}
