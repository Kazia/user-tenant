# Feature Specification: Server-Side Role Checks

**Feature Branch**: `001-server-side-role-checks`  
**Created**: March 31, 2026  
**Status**: Draft  
**Input**: User description: "Role checks are currently performed client-side (e.g., user?.role === 'owner'). When adding new role-gated operations, ALWAYS enforce the check server-side in the action function as well."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Secure Role-Gated Operations (Priority: P1)

As a team owner or admin, I want to ensure that privileged actions (like managing team members, adjusting billing, etc.) are strictly checked on the server explicitly, so that malicious actors cannot bypass UI client-side checks to execute unauthorized operations.

**Why this priority**: Security is critical. If operations rely only on UI-based checks, attackers can easily invoke server actions with crafted payloads.

**Independent Test**: Can be fully tested by intercepting requests or invoking a role-gated Server Action using a simulated lower-privileged user session and observing an "Unauthorized" rejection.

**Acceptance Scenarios**:

1. **Given** a user with a "member" role, **When** they attempt to trigger an owner-gated Server Action, **Then** the request is rejected with a validation/authorization error describing insufficient privileges.
2. **Given** a user with an "owner" role, **When** they attempt to trigger the same Server Action, **Then** the action executes successfully.

---

### Edge Cases

- What happens when a user's role is updated in another browser tab while they trigger an action? (The server check evaluates the real-time session role rather than the stale client-side session).
- How does the system handle an action where a role is unrecoverable or the user no longer belongs to the team during the check?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST perform explicit role validation inside every mutating Server Action that requires elevated permissions.
- **FR-002**: System MUST return consistent authorization errors (e.g., `{ error: "Unauthorized access" }`) if the role check fails.
- **FR-003**: System MUST provide a secure middleware or wrapper function (e.g., `withTeamOwner` or extending `withTeam`) that centralizes the role-checking logic for reuse.
- **FR-004**: Users without valid required roles MUST NOT be able to modify team settings, billing, or perform user removal.

### Key Entities

- **User / TeamMember**: Has an assigned role ('owner', 'member') which governs authorization capability per team.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of all role-gated Next.js Server Actions have server-side verification in place.
- **SC-002**: A lower-privileged role directly sending an HTTP POST payload to any `owner` gated action fails 100% of the time, verified via inspection.
- **SC-003**: Authorized users experience zero disruption in standard workflows.

## Assumptions

- We assume this check relies on the existing session resolution logic (`getUser()`, `getTeamForUser()`) inside the application architecture.
- We assume no new external dependencies are required; the checking will rely on existing DB querying utilities.
