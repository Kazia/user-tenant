# Tasks: Invitation Email Integration

**Input**: Design documents from `/specs/002-invitation-email-integration/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/email-service-contract.md
**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install the Resend dependency and configure environment variables.

- [ ] T001 Install `resend` npm package: `npm install resend`
- [ ] T002 [P] Add `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to `.env` and `.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Schema migration and email utility module that MUST be complete before user story work begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T003 Add `expiresAt` column to `invitations` table in `lib/db/schema.ts`:
  - Column: `expiresAt: timestamp('expires_at').notNull().default(sql\`NOW() + INTERVAL '7 days'\`)`
  - Requires importing `sql` from `drizzle-orm` (already imported)
- [ ] T004 Generate and apply database migration:
  - Run `npm run db:generate` to generate migration SQL
  - Review generated SQL in `lib/db/migrations/`
  - Run `npm run db:migrate` to apply
- [ ] T005 Create email service module at `lib/email/index.ts`:
  - Initialize Resend client with `process.env.RESEND_API_KEY`
  - Implement `sendInvitationEmail(to, teamName, role, inviteId)` per contract
  - Construct sign-up URL using `process.env.BASE_URL` + `?inviteId={id}`
  - Build HTML email body with team name, role, and CTA button
  - NO `next/*` imports (framework-agnostic per constitution anti-pattern #11)

**Checkpoint**: Foundation ready — Resend SDK installed, schema migrated, email utility exported.

---

## Phase 3: User Story 1 — Send Invitation Email (Priority: P1) 🎯 MVP

**Goal**: When a team owner submits the invite form, an actual email is sent to the invitee with a sign-up link.

**Independent Test**: Submit invite form → verify email appears in Resend dashboard and recipient inbox with correct `?inviteId` link.

### Implementation for User Story 1

- [ ] T006 [US1] Modify `inviteTeamMember` in `app/(login)/actions.ts` — capture invitation ID:
  - Change `await db.insert(invitations).values({...})` → `const [newInvitation] = await db.insert(invitations).values({...}).returning()`
- [ ] T007 [US1] Modify `inviteTeamMember` in `app/(login)/actions.ts` — fetch team name:
  - Query `teams` table for `userWithTeam.teamId` to get the team name for the email subject/body
- [ ] T008 [US1] Modify `inviteTeamMember` in `app/(login)/actions.ts` — wire email sending:
  - Import `sendInvitationEmail` from `lib/email`
  - Add try/catch block calling `sendInvitationEmail(email, teamName, role, newInvitation.id)`
  - On catch: `console.error('Failed to send invitation email:', error)` — do NOT return error to user
  - Email send should run after `logActivity` (can be parallel via `Promise.all` per constitution XI)

**Checkpoint**: Submitting the invite form sends an actual email. Database record and activity log continue to work as before.

---

## Phase 4: User Story 2 — Invitation Expiration (Priority: P2)

**Goal**: Invitations expire after 7 days. Expired invitations are rejected during sign-up and don't block new invitations to the same email.

**Independent Test**: Set an invitation's `expires_at` to the past → attempt sign-up with that `?inviteId` → verify rejection.

### Implementation for User Story 2

- [ ] T009 [US2] Modify `signUp` action in `app/(login)/actions.ts` — add expiration check:
  - Import `gt` from `drizzle-orm` (if not already imported)
  - Add `gt(invitations.expiresAt, new Date())` to the WHERE clause in the invitation lookup (lines 154–160)
- [ ] T010 [US2] Modify `inviteTeamMember` in `app/(login)/actions.ts` — update duplicate check:
  - Add `gt(invitations.expiresAt, new Date())` to the WHERE clause in the existing invitation duplicate check (lines 429–435)
  - This ensures expired pending invitations don't block new invitations to the same email

**Checkpoint**: Expired invitations are properly rejected at sign-up and don't block new invitations.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and documentation updates.

- [ ] T011 [P] Update `.env.example` with documented `RESEND_API_KEY` and `RESEND_FROM_EMAIL` variables
- [ ] T012 Verify end-to-end flow: invite → email received → click link → sign-up → join team
- [ ] T013 Verify expiration flow: create invitation → set `expires_at` to past → attempt sign-up → rejection
- [ ] T014 [P] Verify graceful degradation: remove `RESEND_API_KEY` from `.env` → submit invite → verify DB record saved, error logged, user not shown error

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on T001 (Resend installed) — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Phase 2 completion (T003–T005)
- **User Story 2 (Phase 4)**: Depends on T003 (schema migration with `expiresAt`) — can run in parallel with US1 if T003 is done
- **Polish (Phase 5)**: Depends on all prior phases

### Parallel Opportunities

- T001 and T002 can run in parallel (Setup phase)
- T009 and T010 can run in parallel (different WHERE clauses in different functions)
- T011 and T014 can run in parallel (independent verification tasks)
- User Story 1 and User Story 2 can proceed in parallel once Phase 2 is complete

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Install Resend + configure `.env`
2. Complete Phase 2: Migrate schema + create email module
3. Complete Phase 3: Wire email into `inviteTeamMember` action
4. **STOP and VALIDATE**: Submit invite → verify email arrives with correct link
5. Deploy/demo if ready

### Full Delivery

1. Complete MVP (above)
2. Add User Story 2: Expiration checks in `signUp` + duplicate guard
3. Complete Phase 5: End-to-end verification
4. Each story adds value without breaking the other
