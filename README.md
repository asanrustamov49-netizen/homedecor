<div align="center">

<img src="public/icons/logo.svg" alt="HomeDecor logo" width="320">

# HomeDecor

### Thoughtful spaces. Better living.

A modern furniture and interior e-commerce experience built around considered design, intuitive product discovery, and reliable full-stack engineering.

**Next.js · TypeScript · PostgreSQL · Neon**

<br />

[Overview](#overview) · [Product](#product-experience) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Roadmap](#roadmap)

</div>

---

> **Project status:** In development  
> HomeDecor is a portfolio project. The product and technical direction are documented here, while individual features are marked according to their actual implementation status. Planned functionality should not be interpreted as shipped functionality.

## Overview

HomeDecor is envisioned as a curated online store for furniture and interior objects. The experience combines the visual language of an interior-design publication with the practical workflows expected from a modern e-commerce product.

The project is being developed with two goals in mind:

- **Product quality:** create a calm, distinctive shopping experience that makes it easy to discover, evaluate, and purchase furniture.
- **Engineering quality:** build a maintainable full-stack application with clear domain boundaries, secure server-side business logic, and a relational data model.

This is intentionally designed as a **modular monolith**. The goal is to keep the application straightforward to develop and deploy while preserving clear separation between product domains.

## Product experience

The planned customer journey covers product discovery through order management.

| Area             | Planned experience                                         | Status  |
| ---------------- | ---------------------------------------------------------- | ------- |
| Storefront       | Editorial homepage, collections, category navigation       | Planned |
| Catalog          | Search, filters, sorting, pagination                       | Planned |
| Product details  | Image gallery, specifications, availability, related items | Planned |
| Favorites        | Save products for later                                    | Planned |
| Cart             | Manage items and quantities                                | Planned |
| Checkout         | Customer details, delivery and order confirmation          | Planned |
| Customer account | Profile and order history                                  | Planned |
| Administration   | Manage products, categories and orders                     | Planned |

### Design direction

The visual direction is bright and modern: white pages, a saturated green for actions, and photos in the arch of the logo on large flat colours.

The interface should feel like a considered interior brand rather than a generic marketplace template:

- warm, restrained neutral surfaces;
- strong typographic hierarchy;
- large, carefully selected interior photography;
- generous spacing and clear page composition;
- subtle interaction feedback instead of decorative motion;
- consistent behavior across desktop, tablet, and mobile.

The initial visual tokens are documented in [`ТЗ_HomeDecor.md`](./ТЗ_HomeDecor.md). They are a starting point and may evolve after visual exploration and usability checks.

## Technology

| Layer           | Choice                       | Responsibility                                 |
| --------------- | ---------------------------- | ---------------------------------------------- |
| Application     | Next.js App Router           | Routing, rendering and server endpoints        |
| UI              | React + TypeScript           | Components and application interfaces          |
| Styling         | SCSS Modules + Tailwind CSS  | Local styling and utility composition          |
| UI primitives   | shadcn/ui                    | Accessible, composable interface primitives    |
| Server state    | TanStack Query               | Client-side server-state synchronization       |
| HTTP            | Axios                        | Client requests where an HTTP client is needed |
| Database        | Neon PostgreSQL              | Relational application data                    |
| Database access | `pg` with a connection pool  | Server-side SQL access                         |
| Tests           | Vitest, Playwright (planned) | Business rules, API and user flows             |
| Deployment      | Vercel                       | Application hosting                            |
| Version control | Git + GitHub                 | Source control and collaboration               |

**Database approach:** the first version uses SQL directly rather than Prisma. Queries are kept in a server-only data-access layer and use parameters rather than string interpolation.

## Architecture

HomeDecor follows a modular-monolith approach. The application is deployed as one Next.js project, while business domains remain separated in the codebase.

```mermaid
flowchart TD
    U[Browser] --> N[Next.js App Router]

    N --> SC[Server Components]
    N --> CC[Client Components]
    N --> RH[Route Handlers]

    RH --> M[Domain Modules / Services]
    SC --> M
    CC -->|HTTP requests when needed| RH

    M --> DAL[Data Access Layer]
    DAL --> DB[(Neon PostgreSQL)]
```

### Architectural principles

- Prefer Server Components for server-rendered and data-driven pages.
- Use Client Components only where browser interaction or client state is required.
- Keep database access on the server.
- Separate presentation, business rules, and data access.
- Validate untrusted input on the server.
- Recalculate prices, stock availability, and order totals using trusted server-side data.
- Use database transactions for operations that must succeed or fail together.
- Keep schema changes in versioned SQL migrations.
- Avoid introducing infrastructure or abstractions before the product needs them.

### Project structure

The single source for the target structure, module ownership, data flow and caching rules is section 7 of [`ТЗ_HomeDecor.md`](./ТЗ_HomeDecor.md). SQL migrations live in `db/migrations/`. The actual repository structure takes precedence.

## Getting started

### Prerequisites

- Node.js 22.18 or newer, preferably an active LTS release (the migration script runs TypeScript directly).
- npm.
- Git.
- A PostgreSQL database: Neon, or a local one for development and tests.

### 1. Clone the repository

```bash
git clone <repository-url>
cd HomeDecor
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

Fill in the values required by the features currently implemented.

| Variable                           | Purpose                                                          | Required                         |
| ---------------------------------- | ---------------------------------------------------------------- | -------------------------------- |
| `DATABASE_URL`                     | Neon PostgreSQL connection string (pooled)                       | For database-backed features     |
| `DATABASE_URL_UNPOOLED`            | Direct connection string of the same database                    | For migrations                   |
| `TEST_DATABASE_URL`                | Separate database whose data tests may delete                    | For integration tests            |
| `RESEND_API_KEY`, `EMAIL_FROM`     | Resend key and verified sender for password reset letters        | Password reset in production     |
| `BLOB_READ_WRITE_TOKEN`            | Vercel Blob token for product photos                             | Photo upload in production       |
| `DEMO_LOGIN`                       | `true` lets anyone sign in as a demo customer or administrator   | Shops with demo data only        |
| `EMAIL_TRANSPORT`, `IMAGE_STORAGE` | `local` keeps letters and photos on disk                         | Local production builds only     |
| `NEXT_PUBLIC_APP_URL`              | Public address of the site: links in letters, canonical, sitemap | Production, set before the build |

Do not commit `.env.local` or real credentials. Keep `.env.example` limited to variable names and safe example values.

### 4. Run the development server

```bash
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

Neon PostgreSQL is the planned primary database.

The project uses SQL migrations rather than relying on schema changes made manually in a production database.

A typical migration workflow:

1. Create a new, sequentially named SQL migration in `db/migrations/`.
2. Review constraints, indexes, defaults, and relationships.
3. Apply the migration to the intended development database with `npm run db:migrate`.
4. Verify the resulting schema and affected application flows.
5. Commit the migration with the related code changes.

`npm run db:seed` adds the demo catalog to the development database. It skips existing products and refuses to run in production.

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

## Engineering standards

### Code quality

- Keep TypeScript types explicit and meaningful.
- Avoid `any` unless there is a documented reason.
- Prefer small, focused components and domain functions.
- Reuse existing patterns before introducing new abstractions.
- Keep business rules out of presentation components.

### Data integrity

- Use parameterized SQL queries.
- Validate all external input on the server.
- Treat client-provided prices and totals as untrusted.
- Store order item price and product-name snapshots.
- Use transactions for multi-step order creation.
- Use exact numeric database types for monetary values rather than floating-point arithmetic.

### Security

- Enforce authorization on the server, not only by hiding UI controls.
- Never store plaintext passwords.
- Keep secrets out of source control and client bundles.
- Do not expose password hashes, internal tokens, or stack traces in API responses.
- Do not run destructive database operations without explicit approval.

### User experience

- Design for mobile and desktop from the beginning.
- Provide loading, empty, error, and disabled states.
- Ensure keyboard accessibility and visible focus states.
- Respect `prefers-reduced-motion`.
- Do not invent product ratings, reviews, discounts, stock, or delivery promises.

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

For UI changes, also verify:

- responsive layout at relevant viewport widths;
- keyboard navigation and focus visibility;
- form validation and error feedback;
- loading and empty states;
- no unintended horizontal overflow.

## Roadmap

- [x] **Foundation** — Next.js configuration, styling setup, shared conventions, database connection and initial migrations.
- [x] **Visual foundation** — design tokens, typography, layout primitives, header and footer.
- [x] **Storefront** — homepage, category navigation and product cards.
- [x] **Catalog** — product data, search, filters, sorting and pagination.
- [x] **Product experience** — product details, gallery and availability.
- [x] **Customer flows** — authentication, favorites, cart and checkout.
- [x] **Order management** — customer order history and status lifecycle.
- [x] **Admin workspace** — product, category and order management.
- [ ] **Production readiness** — tests, accessibility, SEO, monitoring and deployment hardening.

Checklist items should be updated only when the corresponding work is implemented and verified.

## Deployment

The planned deployment target is Vercel, with Neon PostgreSQL hosted separately.

At a high level:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure production environment variables in Vercel.
4. Confirm the production database connection and migration state.
5. Deploy and verify the critical customer flows.

### Rollback

In Vercel, open Deployments, choose the previous working deployment and select Instant Rollback. The database is not rolled back, so each migration must also work with the previous version of the code: add columns first, remove old ones in a later release.

Do not put production secrets in GitHub source files. Preview and production environments should use deliberately configured environment variables and appropriate database environments.

## Project documentation

| File                                   | Purpose                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| [`ТЗ_HomeDecor.md`](./ТЗ_HomeDecor.md) | Product requirements, design direction, domain behavior and acceptance criteria |
| [`plan.md`](./plan.md)                 | Implementation stages and their status                                          |
| `AGENTS.md`                            | Engineering rules for AI agents (local file, not in the repository)             |
| `CLAUDE.md`                            | Claude Code workflow (local file, not in the repository)                        |
| `README.md`                            | Project overview, setup and development conventions                             |

## Scope and decisions

Implemented with preliminary choices that the owner still has to confirm:

- delivery areas and prices (`src/modules/orders/delivery.ts`);
- Resend for letters and Vercel Blob for photos;
- texts of the information pages (`src/modules/info/content.ts`) and the Kyrgyz translation.

Decided: the interface is in Russian and Kyrgyz, prices are in KGS, payment is on delivery, orders require a signed-in customer, product variants (SKU) are part of the first version, and sessions are stored in PostgreSQL.

---

<div align="center">

**HomeDecor**  
Designed with intention. Built with care.

</div>
