<div align="center">

<img src="public/icons/logo.svg" alt="HomeDecor" width="280">

A furniture shop in Russian and Kyrgyz: catalog, cart, orders, customer account and an admin area.

Next.js 16 · React 19 · TypeScript · PostgreSQL

[![CI](https://github.com/asanrustamov49-netizen/homedecor/actions/workflows/ci.yml/badge.svg)](https://github.com/asanrustamov49-netizen/homedecor/actions/workflows/ci.yml)

</div>

![Home page](docs/screenshots/home.webp)

|                                            |                                           |
| ------------------------------------------ | ----------------------------------------- |
| ![Product](docs/screenshots/product.webp)  | ![Search](docs/screenshots/search.webp)   |
| ![Admin area](docs/screenshots/admin.webp) | ![Account](docs/screenshots/account.webp) |

This is a portfolio project: the goods are invented, everything else works.

## Try it in two minutes

Open the sign-in page. With `DEMO_LOGIN=true` it has two buttons that need no password:

- **Customer:** find a product, add it to the cart, place an order and follow its status.
- **Administrator:** confirm that order, change a price or stock, add a product with photos.

## What it does

- **Catalog:** filters by price, colour, material and stock, sorting, pages, search with suggestions.
- **Product:** colours with their own price, stock and photos.
- **Cart and favorites:** work without an account and move into it after signing in.
- **Checkout and orders:** delivery cost, status history, cancellation that returns the stock.
- **Account:** own sessions, password reset by email, saved phone and address.
- **Admin area:** products, photos, categories, orders and a summary of sales.
- **Two languages:** pages, addresses, errors, letters and old orders.

## Decisions worth a look

- **An order is one transaction.** The server reads prices and stock again, locks the rows and saves copies of names and prices. Two buyers cannot take the last item, and a repeated request does not create a second order. See [`create-order.ts`](src/modules/orders/create-order.ts).
- **SQL without an ORM.** Versioned migrations, parameterized queries, constraints in the database. See [`db/migrations`](db/migrations).
- **Own sessions.** Random tokens stored as hashes, scrypt passwords, limited sign-in attempts, a check of the request origin. See [`src/lib/auth`](src/lib/auth).
- **Static first.** The frame of a page is ready in advance and texts are cached, while prices, stock and the account come from the server on every request.
- **Tested the way it is used.** Unit tests for rules, integration tests on a real PostgreSQL with parallel orders, and Playwright for purchases, the admin area and accessibility.

## Structure

A modular monolith. Pages and route handlers call modules, modules own their SQL.

```text
src/app         routes, layouts, HTTP endpoints
src/modules     catalog, product, cart, favorites, orders, auth, admin
src/components  shared interface parts
src/lib         database, sessions, HTTP, email, storage, languages
db              migrations and demo data
tests           integration and browser tests
```

## Getting started

### Prerequisites

- Node.js 22.18 or newer, preferably an active LTS release (the migration script runs TypeScript directly).
- npm.
- Git.
- A PostgreSQL database: Neon, or a local one for development and tests.

### 1. Clone the repository

```bash
git clone https://github.com/asanrustamov49-netizen/homedecor.git
cd homedecor
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env.local
```

`DATABASE_URL` and `DATABASE_URL_UNPOOLED` are enough to start.

| Variable                           | Purpose                                                          | Required                                                         |
| ---------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL`                     | Neon PostgreSQL connection string (pooled)                       | For database-backed features                                     |
| `DATABASE_URL_UNPOOLED`            | Direct connection string of the same database                    | For migrations                                                   |
| `TEST_DATABASE_URL`                | Separate database whose data tests may delete                    | For integration tests                                            |
| `RESEND_API_KEY`, `EMAIL_FROM`     | Resend key and verified sender for password reset letters        | Password reset in production                                     |
| `BLOB_READ_WRITE_TOKEN`            | Vercel Blob token for product photos                             | Photo upload in production                                       |
| `DEMO_LOGIN`                       | `true` lets anyone sign in as a demo customer or administrator   | Shops with demo data only                                        |
| `EMAIL_TRANSPORT`, `IMAGE_STORAGE` | `local` keeps letters and photos on disk                         | Local production builds only                                     |
| `NEXT_PUBLIC_APP_URL`              | Public address of the site: links in letters, canonical, sitemap | With an own domain. On Vercel the project address is the default |

Do not commit `.env.local` or real credentials. Keep `.env.example` limited to variable names and safe example values.

### 4. Prepare the database and run the server

```bash
npm run db:migrate
npm run db:seed
npm run db:seed:orders # optional: orders of the demo customer
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
npm run start
```

All scripts are defined in `package.json`.

### 6. Open the admin area

Register on the site, then give the account the administrator role:

```bash
npm run admin:grant -- you@example.com
```

The admin area is at `/ru/admin`. The command changes the database from `.env.local`.

## Database workflow

The project uses SQL migrations rather than relying on schema changes made manually in a production database.

A typical migration workflow:

1. Create a new, sequentially named SQL migration in `db/migrations/`.
2. Review constraints, indexes, defaults, and relationships.
3. Apply the migration to the intended development database with `npm run db:migrate`.
4. Verify the resulting schema and affected application flows.
5. Commit the migration with the related code changes.

`npm run db:seed` adds the demo catalog and skips existing products. `npm run db:seed:orders` adds six orders of the demo customer once. Both refuse to run inside a production build environment.

Example naming convention:

```text
db/migrations/
├── 001_catalog.sql
├── 002_users.sql
├── 003_cart_favorites.sql
└── 004_orders.sql
```

Each file runs once, in its own transaction, and is recorded in `schema_migrations`. Do not edit a migration after it has been applied: add a new one.

For deployment, use a Neon connection configuration suitable for the target runtime. Serverless connection limits and pooling behavior must be considered. Never expose the database connection string to browser code.

## Quality checks

Before considering a change complete, run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

`typecheck` generates the Next.js route types first. `npm test` needs `TEST_DATABASE_URL`; `npm run test:unit` runs without a database. The same checks run in GitHub Actions.

`test:e2e` drives a browser against the production build. It needs a migrated and seeded database and creates users, products and orders there, so never point it at production. Set `DEMO_LOGIN=true`, `EMAIL_TRANSPORT=local` and `IMAGE_STORAGE=local` for it.

A local database for tests can be started with Docker:

```bash
docker run -d --name homedecor-test-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=homedecor_test -p 5433:5432 postgres:17
```

Its address is `postgresql://postgres:postgres@localhost:5433/homedecor_test`.

## Deployment

The target is Vercel with PostgreSQL on Neon. `vercel.json` keeps the functions in Frankfurt, next to the database.

1. Migrate and seed the production database from a local machine: `npm run db:migrate`, `npm run db:seed`. The build reads categories and products from it.
2. Import the repository into Vercel and set the variables: `DATABASE_URL` (pooled) and `DEMO_LOGIN=true` for the demo. Add `BLOB_READ_WRITE_TOKEN` for photo upload, `RESEND_API_KEY` and `EMAIL_FROM` for letters. Without them the shop works, but photo upload and password recovery answer that they are not set up.
3. Give preview deployments another Neon branch, never the production database.
4. Deploy, then set `NEXT_PUBLIC_APP_URL` and deploy again if the site has its own domain.
5. Check `/robots.txt`, `/sitemap.xml` and the canonical link of a product: they must show the public address.
6. Buy something as the demo customer and confirm the order as the demo administrator.

### Rollback

In Vercel, open Deployments, choose the previous working deployment and select Instant Rollback. The database is not rolled back, so each migration must also work with the previous version of the code: add columns first, remove old ones in a later release.

Do not put production secrets in GitHub source files. Preview and production environments should use deliberately configured environment variables and appropriate database environments.

## Known limits

- Products, prices, stock and orders are invented. Photos come from Unsplash and show similar things.
- With `DEMO_LOGIN=true` every visitor can change the shop as an administrator.
- A missing product or section answers with status 200 and `noindex`, not 404: the frame of the page is sent before the product is looked up.
- There is no online payment: an order is paid on delivery.
- Structured data covers breadcrumbs only. Prices are not offered to Google, because nothing is really sold.
- The site was not checked with a screen reader yet. Automatic checks (axe, WCAG 2.2 AA) pass.

## More documents

- [`ТЗ_HomeDecor.md`](./ТЗ_HomeDecor.md): requirements, architecture, data model and API (in Russian).
- [`plan.md`](./plan.md): stages of the work and decisions (in Russian).
