# Feature Specification: Invitation Email Integration

**Feature Branch**: `002-invitation-email-integration`  
**Created**: April 1, 2026  
**Status**: Draft  
**Input**: User description: "Add the missing emailing part to the invitation system: capture the invitation ID after INSERT, install Resend as the email provider, implement sendInvitationEmail(), wire it into the inviteTeamMember action, and add invitation expiration."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Send Invitation Email (Priority: P1)

As a team owner, I want the system to send an actual email to the invitee when I submit the invitation form, so that the invited person receives a link to join my team without me having to manually share a URL.

**Why this priority**: This is the core missing functionality. Without it, the invitation feature is non-functional — records are saved to the database but invitees are never notified.

**Independent Test**: Can be fully tested by submitting the invite form with a valid email and verifying that Resend's API receives the request and the invited user receives an email containing a sign-up link with the correct `?inviteId` query parameter.

**Acceptance Scenarios**:

1. **Given** a team owner on the dashboard invite form, **When** they submit a valid email and role, **Then** an invitation email is sent to that address containing the team name, the assigned role, and a sign-up URL with `?inviteId={id}`.
2. **Given** a team owner submits the invite form, **When** the email send fails (e.g., invalid Resend API key), **Then** the invitation record is still saved in the database and the action returns a success message (email failure is non-blocking side effect).
3. **Given** a team owner submits the invite form, **When** the Resend service is unreachable, **Then** the error is logged to `console.error` and the user is not shown an error (graceful degradation per constitution IX).

---

### User Story 2 - Invitation Expiration (Priority: P2)

As a system administrator, I want invitations to expire after a defined period (7 days), so that stale invitations cannot be accepted indefinitely, improving security posture.

**Why this priority**: Important for security but not a blocker for basic email sending functionality. The system currently works without expiration — adding it hardens the feature.

**Independent Test**: Can be tested by creating an invitation, advancing time past 7 days (or manually setting `expires_at` to the past), and verifying the sign-up action rejects it with "Invalid or expired invitation."

**Acceptance Scenarios**:

1. **Given** an invitation was created 6 days ago, **When** the invitee signs up with the `?inviteId`, **Then** the invitation is accepted and the user joins the team.
2. **Given** an invitation was created 8 days ago, **When** the invitee signs up with the `?inviteId`, **Then** the sign-up action rejects with "Invalid or expired invitation."
3. **Given** an invitation is created, **When** checking the `invitations` table, **Then** the `expires_at` column is set to 7 days from `invited_at`.

---

### Edge Cases

- What happens when `RESEND_API_KEY` is not set in `.env`? → The email send gracefully fails with a `console.error` log; the invitation DB record is still created.
- What happens if the same email is invited after a previous invitation expired? → A new pending invitation is created (the expired one has status `pending` but is outside the `expires_at` window; the duplicate check should only consider non-expired pending invitations).
- What happens if the Resend daily sending limit is exceeded? → Same graceful degradation as any send failure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST capture the inserted invitation's `id` using `.returning()` after the database INSERT.
- **FR-002**: System MUST use the Resend SDK (`resend` npm package) to send invitation emails.
- **FR-003**: System MUST send an HTML email containing: team name, assigned role, and a sign-up URL with `?inviteId={id}` parameter.
- **FR-004**: System MUST treat email sending as a non-blocking side effect — failures MUST be caught, logged via `console.error`, and MUST NOT cause the action to return an error.
- **FR-005**: System MUST add an `expires_at` column to the `invitations` table, defaulting to 7 days from creation.
- **FR-006**: System MUST check `expires_at` during sign-up invitation validation — reject expired invitations.
- **FR-007**: System MUST update the duplicate invitation check to exclude expired invitations (only block on non-expired pending invitations).
- **FR-008**: System MUST store the `RESEND_API_KEY` in `.env` and the `RESEND_FROM_EMAIL` sender address.

### Clarifications from SpecReview
- **FR-003**: The email template will use a bare-bones, plain HTML string for simplicity.
- **FR-006**: Expired invitation records will be kept in the database indefinitely for audit purposes upon failed sign-up attempts.
- **FR-008 (Update)**: If `RESEND_FROM_EMAIL` is missing during runtime, the system MUST throw an error and fail the email send.
- **Edge Case (Duplicate Invitations)**: If a team owner invites the same email address multiple times while previous invitations are expired, the system will create the new invitation and leave the expired ones in the database.

### Key Entities

- **Invitation**: Existing entity. Gains a new `expires_at` column (`timestamp`, NOT NULL, default `NOW() + INTERVAL '7 days'`).
- **Email Service**: New utility module (`lib/email/index.ts`) encapsulating Resend SDK initialization and the `sendInvitationEmail()` function.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Submitting the invite form with a valid email triggers a Resend API call and the invitee receives the email within 60 seconds.
- **SC-002**: The invitation email contains a clickable sign-up URL with the correct `?inviteId` parameter that resolves to the sign-up page.
- **SC-003**: Expired invitations (older than 7 days) are rejected during sign-up with "Invalid or expired invitation."
- **SC-004**: Email sending failures do not break the invite flow — the DB record is saved and the user sees "Invitation sent successfully."

## Assumptions

- The `RESEND_API_KEY` will be obtained by the team and added to `.env` before deployment.
- A verified sender domain or Resend's default test sender will be used during development.
- The `BASE_URL` environment variable (already defined in constitution) provides the application's public URL for constructing sign-up links.
- The project uses `dotenv` for environment variable loading (per constitution).
- No email template engine (e.g., React Email) is needed for v1 — a simple HTML string suffices.
