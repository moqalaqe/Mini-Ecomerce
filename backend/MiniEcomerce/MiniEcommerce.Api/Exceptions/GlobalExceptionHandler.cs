using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace MiniEcommerce.Api.Exceptions;

public class GlobalExceptionHandler(IProblemDetailsService problemDetailsService, ILogger<GlobalExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        if (context.Response.HasStarted) return false;

        var orderError = exception as OrderException;
        if (orderError is null) logger.LogError(exception, "An unhandled exception occurred.");

        var problem = new ProblemDetails
        {
            Status = orderError?.StatusCode ?? StatusCodes.Status500InternalServerError,
            Title = orderError?.Title ?? "An unexpected error occurred",
            Detail = orderError?.Message ?? "An unexpected error occurred while processing the request.",
            Instance = context.Request.Path
        };
        problem.Extensions["traceId"] = context.TraceIdentifier;
        context.Response.StatusCode = problem.Status.Value;

        if (!await problemDetailsService.TryWriteAsync(new ProblemDetailsContext { HttpContext = context, ProblemDetails = problem }))
        {
            await context.Response.WriteAsJsonAsync(problem, options: null, contentType: "application/problem+json", cancellationToken);
        }
        return true;
    }
}
