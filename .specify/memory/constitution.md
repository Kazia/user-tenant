<!--
=== SYNC IMPACT REPORT ===
Version change: 0.0.0 → 2.0.0
Bump rationale: MAJOR — First formal constitution with comprehensive principles
  derived from governing_principles.md. Complete replacement of placeholder draft.

Modified principles:
  - "Project Identity & Tenancy" → "I. Team-as-Tenant Model" (refined)
  - "Technology Stack Constraints" → "II. Technology Stack Lock" (expanded)
  - "The Four-Layer Architecture" → "III. Layered Separation of Concerns" (expanded, canonical)
  - "Authentication & State" → "IV. Session-Based Authentication" (expanded)
  - "Routing & API Conventions" → "V. Server Actions First" (refined scope)
  - "Styling & UI Components" → "VI. Design System Conformance" (expanded)
  - "Absolute Anti-Patterns" → "VII. Explicit Anti-Patterns" (expanded)

Added sections:
  + "VIII. Security by Default" (new principle)
  + "IX. Error Handling Discipline" (new principle)
  + "X. Database Schema Standards" (new principle)
  + "XI. Activity Logging Mandate" (new principle)
  + "Additional Constraints" (naming conventions, env config, migrations)
  + "Development Workflow" (feature checklist, contribution rules)
  + "Governance" (amendment procedure, versioning policy, compliance)

Removed sections: None

Templates requiring updates:
  - .specify/templates/plan-template.md ✅ aligned (Constitution Check section
    references constitution file generically)
  - .specify/templates/spec-template.md ✅ aligned (no constitution-specific refs)
  - .specify/templates/tasks-template.md ✅ aligned (no constitution-specific refs)

Follow-up TODOs: None
-->

# Ligue Connect Constitution

> **AGENT DIRECTIVE:** You are an expert Next.js and TypeScript developer.
> This document contains the absolute, non-negotiable rules for the
> Ligue Connect codebase. You MUST adhere strictly to these constraints
> in every file you generate or modify. Violations are blocking defects.

## Core Principles

### I. Team-as-Tenant Model

Every feature MUST be designed around the **team-as-tenant** model.
Users belong to teams. Teams own subscriptions, billing data, and
activity logs. This is the foundational data-ownership rule.

- All billing columns (`stripeCustomerId`, `stripeSubscriptionId`,
  `stripeProductId`, `planName`, `subscriptionStatus`) MUST reside
  on the `teams` table, NEVER on `users`.
- Activity logs MUST be scoped to a `teamId`.
- User-scoped billing is a blocking defect.

### II. Technology Stack Lock

The runtime dependency set is intentionally minimal. Adding new
dependencies requires explicit justification and team approval.

- **Framework:** Next.js (App Router) with `ppr: true` and
  `clientSegmentCache: true`.
- **Language:** TypeScript in strict mode (`"strict": true`).
- **Database:** PostgreSQL via `postgres` driver + Drizzle ORM.
- **Styling:** Tailwind CSS v4 + shadcn/ui (New York style, Zinc base).
- **Validation:** Zod for all user input boundaries.
- **Auth:** Custom JWT via `jose` + `bcryptjs`. No third-party auth.
- **Client state:** SWR with server-seeded fallback.
- **Email:** Resend SDK for transactional email delivery.
- **Icons:** Lucide React exclusively.
- **Font:** Manrope via `next/font/google`.

**BANNED:** NextAuth, Clerk, Passport, additional ORMs, CSS-in-JS
libraries, alternative icon sets. Any unlisted runtime dependency
MUST be approved before merge.

### III. Layered Separation of Concerns

All code MUST conform to the four-layer architecture. Crossing layer
boundaries is a blocking defect.

| # | Layer | Location | Allowed Operations |
|---|-------|----------|--------------------|
| 1 | **Data** | `lib/db/schema.ts` | Table defs, relations, enums, type exports. Zero logic. |
| 2 | **Data Access** | `lib/db/queries.ts` | Read-only queries. No writes. Session-gated when user-specific. |
| 3 | **Business Logic** | `**/actions.ts` | All writes + side effects. `'use server'` directive. Zod-validated. Middleware-wrapped. |
| 4 | **Presentation** | `app/` pages + `components/` | Rendering, forms, layout. Props-driven. No direct DB imports. |

