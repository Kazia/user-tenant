# Implementation Plan: Remove Payment System

**Branch**: `005-remove-payment-system` | **Date**: 2026-04-07 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-remove-payment-system/spec.md`

## Summary

Rip out all components relating to Stripe to transition the platform to a completely unrestricted access model. This includes dropping Stripe-bound schema columns, deleting the Stripe SDK dependency, removing checkout flows and webhook endpoints, and auditing seed/setup scripts.

## Technical Context

**Language/Version**: TypeScript / Node.js
**Primary Dependencies**: Next.js App Router, TailwindCSS, Drizzle ORM
**Storage**: PostgreSQL (via Drizzle)
**Testing**: N/A
**Target Platform**: Web application
**Project Type**: SaaS Starter / Web application
**Performance Goals**: N/A
**Constraints**: Must ensure no legacy code triggers unexpected 500 errors by attempting to read missing columns
**Scale/Scope**: Removing a 3rd party dependency entirely

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Data Layer (Schema)**: Modifies `lib/db/schema.ts` to remove columns.
- **Data Access Layer (Queries)**: Modifies `lib/db/queries.ts` to remove `getTeamByStripeCustomerId`.
- **Business Logic Layer**: Modifies server actions / API endpoints to delete the Stripe webhook handler.
- **Presentation Layer**: Strips out pricing and checkout links/pages.
ALL GOOD. Layered pattern is respected as we are safely removing code from these layers respectively.

## Project Structure

### Documentation (this feature)

```text
specs/005-remove-payment-system/
├── plan.md              # This file
├── research.md          # Research findings
├── data-model.md        # Data model migrations
├── tasks.md             # Task breakdown
```

**Structure Decision**: Monorepo standard layout inside `app/` and `lib/` as dictated by Next.js configuration.
