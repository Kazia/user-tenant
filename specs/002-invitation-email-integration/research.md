# Phase 0: Research & Discovery

## Technical Stack & Constraints Verification

### Resend SDK Compatibility
- **Package**: `resend` (npm). Lightweight, TypeScript-first email SDK designed for modern frameworks.
- **Next.js Compatibility**: Resend is designed for serverless environments. Works natively inside Server Actions and API routes.
- **Bundle Impact**: Minimal — `resend` is a thin HTTP client wrapper (~20KB unpacked).
- **Decision**: Install `resend` as a runtime dependency. This is a new external dependency that requires approval per constitution II ("Any unlisted runtime dependency MUST be approved before merge"). The justification is that no email provider currently exists and this is a core feature requirement.

### Layer Placement Analysis
- **Email utility** (`lib/email/index.ts`): Framework-agnostic helper module. Does NOT import from `next/*` or React. Compliant with constitution anti-pattern #11.
- **Wiring point** (`app/(login)/actions.ts`): Email sending is a side effect triggered inside the business logic layer. Compliant with constitution III (Layer 3 — all writes + side effects).
- **Schema change** (`lib/db/schema.ts`): Adding `expires_at` column to `invitations` table. Compliant with constitution X (database schema standards).

### Environment Variables
Two new environment variables are required:

| Variable | Purpose |
|----------|---------|
| `RESEND_API_KEY` | Resend API authentication key |
| `RESEND_FROM_EMAIL` | Verified sender email address (e.g., `noreply@yourdomain.com`) |

These extend the existing 5 required variables documented in the constitution. The `.env.example` file should be updated.

### Email Failure Strategy
Per constitution IX (Error Handling Discipline):
- **External API errors** → "Catch, `console.error`, return user-friendly message."
- Applied here: email send failures are caught, logged, but do NOT propagate to the user. The invitation DB record is the source of truth; email delivery is best-effort.

## Security Analysis

### Invitation Link Security
- The `?inviteId` parameter uses the auto-incremented serial `id` from the `invitations` table. This is a sequential integer, which is predictable.
- **Mitigating factor**: The sign-up flow validates BOTH `inviteId` AND `email` — an attacker would need to know both the invitation ID and the exact email it was sent to.
- **Future improvement** (out of scope for v1): Replace integer IDs with UUIDs or add a random token column for invitation links.

### Expiration
- Adding `expires_at` prevents indefinite invitation validity, reducing the attack window for leaked invitation links.
- The 7-day default is a reasonable industry standard (GitHub, Slack, and Notion all use 7-day invitation windows).
