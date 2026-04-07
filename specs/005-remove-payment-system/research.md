# Research & Technical Details: Remove Payment System

### Technical Context

- **Language/Version**: TypeScript / Node.js
- **Primary Dependencies**: Next.js App Router, Drizzle ORM, Stripe SDK
- **Storage**: PostgreSQL (via Drizzle)
- **Target Platform**: Web application

### Findings

#### 1. Schema & Data Model Impacts
- Existing schema defining `stripeCustomerId`, `stripeSubscriptionId`, and `stripeProductId` within `teams` (or `users`) table needs to be modified.
- A new database migration must be generated to drop these columns from the PostgreSQL database.

#### 2. Codebase Impacts
- **Dependencies**: The `stripe` package must be removed from `package.json`.
- **API Webhooks**: The Stripe webhook endpoint (`/api/stripe/webhook`) must be entirely deleted so incoming webhooks naturally return a 404 Not Found.
- **Queries**: Functions like `getTeamByStripeCustomerId` in `lib/db/queries.ts` must be deleted.
- **Bootstrapping**: Setup and seed scripts (`lib/db/setup.ts` and `lib/db/seed.ts`) contain Stripe CLI integration and seeding logic. This must be ripped out.
- **Presentation Layer**: Any UI elements pointing to stripe checkouts or billing portals (e.g., pricing page, dashboard subscription settings, upgrade buttons) must be removed.

### Architectural Decisions

- **Decision**: Perform a complete rip-out of all Stripe SDK calls and endpoints.
- **Rationale**: User clarified they want Stripe entirely removed. Leaving unused columns or webhook stubs introduces technical debt.
- **Alternatives considered**: Soft-deprecating the columns and keeping the webhooks to handle legacy events. Rejected because the user explicitly wants to purge the system to clear out technical weight.
