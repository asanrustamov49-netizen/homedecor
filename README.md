<div align="center">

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

The visual direction is **Contemporary Editorial / Warm Minimalism**.

The interface should feel like a considered interior brand rather than a generic marketplace template:

- warm, restrained neutral surfaces;
- strong typographic hierarchy;
- large, carefully selected interior photography;
- generous spacing and clear page composition;
- subtle interaction feedback instead of decorative motion;
- consistent behavior across desktop, tablet, and mobile.

The initial visual tokens are documented in [`ТЗ_HomeDecor.md`](./ТЗ_HomeDecor.md). They are a starting point and may evolve after visual exploration and usability checks.

## Technology

| Layer           | Choice                           | Responsibility                                 |
| --------------- | -------------------------------- | ---------------------------------------------- |
| Application     | Next.js App Router               | Routing, rendering and server endpoints        |
| UI              | React + TypeScript               | Components and application interfaces          |
| Styling         | SCSS Modules + Tailwind CSS      | Local styling and utility composition          |
| UI primitives   | shadcn/ui                        | Accessible, composable interface primitives    |
| Server state    | TanStack Query                   | Client-side server-state synchronization       |
| HTTP            | Axios                            | Client requests where an HTTP client is needed |
| Database        | Neon PostgreSQL                  | Relational application data                    |
| Database access | `pg` or a compatible Neon driver | Server-side SQL access                         |
| Deployment      | Vercel                           | Application hosting                            |
| Version control | Git + GitHub                     | Source control and collaboration               |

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

### Planned domain boundaries

```text
src/
├── app/                 # routes, layouts and route handlers
├── components/          # shared UI and layout components
├── modules/
│   ├── products/        # product queries and product-related logic
│   ├── categories/      # category domain
│   ├── cart/            # cart workflows
│   ├── favorites/       # saved products
│   ├── orders/          # checkout and order lifecycle
│   └── auth/            # authentication-related logic
├── lib/
│   ├── db/              # database connection and shared DB utilities
│   ├── auth/            # session and authorization utilities
│   └── validations/     # reusable validation schemas
├── hooks/               # reusable client hooks
├── providers/           # application providers
└── types/               # shared TypeScript types

migrations/              # versioned SQL migrations
public/                  # static assets
```

This is a target structure, not a requirement to create every directory in advance. The actual repository structure takes precedence.

## Getting started

### Prerequisites

- Node.js version compatible with the installed Next.js release (prefer an active LTS release).
- npm.
- Git.
- A Neon PostgreSQL database for database-backed functionality.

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

| Variable              | Purpose                                                           | Required                     |
| --------------------- | ----------------------------------------------------------------- | ---------------------------- |
| `DATABASE_URL`        | Neon PostgreSQL connection string                                 | For database-backed features |
| `AUTH_SECRET`         | Secret used by the selected authentication/session implementation | Once auth is configured      |
| `NEXT_PUBLIC_APP_URL` | Public application origin used by the application                 | Recommended                  |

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

The exact scripts available in the repository are defined in `package.json`. The commands below should only be used once their scripts exist.

## Database workflow

Neon PostgreSQL is the planned primary database.

The project uses SQL migrations rather than relying on schema changes made manually in a production database.

A typical migration workflow:

1. Create a new, sequentially named SQL migration in `migrations/`.
2. Review constraints, indexes, defaults, and relationships.
3. Apply the migration to the intended development database.
4. Verify the resulting schema and affected application flows.
5. Commit the migration with the related code changes.

Example naming convention:

```text
migrations/
├── 001_create_users.sql
├── 002_create_categories.sql
├── 003_create_products.sql
└── 004_create_orders.sql
```

The names above are illustrative; actual migration files should reflect the schema that is implemented.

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

Before considering a change complete, run the checks that are actually configured in `package.json`.

Common checks may include:

```bash
npm run lint
npm run typecheck
npm run build
```

If a script is not configured, do not assume it exists. Add or document it as a separate project decision.

For UI changes, also verify:

- responsive layout at relevant viewport widths;
- keyboard navigation and focus visibility;
- form validation and error feedback;
- loading and empty states;
- no unintended horizontal overflow.

## Roadmap

The implementation is expected to progress in the following order:

- [ ] **Foundation** — Next.js configuration, styling setup, shared conventions, database connection and initial migrations.
- [ ] **Visual foundation** — design tokens, typography, layout primitives, header and footer.
- [ ] **Storefront** — homepage, category navigation and product cards.
- [ ] **Catalog** — product data, search, filters, sorting and pagination.
- [ ] **Product experience** — product details, gallery and availability.
- [ ] **Customer flows** — authentication, favorites, cart and checkout.
- [ ] **Order management** — customer order history and status lifecycle.
- [ ] **Admin workspace** — product, category and order management.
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

Do not put production secrets in GitHub source files. Preview and production environments should use deliberately configured environment variables and appropriate database environments.

## Project documentation

| File                                   | Purpose                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| [`ТЗ_HomeDecor.md`](./ТЗ_HomeDecor.md) | Product requirements, design direction, domain behavior and acceptance criteria |
| [`AGENTS.md`](./AGENTS.md)             | Shared engineering rules for AI agents and contributors                         |
| [`CLAUDE.md`](./CLAUDE.md)             | Claude Code workflow and project-specific guidance                              |
| `README.md`                            | Project overview, setup and development conventions                             |

## Scope and decisions

Some product and infrastructure choices remain intentionally open until the relevant implementation stage:

- currency and delivery geography;
- delivery pricing and available payment methods;
- guest checkout policy;
- product variants and SKU strategy;
- image storage provider;
- final authentication implementation;
- final database driver configuration for the deployment runtime.

These decisions should be made before implementing the features that depend on them, rather than guessed early.

---

<div align="center">

**HomeDecor**  
Designed with intention. Built with care.

</div>
