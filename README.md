# Mini-Ecomerce

## Run the API locally

From the repository root, run `dotnet run --project backend/MiniEcomerce/MiniEcommerce.Api`.
The API applies pending migrations on startup and seeds four products when the table is empty. The SQLite database is stored as `products.db` in the API project directory by default.

The HTTP launch profile listens on `http://localhost:5132`.

- `GET /api/products` returns all products.
- `GET /api/products?search=keyboard` filters by name.
- `GET /api/products/1` returns one product or HTTP 404.

## Run the application with Docker

From the repository root, run `docker compose -f backend/MiniEcomerce/compose.yaml up --build`.
The Angular frontend is available at `http://localhost:4200` and the API at `http://localhost:8081`.
A named volume persists the SQLite database across container restarts.

To run Angular locally, use `npm ci` and `npm start` from the `frontend` directory. The development API URL is configured in `frontend/src/environments/environment.development.ts`.

## Migrations

Migration files live in `backend/MiniEcomerce/MiniEcommerce.Api/Data/Migrations`.
With the EF Core CLI installed, create a migration using `dotnet ef migrations add MigrationName --project backend/MiniEcomerce/MiniEcommerce.Api --output-dir Data/Migrations`.

Prices use the .NET `decimal` type. The SQLite provider stores decimals as text to preserve precision. A database check constraint rejects negative stock quantities.
