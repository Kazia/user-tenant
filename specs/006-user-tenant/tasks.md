# Tasks: User Tenant Migration

**Input**: Design documents from `/specs/006-user-tenant/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure
- [ ] T001 Update `.specify/memory/constitution.md` to change "Team-as-Tenant" to "User-as-Tenant" and bump version (MAJOR).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented
- [ ] T002 Setup database schema cleanup in `lib/db/schema.ts` (Remove `teams`, `teamMembers`, `invitations`).
- [ ] T003 Generate and apply drizzle migration locally `npm run db:generate` & `npm run db:migrate`.
- [ ] T004 [P] Update Authentication middlewares `withTeam` and `validatedActionWithUser` in `lib/auth/middleware.ts` to drop team bindings.

---

## Phase 3: User Story 1 - Remove Team Concepts from Data Model (Priority: P1) 🎯 MVP

**Goal**: The system currently groups users into "Teams", this must be eliminated and attached securely to the individual user.

**Independent Test**: Can be fully tested by verifying the database schema generated locally with Drizzle operates accurately for users alone.

### Implementation for User Story 1

- [ ] T005 [P] [US1] Remove Team related queries from `lib/db/queries.ts` (e.g., `getTeamByStripeCustomerId`, `getTeamForUser`, `getInvitation`, `getUserWithTeam`).
- [ ] T006 [P] [US1] Rename/Remap `teamId` to `userId` on `activityLogs` in `lib/db/schema.ts`.
- [ ] T007 [US1] Update `getActivityLogs` in `lib/db/queries.ts` to accept and use `userId`.
- [ ] T008 [US1] Remove mock team generation operations from `lib/db/seed.ts`.

**Checkpoint**: At this point, User Story 1 should cleanly compile without the database access layer requesting `teams`.

---

## Phase 4: User Story 2 - Simplify Authentication flows (Priority: P2)

**Goal**: When a user signs up or signs in, they are no longer added to an underlying Team.

**Independent Test**: Can be fully tested by signing up a new user and ensuring no backend crashes requesting team insertion occur.

### Implementation for User Story 2

- [ ] T009 [US2] Update `signUp` action in `app/(login)/actions.ts` to skip Team insertions.
- [ ] T010 [US2] Update `signIn` action in `app/(login)/actions.ts` to skip fetching a user's team.
- [ ] T011 [US2] Update `logActivity` occurrences inside `actions.ts` to pass the correct payload matching only the `userId`.

**Checkpoint**: At this point, User stories 1 AND 2 are functional independently without DB dependency loops.

---

## Phase 5: User Story 3 - Remove Team Management UI and Invitations (Priority: P3)

**Goal**: Clean up the UI from remnants of "Team Members" and "Invitations".

**Independent Test**: Route testing the dashboard and ensuring UI layout renders without `TeamSwitcher` elements or Invitation panels.

### Implementation for User Story 3

- [ ] T012 [P] [US3] Delete `app/api/team/route.ts` API route.
- [ ] T013 [P] [US3] Delete `components/team-switcher.tsx` element completely.
- [ ] T014 [US3] Update `app/(dashboard)/layout.tsx` to stop importing and rendering `TeamSwitcher`.
- [ ] T015 [US3] Update `app/(dashboard)/dashboard/settings/page.tsx` to remove "Team Members" card and list layout rendering.

**Checkpoint**: User stories fully transition the dashboard layout and cleanup obsolete API endpoints.

---

## Phase N: Polish & Cross-Cutting Concerns

- [ ] T016 [P] Run `npm run build` and resolve any missing TS exceptions thrown by stripped types across standard components.
- [ ] T017 Cross-validate new User activity logging output format inside `app/(dashboard)/dashboard/activity/page.tsx`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Modifying the constitution allows generation code.
- **Foundational (Phase 2)**: Database migrations MUST occur first so TS types are accurate.
- **User Stories (Phase 3+)**: Requires DB layer resolution before stripping Server Actions.

### User Story Dependencies

- **User Story 1 (P1)**: Modifies `queries.ts`, effectively breaking `actions.ts`.
- **User Story 2 (P2)**: Modifies `actions.ts` to fix broken auth patterns.
- **User Story 3 (P3)**: Modifies layout files dropping `TeamSwitcher` which previously requested Team context.
