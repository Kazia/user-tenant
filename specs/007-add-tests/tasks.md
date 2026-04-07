# Tasks for Adding Testing Suite

## Phase 1: Core Infrastructure Setup
- [x] Install testing dependencies: `install -D vitest jsdom @testing-library/react @testing-library/dom vitest-mock-extended dotenv`.
- [x] Create `vitest.config.ts` mapping to Next.js setup (using `jsdom` for environment, resolving path aliases).
- [x] Update `package.json` to include `"test": "vitest"`, `"test:ui": "vitest --ui"`, and `"test:coverage": "vitest run --coverage"` scripts.
- [x] Update `tsconfig.json` to include `"types": ["vitest/globals"]` if needed, ensuring test files are covered.

## Phase 2: Setup Global Mocks
- [x] Create a `tests/setup.ts` file to mock global variables and dependencies (e.g., `next/server` cookies).
- [x] Configure `vitest.config.ts` to use `tests/setup.ts` via the `setupFiles` array.

## Phase 3: Auth Logic Testing (`lib/auth/session.test.ts` & `lib/auth/otp.test.ts`)
- [x] Write unit tests for JWT creation, verification, and decoding using `jose` (`lib/auth/session.ts`).
- [x] Write unit tests for cookie manipulations (`setSession`, `deleteSession`, `clearSession` handlers).
- [x] Write unit tests for OTP generation and validation covering expiry logic (`lib/auth/otp.ts`).

## Phase 4: DB Queries Testing (`lib/db/queries.test.ts`)
- [x] Create utility mock `vi.mock('drizzle-orm')` to test Drizzle queries without making live DB transactions.
- [x] Test fetching a user ensuring it correctly filters scopes.
- [x] Test cases ensuring tenant isolation (e.g., `getTeamByStripeCustomerId` or equivalent logic).

## Phase 5: Next.js Context & Middleware (`app/api/user/route.test.ts` & `lib/auth/middleware.test.ts`)
- [x] Integration Tests for Handlers: Create stubs for `NextRequest` and evaluate 200 vs 401 responses for user fetching `GET` route.
- [x] Middleware Testing: Test `middleware()` function directly by passing `NextRequest` with and without session cookies.
  - [x] Verify redirects (`/sign-in`) for unauthorized routes (like `/dashboard`).
  - [x] Verify allowed routes pass through unconditionally.

## Phase 6: Validation & CI Readiness
- [x] Run pure `npm run test` ensuring all tests are green.
- [x] Check console traces making sure no unintended environment side effects exist.
- [x] Update `.github/workflows` (or equivalent CI definitions) if we are setting up a Node.js workflow to run tests on PR.
