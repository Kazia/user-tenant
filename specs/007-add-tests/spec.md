# 007 - Add Testing Suite for Core Functions

## Background
The application currently houses several critical backend logic flows, such as authentication, multi-tenant role checks, and database queries. There is a lack of an automated testing suite to verify these core functionalities and prevent regressions.

## Objective
Introduce a focused testing framework (Vitest) and create unit and integration tests for the current core functions to ensure stability. 

## Scope
1. **Testing Infrastructure:** 
   - Add Vitest for fast, modern unit testing that fully supports TypeScript and ESM.
   - Configure a mock database layer or an in-memory SQL stub if needed to test queries in isolation.
   - Configure React Testing Library (RTL) for standard component testing (if needed, though primary focus is backend functions).

2. **Core Modules to Test:**
   - Auth Functions: `lib/auth/session.ts` and `lib/auth/otp.ts`
   - Database Queries: `lib/db/queries.ts`
   - Next.js API Routes: `app/api/user/route.ts`
   - Role Checks / Middleware: Ensure user vs tenant isolation rules hold.

3. **Exclude:**
   - Full End-to-End (E2E) testing with Playwright/Cypress is deferred to a future milestone unless critical flows demand it now.

## Metrics for Success
- Essential pure functions can be run under `npm run test` with high coverage.
- CI/build commands can successfully run tests.
