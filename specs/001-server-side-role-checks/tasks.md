# Tasks: Server-Side Role Checks

**Input**: Design documents from `/specs/001-server-side-role-checks/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/wrapper-contract.md
**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: N/A - Not introducing new external libraries/structure. 

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure setup inside internal middleware wrappers that MUST be complete before applying security bounds.

- [X] T001 Implement `withTeamOwner` inside `lib/auth/middleware.ts` by checking if the team member's role is 'owner' or alternatively update `validatedActionWithUser` to accept a role permission configuration. 

**Checkpoint**: Foundation ready - New Auth bounds are created and exported properly.

---

## Phase 3: User Story 1 - Secure Role-Gated Operations (Priority: P1) 🎯 MVP

**Goal**: As a team owner or admin, ensure that privileged actions (like managing team members, adjusting billing, etc.) are strictly checked on the server explicitly. 

**Independent Test**: Can be fully tested by intercepting requests or invoking a role-gated Server Action using a simulated lower-privileged user session and observing an "Unauthorized" rejection.

### Implementation for User Story 1

- [X] T002 [US1] Apply wrapper/role-check to `removeTeamMember` action in `app/(login)/actions.ts`
- [X] T003 [US1] Apply wrapper/role-check to `inviteTeamMember` action in `app/(login)/actions.ts`
- [X] T004 [US1] Apply wrapper/role-check to `checkoutAction` in `lib/payments/actions.ts`
- [X] T005 [US1] Apply wrapper/role-check to `customerPortalAction` in `lib/payments/actions.ts`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently. Privileged endpoints block un-privileged users.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect testability and ensuring uniform behavior. 

- [X] T006 Audit other mutating actions across `app/` and `lib/` to verify no lingering edge cases missing role validation when explicitly checking `owner/admin` logic in the client exists.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: No dependencies - can start immediately. Modifying the auth primitive blocks applying it further down. 
- **User Stories (Phase 3+)**: All depend on Foundational phase completion. 

### Parallel Opportunities

- All endpoints across User Story 1 (Tasks T002 - T005) can be executed in parallel after T001 finishes.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 2: Create the middleware validation constraint (T001). 
2. Complete Phase 3: Target the 4 known mutation endpoints managing payments and auth/member management.
3. Validate and verify zero permissions leaked.
