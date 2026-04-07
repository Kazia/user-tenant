# Requirements for Adding Testing Suite

- [ ] Support fast unit testing natively for TypeScript files (`lib/**/*.test.ts`).
- [ ] No regressions or breakage to the existing app's build process (`npm run build`).
- [ ] Avoid large dependency bundles for simple testing. (Vitest natively supports ESM/TypeScript without Babel complexities).
- [ ] Must be able to test Next.js server actions / route functions and middleware logic involving cookies and edge runtime methods like `NextRequest` and `NextResponse`.
- [ ] Test boundaries for database calls (`drizzle-orm`) should allow for mocking the adapter or providing a test-in-memory database (Sqlite/Postgres stub for CI later).
