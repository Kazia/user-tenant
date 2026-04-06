# Implementation Plan: Invitation Email Integration

**Branch**: `002-invitation-email-integration` | **Date**: April 1, 2026 | **Spec**: [Link to Spec](./spec.md)
**Input**: Feature specification from `/specs/002-invitation-email-integration/spec.md`

## Summary

Add the missing email delivery capability to the existing invitation system. The invitation workflow currently persists records to the database but never notifies invitees. This plan introduces Resend as the email provider, captures the inserted invitation ID for link generation, implements a `sendInvitationEmail()` utility, wires it into the existing `inviteTeamMember` Server Action as a non-blocking side effect, and adds a 7-day expiration window to invitations.

## Technical Context

**Language/Version**: TypeScript (Strict Mode)  
**Primary Dependencies**: Next.js 15 (App Router), Drizzle ORM, Zod, **Resend** (new)  
**Storage**: PostgreSQL — adding `expires_at` column to `invitations` table  
**Testing**: Manual verification via Resend dashboard + sign-up flow with `?inviteId`  
**Target Platform**: Web application/server  
**Project Type**: Next.js SaaS Web Application  
**Performance Goals**: Email sending MUST NOT block the user response (fire-and-forget with error catch)  
**Constraints**: Follow strict 4-Layer Architecture. Email utility lives in `lib/` (framework-agnostic). Side effect triggered from Layer 3 (`actions.ts`).  
**Scale/Scope**: Modifies `schema.ts`, `actions.ts`, adds `lib/email/index.ts`, generates migration.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Team-as-tenant model maintained — invitations are team-scoped.
- [x] Tech stack: `resend` is a new dependency. **Requires approval** per Principle II. Justified: no email provider exists; core feature requirement.
- [x] 4-layer separation: Email module in `lib/email/` (no `next/*` imports). Wiring in `actions.ts` (Layer 3). Schema change in `schema.ts` (Layer 1). No presentation changes needed.
- [x] No `db` imports in React components.
- [x] No writes in `queries.ts`.
- [x] Error handling: External API errors caught + `console.error` per Principle IX.
- [x] Activity logging: `INVITE_TEAM_MEMBER` already exists. No new activity type needed.
- [x] Secrets in `.env`: `RESEND_API_KEY` and `RESEND_FROM_EMAIL` added to `.env`.
- [x] Migration workflow: Schema change → generate → review → apply.
- [x] `snake_case` DB columns, `camelCase` TypeScript: `expires_at` → `expiresAt`.

## Project Structure

### Documentation (this feature)

```text
specs/002-invitation-email-integration/
├── spec.md
├── plan.md              # This file
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── email-service-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
lib/
├── db/
│   ├── schema.ts          # ADD expires_at column to invitations
│   └── migrations/        # Generated migration for expires_at
├── email/
│   └── index.ts           # NEW — Resend SDK init + sendInvitationEmail()

app/
├── (login)/
│   └── actions.ts         # MODIFY — capture .returning(), wire email, update expiry checks
```

**Structure Decision**: Minimal footprint. One new file (`lib/email/index.ts`), one schema modification, one action modification, one migration. No new pages, API routes, or components needed.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| New runtime dependency (`resend`) | No email provider exists in the project; email delivery is a core feature gap | Using raw `fetch` to an SMTP relay would be more complex and less maintainable |
