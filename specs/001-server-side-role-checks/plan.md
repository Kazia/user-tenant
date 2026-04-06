# Implementation Plan: Server-Side Role Checks

**Branch**: `001-server-side-role-checks` | **Date**: March 31, 2026 | **Spec**: [Link to Spec](./spec.md)
**Input**: Feature specification from `/specs/001-server-side-role-checks/spec.md`

## Summary

Enforce strict server-side role validation constraint explicitly checked within every mutating Next.js Server Action related to owner-gated operations (such as member management, settings, or billing), ensuring security and rejecting bypassing of UI client-side role checks. 

## Technical Context

**Language/Version**: TypeScript (Strict Mode)  
**Primary Dependencies**: Next.js 15 (App Router), `zod`
**Storage**: N/A (Leveraging existing Drizzle PostgreSQL schemas and read logic)
**Testing**: Manual security bounds testing via action invocation
**Target Platform**: Web application/server  
**Project Type**: Next.js SaaS Web Application
**Performance Goals**: Negligible latency impact on existing actions  
**Constraints**: Follow strict 4-Layer Architecture. Side-effect write operations (`actions.ts`) MUST handle this via standard middleware wrappers or manual DB resolutions within the actions safely.  
**Scale/Scope**: Impacts all `actions.ts` that modify team configuration.  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Multi-tenant SaaS structure maintained securely.
- [x] Tech constraints matched (No dependencies, no runtime overhead outside of standard TS/NextJS).
- [x] Strict 4-layer separation (Checking occurs exclusively in Layer 3 `actions.ts`).
- [x] No `db` imports directly inside Presentation layer.
- [x] Does not perform writes in `queries.ts`.
- [x] Does not throw generic exceptions for user-facing validation (Return `{error: string}`).

## Project Structure

### Documentation (this feature)

```text
specs/001-server-side-role-checks/
├── plan.md              
├── research.md          
├── data-model.md        
├── contracts/           
└── tasks.md             
```

### Source Code (repository root)

```text
lib/
├── auth/
│   └── middleware.ts     # Wrapper updates (`validatedActionWithUser`, `withTeam`)
app/
├── (dashboard)/
│   └── dashboard/
│       └── [domain]/
│           └── actions.ts        # Updating existing mutating actions  
api/
└── [domain]/
    └── route.ts          # External webhook/layer verification adjustments
```

**Structure Decision**: Modifications will largely happen in existing `lib/auth/middleware.ts` to implement a reusable server-side check and subsequently applying those checks defensively inside all `app/**/actions.ts` files globally. No structural overhauls needed.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None      | N/A        | N/A |
