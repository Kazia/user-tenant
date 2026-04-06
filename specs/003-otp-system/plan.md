# Implementation Plan: OTP System

**Branch**: `003-otp-system` | **Date**: April 2, 2026 | **Spec**: [Link to Spec](./spec.md)

## Summary

This plan integrates a secure One-Time Password (OTP) system into **Ligue Connect**. It focuses on **Email Verification** during sign-up, ensuring that users verify their email address before accessing the main dashboard. It uses the existing **Resend** service for delivery and follows the project's **Four-Layer Architecture**.

## Technical Context

- **Language**: TypeScript (Strict Mode)
- **Primary Dependencies**: Resend, Drizzle ORM, Zod, bcryptjs
- **Storage**: PostgreSQL - New `otps` table
- **Performance Goals**: OTP delivery must not block the main user response
- **Constraints**: Follow Layered Separation of Concerns (Constitution v2.0.0)

## Constitution Check

- [x] **Team-as-Tenant**: OTPs are generated for users, but verification is required before they can manage team resources.
- [x] **Layered Separation**:
    -   **Data**: `lib/db/schema.ts` (Layer 1)
    -   **Data Access**: `lib/db/queries.ts` (Layer 2)
    -   **Business Logic**: `lib/auth/otp.ts` & `app/(login)/actions.ts` (Layer 3)
    -   **Presentation**: `app/(login)/verify/page.tsx` (Layer 4)
- [x] No `db` imports in React components.
- [x] No writes in `queries.ts`.
- [x] Activity logging: New `VERIFY_EMAIL` and `REQUEST_OTP` activity types.

## Implementation Details

### Layer 1: Data (Schema)

#### [MODIFY] [schema.ts](file:///c:/dev/padel/Ligue-Connect/lib/db/schema.ts)
- Add `otps` table definition.
- Add `emailVerifiedAt` to `users` table.
- Export `OTP` and `NewOTP` types.

### Layer 3: Business Logic (Actions & Utilities)

#### [NEW] [lib/auth/otp.ts](file:///c:/dev/padel/Ligue-Connect/lib/auth/otp.ts)
- `generateOTP(email: string, type: string)`:
    - **Checks cooldown**: Queries the most recent OTP for this email. If `createdAt` is less than 3 minutes ago, returns `{ error: 'Please wait before requesting a new code.' }`.
    - Generates 6 random digits.
    - Invalidates any previous active OTPs for this email (sets `usedAt`).
    - Persists to `otps` (expiration: 15m).
    - Logs `REQUEST_OTP` activity.
- `verifyOTP(email: string, code: string, type: string)`:
    - Validates code matches and hasn't expired or been used.
    - Marks as used.

#### [MODIFY] [templates.ts](file:///c:/dev/padel/Ligue-Connect/lib/email/templates.ts)
- Add `otpTemplate(code: string)`.

#### [MODIFY] [index.ts](file:///c:/dev/padel/Ligue-Connect/lib/email/index.ts)
- Add `sendOTPEmail(to: string, code: string)`.

#### [MODIFY] [app/(login)/actions.ts](file:///c:/dev/padel/Ligue-Connect/app/(login)/actions.ts)
- `requestOTP(email: string)`: Server Action to trigger delivery.
- `verifyEmailSubmission(formData: FormData)`: Server Action to process verification code.

### Layer 4: Presentation (UI)

#### [NEW] `app/(login)/verify/page.tsx`
- A clean, focused verification page with a 6-digit input.

## Data Model

```typescript
export const otps = pgTable('otps', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull(),
  code: varchar('code', { length: 6 }).notNull(),
  type: varchar('type', { length: 20 }).notNull(), // 'email_verification'
  createdAt: timestamp('created_at').notNull().defaultNow(), // Used for 3-min cooldown check
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
});
```

## Complexity Tracking

| Violation | Why Needed | Alternative Rejected |
|-----------|------------|----------------------|
| None | Follows all principles | N/A |

## Verification Plan

### Automated
- `npm run db:generate` & `npm run db:migrate`
- Unit tests for generation/verification logic.

### Manual
1. Sign up with a new email.
2. Verify redirect to `/verify`.
3. Check Resend dashboard for the code.
4. Enter code and verify redirection to `/dashboard`.
