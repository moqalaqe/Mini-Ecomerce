# Mini-Ecomerce

Full-stack mini e-commerce storefront built with: Angular 21, ASP.NET Core (.NET 10), EF Core and SQLite.

Browse and search products, manage a local shopping cart, place orders with transactional stock validation, and view persisted order history.

Implemented:

1. Product catalog and search;
2. Cart add/update/remove;
3. Subtotal/total calculation;
4. Order creation and history;
5. Server-side pricing;
6. Database migrations and seeding;
7. Atomic stock updates with conflict recovery;
8. Automated backend/frontend tests;
9. Docker Compose.

Out of scope: authentication, payment processing, and order-status workflows.

## Prerequisites

- **Docker (recommended):** Docker Desktop or Engine with Compose v2.
- **Local development & tests:** .NET 10 SDK, Node.js 24, and npm 11. (`dotnet-ef` is optional and only needed for manual migration commands.)

> Container images track floating tags (`10.0`, `node:24-alpine`, `nginx:alpine`). For exact resolved package versions (EF Core `10.0.12`, Angular `21.2.x`, TypeScript `5.9.x`, Vitest `4.1.x`), see the project files and lockfile.

## Quick Start (Docker)

Clone the repository and start both containers from the repository root:

```bash
git clone https://github.com/moqalaqe/Mini-Ecomerce.git mini-ecomerce
cd mini-ecomerce
docker compose up -d --build
```

| Service    | URL                                |
| ---------- | ---------------------------------- |
| Storefront | http://localhost:4200              |
| API        | http://localhost:8081/api/products |

Database migrations and product seeding run automatically on startup. SQLite data persists in the `product-data` volume at `/data/products.db`.

To wipe stored orders and inventory changes and re-seed from scratch:

```bash
docker compose down -v
docker compose up -d --build
```

## Run Locally (Without Docker)

**1. Start the API** from the repository root:

```bash
dotnet run --project backend/MiniEcomerce/MiniEcommerce.Api --launch-profile http
```

- HTTP: `http://localhost:5132` (OpenAPI JSON: `http://localhost:5132/openapi/v1.json`)
- HTTPS profile (optional): `https://localhost:7217` (also binds the HTTP port)
- Note: the OpenAPI document is mapped only in `Development` (not in the Compose `Production` container), and no Swagger UI is included.

**2. Start Angular** in a second terminal from the repository root:

```bash
cd frontend
npm ci
npm start
```

Open `http://localhost:4200`.

- Local dev reads `apiBaseUrl` from `frontend/src/environments/environment.development.ts` (`http://localhost:5132/api`).
- Docker/production builds use `http://localhost:8081/api`.
- Browser requests rely on the API's configured CORS policy.

## Database Migrations & Seed Data

`Data/Migrations` contains `InitialCreate` (products) and `AddOrders` (orders and order items). On startup, the app runs `MigrateAsync` and seeds products through EF Core's sync/async seeding hooks. Locally, the default connection string points to `Data Source=products.db` in the API project directory.

Optional manual migration commands (from the repository root):

```bash
dotnet tool install --global dotnet-ef --version 10.0.12
dotnet ef migrations list --project backend/MiniEcomerce/MiniEcommerce.Api
dotnet ef database update --project backend/MiniEcomerce/MiniEcommerce.Api
```

The seeder inserts missing product names without overwriting existing rows. Database-generated IDs may differ on an existing database—query `GET /api/products` for live IDs and stock.

| Product             | Initial Stock | Active |
| ------------------- | ------------: | ------ |
| Wireless Headphones |            24 | Yes    |
| Mechanical Keyboard |            18 | Yes    |
| Desk Lamp           |            32 | Yes    |
| Travel Mug          |            45 | Yes    |
| Wireless Mouse      |            35 | Yes    |
| USB Hub             |            27 | Yes    |
| Portable Speaker    |            21 | Yes    |
| Notebook            |            60 | Yes    |
| Monitor Stand       |            16 | Yes    |
| Water Bottle        |            38 | Yes    |