**Non-negotiable rules:**
- A React component MUST NEVER import `db` or `drizzle` directly.
- `queries.ts` MUST NEVER perform `INSERT`, `UPDATE`, or `DELETE`.
- Every `actions.ts` file MUST start with `'use server'`.
- Every action MUST use `validatedAction`, `validatedActionWithUser`,
  or `withTeam` middleware from `lib/auth/middleware.ts`.

### IV. Session-Based Authentication

Authentication uses a custom JWT implementation. The session lifecycle
MUST follow these constraints:

- Passwords: bcryptjs, 10 salt rounds, min 8 / max 100 chars.
- Tokens: HS256 JWT via `jose`, 24-hour expiry.
- Cookies: `httpOnly: true`, `secure: true`, `sameSite: 'lax'`.
- Route protection: `proxy.ts` middleware blocks `/dashboard*` without
  a valid session cookie.
- Action-level auth: `validatedActionWithUser` / `withTeam` wrappers.
- Session refresh: auto-extend on every GET request in middleware.
- `AUTH_SECRET` MUST be cryptographically random (≥32 bytes).

**RBAC:** Two roles at the team level — `owner` (full control) and
`member` (self-service only). Role checks MUST be enforced
**server-side** in actions, not only client-side.

### V. Server Actions First

Mutations MUST use Server Actions. API routes (`app/api/`) are
reserved for two purposes only:

1. **SWR data endpoints** — thin GET handlers that delegate to
   `queries.ts` (e.g., `/api/user`, `/api/team`).
2. **External webhook receivers** — e.g., `/api/stripe/webhook`.

**BANNED:** REST CRUD APIs for application mutations. All writes flow
through Server Actions imported directly by client components.

Route groups use parentheses for logical separation:
`(dashboard)`, `(login)`.

### VI. Design System Conformance

All UI MUST use the project's design token system.

- Use semantic Tailwind tokens: `bg-primary`, `text-muted-foreground`,
  `border-border`. NEVER hardcode hex/RGB/HSL values.
- Brand accent: Orange (`bg-orange-500` / `hover:bg-orange-600`).
- Dark mode: all components MUST use CSS variable system (auto `.dark`).
- shadcn/ui components live in `components/ui/`. NEVER modify them
  directly — override via `className` using `cn()` from `lib/utils.ts`.
- Icons: Lucide React only. Mixing icon libraries is a defect.
- Font: Manrope via `next/font/google`. No manual font imports.

### VII. Explicit Anti-Patterns

These patterns are **blocking defects** and MUST NEVER appear:

1. Importing `db` or `drizzle` in a React component.
2. Performing database writes inside `queries.ts`.
3. Throwing exceptions for validation/business errors in Server Actions
   (MUST return `{ error: string }` instead).
4. Trusting Stripe webhook payloads without signature verification.
5. Modifying generated Drizzle migration files (create a new migration).
6. Using `router.push()` for auth flows (use `redirect()` in actions).
7. Hardcoding colors in JSX/CSS (use Tailwind tokens).
8. Mixing icon libraries (Lucide only).
9. Storing billing data on the `users` table (belongs on `teams`).
10. Enforcing auth only on the client side (always server-side too).
11. Importing from `next/*` or React in `lib/` modules (keep
    framework-agnostic; documented exception: `queries.ts` uses
    `cookies()` for session verification).

### VIII. Security by Default

Security constraints apply to every feature without exception.

- Secrets MUST live in `.env` (never committed; `.gitignore` enforced).
- Soft deletes append `-{id}-deleted` to email to prevent
  re-registration collisions. Hard deletion of user records is banned.
- Auth error messages MUST be generic: `"Invalid email or password."`
  — NEVER reveal whether an email exists in the system.
- Stripe webhooks MUST verify `stripe-signature` against
  `STRIPE_WEBHOOK_SECRET`.
- Server Actions have built-in CSRF protection via Next.js.

### IX. Error Handling Discipline

Error handling follows a strict per-layer strategy:

| Layer | Strategy |
|-------|----------|
| Schema validation | Zod errors → `{ error: firstError.message }` |
| Business logic | Return `{ error: '...' }`. NEVER throw. |
| Database errors | Let propagate as exceptions (framework catches). |
| External API errors | Catch, `console.error`, return user-friendly message. |
| Auth failures | Generic error. NEVER reveal which field was wrong. |

### X. Database Schema Standards

Every table in `lib/db/schema.ts` MUST follow these rules:

