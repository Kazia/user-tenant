# Phase 1: Data Model & Logic

## Entity Modifications

### `invitations` Table — Schema Change

**File**: `lib/db/schema.ts`

**New Column**:

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `expires_at` | `timestamp` | NOT NULL | `NOW() + INTERVAL '7 days'` |

```typescript
// Addition to the invitations table definition in lib/db/schema.ts
expiresAt: timestamp('expires_at').notNull().default(sql`NOW() + INTERVAL '7 days'`),
```

**Impact on Type Exports**:
- `Invitation` (`$inferSelect`) — gains `expiresAt: Date` field automatically.
- `NewInvitation` (`$inferInsert`) — `expiresAt` is optional (has a default).

## New Module: Email Service

**File**: `lib/email/index.ts`

**Responsibility**: Encapsulate Resend SDK initialization and email sending functions. This module is framework-agnostic (no `next/*` imports).

```typescript
// lib/email/index.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInvitationEmail(
  to: string,
  teamName: string,
  role: string,
  inviteId: number
): Promise<void> {
  const signUpUrl = `${process.env.BASE_URL}/sign-up?inviteId=${inviteId}`;

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'noreply@example.com',
    to,
    subject: `You're invited to join ${teamName} on Ligue Connect`,
    html: `...` // HTML email body
  });
}
```

## Modified Queries

### Sign-Up Invitation Validation (`actions.ts` — `signUp` action)

The existing invitation lookup at line 150–161 must add an `expires_at` check:

```typescript
// Add to the WHERE clause:
gt(invitations.expiresAt, new Date()) // Only accept non-expired invitations
```

### Duplicate Invitation Check (`actions.ts` — `inviteTeamMember` action)

The existing duplicate check at line 425–436 must exclude expired invitations:

```typescript
// Add to the WHERE clause:
gt(invitations.expiresAt, new Date()) // Only block on non-expired pending invitations
```

## Migration

**Migration name**: `add_expires_at_to_invitations`

```sql
ALTER TABLE invitations
ADD COLUMN expires_at TIMESTAMP NOT NULL DEFAULT (NOW() + INTERVAL '7 days');
```
