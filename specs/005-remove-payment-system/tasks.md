# Tasks: Remove Payment System

## Phase 1: Setup
- [x] T001 Remove `stripe` dependency from `package.json`
- [x] T002 Update `README.md` to remove Stripe integration mentions

## Phase 2: Foundational (Database Setup)
- [x] T003 Remove `stripeCustomerId`, `stripeSubscriptionId`, `stripeProductId`, `planName`, and `subscriptionStatus` from `lib/db/schema.ts`
- [ ] T004 Generate standard Drizzle migration based on schema changes.

## Phase 3: User Story 1 - Remove Payment Prompts and Barriers
- [ ] T005 [US1] Remove `getTeamByStripeCustomerId` and `updateTeamSubscription` functions from `lib/db/queries.ts`
- [ ] T006 [P] [US1] Delete `lib/payments/stripe.ts` entirely.
- [ ] T007 [P] [US1] Remove usage of Stripe from `app/(login)/actions.ts` (e.g. creating customer or checking billing status).
- [ ] T008 [P] [US1] Remove setup check (`checkStripeCLI`) from `lib/db/setup.ts`.
- [ ] T009 [P] [US1] Remove `createStripeProducts` and Stripe SDK instantiation from `lib/db/seed.ts`.
- [ ] T010 [P] [US1] Delete API checkout handlers in `app/api/stripe/checkout/route.ts` if they exist.

## Phase 4: User Story 2 - Remove Billing Management UI
- [x] T011 [P] [US2] Delete `app/api/stripe/webhook/route.ts` endpoint entirely to ignore webhooks (letting them 404 naturally).
- [x] T012 [P] [US2] Remove any pricing pages or components referring to Stripe checkouts (e.g., `app/(dashboard)/pricing/page.tsx` or similar components).
- [x] T013 [P] [US2] Remove "Billing" or "Subscription" options from the dashboard layout/navbar inside `app/(dashboard)/`.
- [x] T014 [US2] Verify application builds successfully locally (`npm run build`).