- Primary key: `id: serial('id').primaryKey()`.
- String columns: `varchar` with explicit `length`.
- Audit columns: `createdAt` and `updatedAt` (both
  `timestamp().notNull().defaultNow()`).
- Foreign keys: `.references(() => parentTable.id)`.
- Soft delete: `deletedAt: timestamp('deleted_at')` where applicable.
- Column naming: `snake_case` in SQL, `camelCase` in TypeScript.
- Relations: defined separately using `relations()`.
- Type exports: every table exports both `$inferSelect` and
  `$inferInsert` types.
- Enums: TypeScript `enum` in `schema.ts`, `SCREAMING_SNAKE_CASE` values.

### XI. Activity Logging Mandate

All state-changing user operations MUST call `logActivity()` to
maintain the audit trail. Activity types are defined in the
`ActivityType` enum in `schema.ts`. Adding a new mutation without
a corresponding activity log entry is a defect.

Side effects (logging, email) SHOULD run in parallel with the main
operation via `Promise.all` to avoid blocking the user.

## Additional Constraints

### Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| DB tables | `snake_case` (plural) | `team_members` |
| DB columns | `snake_case` | `created_at` |
| Types | `PascalCase` | `TeamDataWithMembers` |
| Enum values | `SCREAMING_SNAKE_CASE` | `ActivityType.SIGN_UP` |
| Functions | `camelCase` | `getUser()` |
| Server Actions | `camelCase` (verb-first) | `updatePassword` |
| Components | `PascalCase` | `ManageSubscription` |
| CSS variables | `--kebab-case` | `--primary-foreground` |
| Route groups | `(parentheses)` | `(dashboard)` |

### Environment Configuration

Seven environment variables are required:

| Variable | Purpose |
|----------|---------|
| `POSTGRES_URL` | PostgreSQL connection string |
| `STRIPE_SECRET_KEY` | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `BASE_URL` | Application base URL |
| `AUTH_SECRET` | JWT signing key (≥32 bytes, random) |
| `RESEND_API_KEY` | Resend API key for transactional email |
| `RESEND_FROM_EMAIL` | Verified sender email address |

Use `.env` (not `.env.local`). Project reads via `dotenv`.
Use `npm run db:setup` to bootstrap.

### Database Migration Workflow

1. Modify `lib/db/schema.ts`.
2. `npm run db:generate` — generate migration SQL.
3. Review generated SQL in `lib/db/migrations/`.
4. `npm run db:migrate` — apply migration.
5. Update `queries.ts` / `actions.ts` / type exports as needed.

NEVER modify generated migration files. Create a corrective migration.

## Development Workflow

### Feature Implementation Checklist

Every new feature MUST implement across all four layers in order:

1. **Data Layer** — Add table/columns, export types, add relations,
   generate + apply migration.
2. **Data Access Layer** — Add query functions, session-gate if
   user-specific, return `null` for empty results.
3. **Business Logic Layer** — Define Zod schema, create Server Action
   with middleware wrapper, add activity logging,
   return `{ error }` / `{ success }`.
4. **Presentation Layer** — Create page (orchestration shell), extract
   pure UI components, add Suspense + skeletons,
   wire forms via `useActionState`.

If SWR is needed: create API route → add fallback in root layout →
use `useSWR` in client components.

### Performance Patterns

- Default to Server Components. Use `'use client'` only for hooks
  or interactivity.
- Wrap data-dependent components in `<Suspense>` with skeletons.
- Seed SWR from server-side in root layout (pass Promises, not awaited).
- Use `useActionState` for form submissions.
- Use `redirect()` in Server Actions, not `router.push()`.

## Governance

This constitution supersedes all other practices, guidelines, and
ad-hoc conventions. It is the single source of truth for architectural
and development standards.

**Amendment procedure:**
1. Propose change with rationale and impact assessment.
2. Update this file with new version number.
3. Propagate changes to dependent templates (plan, spec, tasks).
4. Document in Sync Impact Report (HTML comment at top of file).

**Versioning policy (SemVer):**
- MAJOR: Backward-incompatible principle removal or redefinition.
- MINOR: New principle/section added or materially expanded.
- PATCH: Clarifications, wording, non-semantic refinements.

**Compliance review:** All code changes (PRs, AI-generated edits,
refactors) MUST be verified against this constitution before merge.
The Constitution Check section in `plan-template.md` MUST be completed
for every feature plan.

**Version**: 2.0.0 | **Ratified**: 2026-04-01 | **Last Amended**: 2026-04-01