All seeded products are active and in stock; **Monitor Stand** has the lowest initial quantity (`16`).

## Tests

**Backend (xUnit + SQLite):**

```bash
dotnet test backend/MiniEcomerce/MiniEcommerce.slnx
```

Tests Cover:

1. Concurrent purchases (`TwoClientsBuyingTheLastItem_OnlyOneOrderCommits`);
2. Transaction rollback on insufficient stock;
3. Server-side pricing;
4. Input validation;
5. Idempotent seeding using isolated SQLite databases.

**Frontend (Angular + Vitest):**

```bash
cd frontend
npm test -- --watch=false
```

Tests Cover:

1. Cart state and localStorage persistence;
2. Checkout success and 409 conflict recovery;
3. Subtotal/total display;
4. Product-card availability and events;
5. Navigation.

## API Overview

- `GET /api/products` — List products (optional `?search=` filter)
- `GET /api/products/{id}` — Get a product
- `POST /api/orders` — Create an order (`409` on insufficient stock)
- `GET /api/orders` — List orders (newest first)
- `GET /api/orders/{id}` — Get an order

Example `POST /api/orders` body (prices are calculated on the server):

```json
{
  "items": [{ "productId": 1, "quantity": 2 }]
}
```

## Project Structure

```text
compose.yaml                         # Both services + SQLite volume
backend/MiniEcomerce/
  MiniEcommerce.Api/
    Controllers/                     # Product and order endpoints
    Data/                            # DbContext, entity config, seeder, migrations
    Domain/                          # Product, Order, OrderItem
    Dtos/Orders/                     # Order request/response contracts
    Exceptions/                      # Global ProblemDetails handler
    Services/OrderService.cs         # Checkout transaction and pricing logic
    wwwroot/images/                  # Seeded product illustrations
  MiniEcommerce.Tests/               # xUnit + SQLite integration tests
frontend/
  src/app/core/                      # Models, API services, CartService
  src/app/features/products/         # Catalog list and search
  src/app/shared/components/         # Header and product card
  src/app/pages/                     # Products, cart, orders, order detail
  src/environments/                  # API base URL configs
  Dockerfile                         # Multi-stage Angular build + nginx runtime
```

## Design Decisions & Trade-offs

- **Client-side cart:** Stored in browser `localStorage` with Angular signals for reactive updates and the header badge count. Avoids session complexity without user accounts; carts are browser-local.
- **Server-side pricing:** `POST /api/orders` ignores client prices/totals, reads current DB prices, and stores each item's `UnitPrice`. Order responses currently resolve product names from the live `Product` record.
- **Input normalization:** Duplicate `productId` entries in an order request are merged before stock validation, so callers cannot bypass stock limits by splitting quantities across multiple lines.
- **Atomic checkout & constraints:** Conditional stock decrements and order writes run inside an explicit transaction; insufficient stock rolls back the entire order. DB check constraints enforce nonnegative stock and order-item quantities `>= 1`.
- **Conflict handling:** A global exception handler returns `ProblemDetails`. On `409 Conflict`, the UI keeps the cart intact and refreshes catalog stock so the user can adjust quantities.
- **Component-scoped checkout state:** Transient UI flags (`isSubmitting`, checkout errors, stock refresh state) stay inside `CartPage` rather than a root service, so stale messages clear automatically when leaving `/cart`.
- **Pragmatic backend structure:** One API project (`Controllers`, `Services`, `Data`, `Domain`, `Dtos`, `Exceptions`) and one test project instead of extra repository layers or separate class libraries, keeping the codebase easy to navigate.
- **Real SQLite test databases:** Backend xUnit tests run against isolated SQLite databases rather than EF Core's InMemory provider, so transactions, constraints, and competing purchases are exercised accurately.
- **Subtotal vs. total:** Currently equal because there are no taxes, shipping fees, or discounts.
- **SQLite & startup migrations:** Migrations and idempotent seeding run automatically on startup for simpler local setup;

## Verifying Concurrent Purchases

The automated `TwoClientsBuyingTheLastItem_OnlyOneOrderCommits` test reliably verifies race handling across two database contexts.
