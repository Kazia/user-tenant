# Phase 1: Data Model & Logic 

*(No raw PostgreSQL table modifications exist for this implementation as Drizzle schemas are preserved, however logic checks act upon them)*

## Entity Modifications (Logical Constraints)
- **TeamMember**
   - Role boundaries enforced strictly by wrapper validation logic returning explicitly: `{ error: 'Unauthorized access: Owner role required' }`

## Middleware Design Strategy 
The wrapper `withTeam` likely intercepts standard user session payload. A new layer `withTeamOwner` or a modification to `withTeam` should encapsulate:
```ts
if (teamMember.role !== 'owner') {
    return { error: 'You do not have permission to perform this action.' }
}
```
All affected Server Action functions importing `withTeam` will now securely enforce constraints.
