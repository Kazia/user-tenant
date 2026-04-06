# Tasks: OTP System

**Input**: Design documents from `/specs/003-otp-system/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Schema, migration, and shared infrastructure that ALL user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T000 Create feature branch `003-otp-system` from `develop`
- [x] T001 [US1] Add `otps` table to `lib/db/schema.ts` with columns: `id`, `email`, `code`, `type`, `createdAt`, `expiresAt`, `usedAt`
- [x] T002 [US1] Add `emailVerifiedAt` column to `users` table in `lib/db/schema.ts`
- [x] T003 [US1] Export `OTP` and `NewOTP` types (`$inferSelect` / `$inferInsert`) in `lib/db/schema.ts`
- [x] T004 [US1] Add `VERIFY_EMAIL` and `REQUEST_OTP` to `ActivityType` enum in `lib/db/schema.ts`
- [x] T005 [US1] Run `npm run db:generate` to create migration SQL
- [x] T006 [US1] Review generated migration in `lib/db/migrations/`
- [x] T007 [US1] Run `npm run db:migrate` to apply migration

**Checkpoint**: Database schema is ready. All new tables and columns exist.

---

## Phase 2: User Story 1 — Email Verification (Priority: P1) 🎯 MVP

**Goal**: A new user signs up, receives a 6-digit OTP via email, enters it on a verification page, and gains access to the dashboard.

**Independent Test**: Complete the sign-up form → receive OTP email → enter code on `/verify` → redirected to `/dashboard`.

### Layer 2: Data Access

- [x] T008 [US1] Add `getValidOtp(email, code, type)` read-only query to `lib/db/queries.ts` — returns the most recent unexpired, unused OTP matching the criteria

### Layer 3: Business Logic — OTP Utilities

- [x] T009 [P] [US1] Create `lib/auth/otp.ts` with `generateOTP(email, type)`:
    - Generate 6 random digits using `crypto.randomInt`
    - Invalidate previous active OTPs for this email (set `usedAt`)
    - Insert new OTP row with 15-minute `expiresAt`
    - Return the generated code
- [x] T010 [P] [US1] Add `verifyOTP(email, code, type)` to `lib/auth/otp.ts`:
    - Query for a valid OTP via `getValidOtp`
    - If not found or expired: return `{ error: '...' }`
    - If valid: mark as used (set `usedAt`), return `{ success: true }`

### Layer 3: Business Logic — Email

- [x] T011 [P] [US1] Add `otpTemplate(code: string)` to `lib/email/templates.ts` — HTML email body with the 6-digit code
- [x] T012 [US1] Add `sendOTPEmail(to, code)` to `lib/email/index.ts` — composes template + sends via Resend

### Layer 3: Business Logic — Server Actions

- [x] T013 [US1] Add `requestVerificationOTP` Server Action to `app/(login)/actions.ts`:
    - Zod schema: `{ email: z.string().email() }`
    - Call `generateOTP(email, 'email_verification')`
    - Fire-and-forget `sendOTPEmail` (non-blocking, `.catch(console.error)`)
    - Return `{ success: 'Verification code sent.' }`
- [x] T014 [US1] Add `verifyEmailOTP` Server Action to `app/(login)/actions.ts`:
    - Zod schema: `{ email: z.string().email(), code: z.string().length(6) }`
    - Call `verifyOTP(email, code, 'email_verification')`
    - On success: update `users.emailVerifiedAt`, log `VERIFY_EMAIL` activity
    - Redirect to `/dashboard`

### Layer 3: Integration — Sign-Up Flow

- [x] T015 [US1] Modify `signUp` action in `app/(login)/actions.ts`:
    - After successful user creation and team setup, call `requestVerificationOTP`
    - Redirect to `/verify?email=<email>` instead of `/dashboard`

### Layer 4: Presentation

- [x] T016 [US1] Create `app/(login)/verify/page.tsx`:
    - Server Component shell that reads `?email` from search params
    - Renders a client component with a 6-digit code input form
- [x] T017 [US1] Create `app/(login)/verify/verify-form.tsx`:
    - `'use client'` component
    - 6-digit input field + Submit button
    - Wired to `verifyEmailOTP` via `useActionState`
    - "Resend code" link wired to `requestVerificationOTP`
    - Displays error/success messages

### Route Protection

- [x] T018 [US1] Update `proxy.ts` to check `emailVerifiedAt`:
    - If user has a valid session but `emailVerifiedAt` is null, redirect to `/verify`
    - Allow access to `/verify` route without verified email

**Checkpoint**: User Story 1 is fully functional. New users must verify their email before accessing the dashboard.

---

## Phase 3: User Story 2 — Rate-Limited Resend (Priority: P2)

**Goal**: Enforce a 3-minute cooldown between OTP requests for the same email to prevent spam.

**Independent Test**: Request an OTP, immediately request another → second request is rejected with a cooldown message. Wait 3+ minutes → request succeeds.

### Implementation

- [x] T019 [US2] Add `getLatestOtpForEmail(email, type)` read-only query to `lib/db/queries.ts` — returns the most recent OTP row for this email/type (used for cooldown check)
- [x] T020 [US2] Update `generateOTP` in `lib/auth/otp.ts`:
    - Before generating: call `getLatestOtpForEmail`
    - If `createdAt` < 3 minutes ago: return `{ error: 'Please wait before requesting a new code.' }`
- [x] T021 [US2] Update `verify-form.tsx` to display the cooldown error message and optionally show a countdown timer

**Checkpoint**: Rate limiting is enforced. Rapid re-requests are blocked with a user-friendly message.

---

## Phase 4: User Story 3 — Security & Expiration (Priority: P2)

**Goal**: Expired OTPs are always rejected. The system handles edge cases gracefully.

**Independent Test**: Generate an OTP, wait 16 minutes, attempt to verify → "Code expired" error.

### Implementation

- [x] T022 [US3] Verify `verifyOTP` in `lib/auth/otp.ts` correctly rejects expired codes (already handled by `expiresAt` check in `getValidOtp` — confirm and add explicit error message)
- [x] T023 [US3] Add attempt tracking (optional): count failed verification attempts per email within a time window and return a lockout error after 5 failures

**Checkpoint**: All security edge cases are handled.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across all stories.

- [x] T024 [P] Update `specs/003-otp-system/spec.md` status from "Draft" to "Implemented"
- [x] T025 [P] Run `npm run build` to verify no TypeScript or build errors
- [ ] T026 Manual end-to-end test: Sign up → receive OTP → verify → access dashboard
- [ ] T027 Manual test: Attempt resend within 3 minutes → verify cooldown error
- [ ] T028 Manual test: Use expired code → verify rejection

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Foundational)**: No dependencies — start immediately. BLOCKS all other phases.
- **Phase 2 (US1)**: Depends on Phase 1 completion.
- **Phase 3 (US2)**: Depends on Phase 2 (extends `generateOTP` from US1).
- **Phase 4 (US3)**: Depends on Phase 2 (validates `verifyOTP` from US1).
- **Phase 5 (Polish)**: Depends on all desired phases being complete.

### Within Each Phase

- Tasks marked [P] can run in parallel (different files).
- Layer 2 (queries) before Layer 3 (actions) where actions depend on queries.
- Layer 3 before Layer 4 (UI depends on actions).
- Commit after each task or logical group.

---

## Notes

- All code must comply with Constitution v2.0.0 (Four-Layer Architecture).
- `lib/auth/otp.ts` is framework-agnostic (no `next/*` imports).
- Email sending is fire-and-forget with `.catch(console.error)` per Principle IX.
- Activity logging via `logActivity()` per Principle XI.
