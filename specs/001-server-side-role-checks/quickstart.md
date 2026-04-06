# Feature Setup: Server-Side Role Checks

This feature introduces a strict server-side validation boundary.

### Modifying Server Actions
If you build a new Server Action:
1. Import `withTeam` or the newly defined validation wrapper.
2. If it is gated to `owner`, verify the check happens explicitly within the top level of the action configuration logic, bypassing user execution entirely if failed.

```typescript
// Example Implementation Target:
export const sensitiveAction = validatedAction(
  schema,
  withTeamOwner(async (data, formData, session, team) => {
     // Core Logic...
  })
);
```
