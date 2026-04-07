# Feature Specification: User Tenant Migration

**Feature Branch**: `006-user-tenant`  
**Created**: 2026-04-07
**Status**: Draft  
**Input**: User description: "ok great now i have on this app a Docs team tenant sass and i want to change it to a user tenant"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remove Team Concepts from Data Model (Priority: P1)

The system currently groups users into "Teams" and links core entities like activity logs and invitations to teams. We need to eliminate the Team entity and attach everything directly to individual users.

**Why this priority**: Modifying the fundamental data architecture is the prerequisite for all application changes.

**Independent Test**: Can be fully tested by verifying the database schema generates without `teams`, `team_members`, or `invitations` tables, and `activityLogs` is linked solely to `users`.

**Acceptance Scenarios**:

1. **Given** a new database migration, **When** it is executed, **Then** all team-related tables are removed.
2. **Given** an activity log entry, **When** it is generated, **Then** it references only the user who triggered it, not a team.

---

### User Story 2 - Simplify Authentication flows (Priority: P2)

When a user signs up, the system currently creates a personal team for them or adds them to an existing team via an invitation. This flow needs to be simplified to just create the user.

**Why this priority**: Ensures users can register and login without triggering team-creation side effects.

**Independent Test**: Can be fully tested by signing up a new user and verifying they are redirected to the dashboard successfully without team associations.

**Acceptance Scenarios**:

1. **Given** a new user registering, **When** they submit their email and password, **Then** only their user account and session are created.
2. **Given** a user signing in, **When** they authenticate, **Then** the application does not query or load team associations.

---

### User Story 3 - Remove Team Management UI and Invitations (Priority: P3)

The dashboard and settings currently include pages for managing team members and sending team invitations. These features must be removed as users now operate independently.

**Why this priority**: Cleans up the user interface to reflect the new user-centric model.

**Independent Test**: Can be fully tested by navigating through the dashboard and verifying no settings relate to "Teams" or "Invitations".

**Acceptance Scenarios**:

1. **Given** the Settings page, **When** the user opens it, **Then** they only see options to update their own account and password.
2. **Given** the application navigation, **When** a user clicks through the menu, **Then** no references to Team Members exist.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST remove `teams`, `teamMembers`, and `invitations` tables from the schema definition.
- **FR-002**: System MUST modify `activityLogs` to remove `teamId` and only depend on `userId`.
- **FR-003**: Users MUST be able to sign up without creating a default team.
- **FR-004**: System MUST remove all UI components and API endpoints related to inviting members or viewing a team roster.
- **FR-005**: System MUST log activities (login, logout, account update) directly to the user.

### Key Entities 

- **User**: Represents the individual user account (owns data).
- **ActivityLog**: An event record tied directly to a User.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Application successfully builds (`npm run build`) with zero type errors related to `teamId` or `teams`.
- **SC-002**: Database schema migration contains 0 remaining tables with the prefix/name `team`.
- **SC-003**: New users can register and reach the dashboard in standard time without any backend errors.
- **SC-004**: The Settings UI contains strictly user-centric settings (Account metadata, Password, Danger Zone).

## Assumptions

- We are in a development phase and can destructively drop `teams` and `teamMembers` data without needing a data migration to preserve it.
- All SaaS features are moving to a personal-account baseline rather than collaborative environments.
