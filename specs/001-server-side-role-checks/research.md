# Phase 0: Research & Discovery

## Technical Stack & Constraints Verification
- **Middleware Handling:** The existing codebase likely has a `lib/auth/middleware.ts` which exposes functions such as `withTeam` or `validatedActionWithUser`. Because `getUser` and `getTeamForUser` inherently understand roles, the new restriction check (e.g. `user.role === 'owner'`) must sit between the user payload and the business logic execution inside Layer 3. 
- **Decision:** Do not create a separate authentication library. Extend existing authentication action wrappers to include role-based enforcement (e.g., passing a `requireRole: "owner" | "member"` argument or verifying directly in `actions.ts`).

## Security Analysis 
- Relying exclusively on UI role checks means arbitrary cURL commands can replicate API functions. Extending wrappers solves this dynamically for all routes using said wrapper.
