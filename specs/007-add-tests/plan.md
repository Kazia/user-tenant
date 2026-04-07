# Tech Plan: Add Tests for Current Functions

## Architecture Changes
- We will adopt **Vitest** for running unit and integration tests because it works out of the box with modern Next.js/TypeScript code.
- Mocks: We'll set up `vi.mock` for critical external dependencies like `drizzle-orm`, `bcryptjs`, and Next.js `cookies()` handling.

## Components to Provide Tests For

### 1. Auth Logic (`lib/auth/session.ts` & `lib/auth/otp.ts`)
- **Unit Tests**:
  - `verifyOTP(otp, userEmail)` validates properly.
  - `createSession(userId)` issues the correct payload format.
  - Test session expiration and invalid signature cases for Jose/JWT tokens.

### 2. Database Queries (`lib/db/queries.ts`)
- **Unit Tests**:
  - Write test stubs asserting that the Drizzle ORM query builders are called with the correct `where` conditions (especially `tenant_id` scopes).
  - Test fetching users by email or ID, ensuring it correctly joins related roles.
  
### 3. API Routes / Edge Cases (`app/api/user/route.ts`)
- **Integration Tests**:
  - Test the Request/Response cycle for standard Next.js route handlers by mocking `NextRequest`.
  - Validate response codes for 401 Unauthorized vs 200 Success.

### 4. Middleware / Rules (`lib/auth/middleware.ts`)
- **Unit Tests**:
  - Stub `next/server` Request. Simulate different headers or tokens.
  - Ensure redirection (302) or allowed bypasses (e.g., login pages) are behaving based on token presence.

## Setup Steps
1. Install dependencies: `npm install -D vitest @vitest/ui @testing-library/react @testing-library/dom jsdom`
2. Create `vitest.config.ts`: Set up JSDOM for frontend parts, load environment variables with dotenv if needed.
3. Configure `package.json` with a `"test": "vitest"` script.
4. Establish a `tests/` directory or collocate tests next to source fles (e.g., `lib/auth/session.test.ts`). We'll prefer collocation in `.test.ts` files for backend logic, and standard layout structure.
