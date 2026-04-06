# Feature Specification: OTP System

**Feature Branch**: `003-otp-system`  
**Created**: April 2, 2026  
**Status**: Implemented  
**Input**: User description: "create the otp"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Email Verification (Priority: P1)

As a new user, I want to receive a 6-digit code via email after signing up, so that I can verify my email address before accessing the dashboard.

**Why this priority**: Essential for security and ensuring valid user communication.

**Independent Test**: Can be tested by completing the sign-up form and verifying the OTP received in the email.

**Acceptance Scenarios**:
1. **Given** a new user signs up, **When** they submit the form, **Then** an OTP is sent to their email.
2. **Given** an OTP has been sent, **When** the user enters the correct 6-digit code, **Then** their account is marked as verified.

---

### User Story 2 - Rate-Limited Resend (Priority: P2)

As a system operator, I want to enforce a **3-minute cooldown** between OTP requests for the same email, so that users cannot spam the email service or generate excessive verification codes.

**Why this priority**: Prevents abuse of the email service and protects against cost overruns on the Resend API.

**Independent Test**: Request an OTP, then immediately request another — the second request should be rejected with a cooldown message.

**Acceptance Scenarios**:
1. **Given** an OTP was sent to `user@example.com` 1 minute ago, **When** the user requests a new code, **Then** the system returns an error: "Please wait before requesting a new code."
2. **Given** an OTP was sent to `user@example.com` 4 minutes ago, **When** the user requests a new code, **Then** a new OTP is generated, the old one is invalidated, and the new code is sent.

---

### User Story 3 - Security & Expiration (Priority: P2)

As a security-conscious system, I want OTPs to expire after 15 minutes, so that the risk of brute-force or unauthorized use is minimized.

**Why this priority**: Critical for maintaining the security of the authentication flow.

**Independent Test**: Generate an OTP and wait 16 minutes before attempting to verify it.

**Acceptance Scenarios**:
1. **Given** an OTP was generated 16 minutes ago, **When** the user enters the code, **Then** an "Expired" error is returned.

---

## Edge Cases

- **Multiple requests**: If a user requests a new OTP while one is still active, the old one should be invalidated.
- **Cooldown abuse**: If a user requests a new OTP within 3 minutes of the last one, the request is rejected with a "Please wait" message.
- **Incorrect attempts**: Limit the number of failed attempts to prevent brute-forcing the 6-digit code.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST generate a random 6-digit numeric OTP.
- **FR-002**: System MUST send the OTP using the `resend` service.
- **FR-003**: System MUST provide a dedicated UI for entering the OTP.
- **FR-004**: System MUST store the OTP securely with an expiration timestamp.
- **FR-005**: System MUST block dashboard access for unverified users (if configured).
- **FR-006**: System MUST enforce a **3-minute cooldown** between OTP requests for the same email address.

### Key Entities

- **OTP**: Represents a single verification token. Attributes: code, recipient email, type, expiry, usage status.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users receive the OTP email within 30 seconds of request.
- **SC-002**: 100% of expired OTPs are rejected.
- **SC-003**: Successful verification updates the user's `emailVerifiedAt` field.

## Assumptions

- Uses the existing `lib/email` infrastructure.
- Uses Drizzle ORM for data persistence.
- Assumes a valid `RESEND_API_KEY` is present.
