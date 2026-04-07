# Implementation Plan: User Tenant Migration

**Branch**: `006-user-tenant` | **Date**: 2026-04-07 | **Spec**: [specs/006-user-tenant/spec.md](spec.md)
**Input**: Feature specification from `/specs/006-user-tenant/spec.md`

## Summary

Migrate the Next.js application from a team-tenant architecture to a single-user tenant architecture by removing all database models, query layers, Server Actions, and UI components that reference `teams`, `team_members`, and `invitations`.

## Technical Context

**Language/Version**: TypeScript (Next.js 15)  
**Primary Dependencies**: Next.js App Router, Drizzle ORM, Postgres  
**Storage**: PostgreSQL  
**Testing**: None  
**Target Platform**: Web Browser  
**Project Type**: SaaS Web Application
**Performance Goals**: N/A  
**Constraints**: Destructive database operation (dropping tables allowed)  
**Scale/Scope**: Entire application architecture.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **VIOLATION**: I. Team-as-Tenant Model. "Every feature MUST be designed around the team-as-tenant model."
- **JUSTIFICATION**: The user has strictly mandated discarding the multi-tenant architecture in favor of a single-user SaaS baseline. We must append the constitution and increment its MAJOR version to redefine the first principle from "Team-as-Tenant Model" to "User-as-Tenant Model" alongside this migration. 

## Project Structure

### Documentation (this feature)

```text
specs/006-user-tenant/
├── plan.md              # This file
├── research.md          # Empty (No research needed)
├── data-model.md        # Updated Data definitions
└── tasks.md             # Task generation output
```

### Source Code (repository root)

```text
# Relevant Files to touch:
.specify/memory/constitution.md
app/(dashboard)/layout.tsx
app/(dashboard)/dashboard/page.tsx
app/(dashboard)/dashboard/settings/page.tsx
app/(login)/actions.ts
app/api/team/route.ts                           # TO DELETE
lib/auth/middleware.ts
lib/db/schema.ts
lib/db/queries.ts
lib/db/seed.ts
components/team-switcher.tsx                    # TO DELETE
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Constitution Principle I (Team Tenant) | Requirement changed to User Tenant | Not fulfilling the prompt |
