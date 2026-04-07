# Feature Specification: Remove Payment System

**Feature Branch**: `005-remove-payment-system`  
**Created**: 2026-04-07  
**Status**: Draft  
**Input**: User description: "i want to remove the payment systhelm"

## Clarifications

### Session 2026-04-07

- Q: Data Model - Should we delete the Stripe-related columns from the database (e.g., `stripe_customer_id`, `stripe_subscription_id`), or just leave them but unused in case of future auditing? → A: Drop all Stripe-related columns (e.g., `stripe_customer_id`, `stripe_subscription_id`) from the database.
- Q: Webhooks - Should we safely acknowledge abandoned Stripe webhooks or remove the webhook handling code entirely? → A: Remove the existing payment system (stripe) entirely from the project.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remove Payment Prompts and Barriers (Priority: P1)

As a user, I want to be able to access the core features of the system without encountering any payment barriers, paywalls, or requests for credit card information.

**Why this priority**: Removing the payment system fundamentally alters the user journey. The primary goal is to ensure users can seamlessly use the product without being blocked by legacy payment checks.

**Independent Test**: Can be fully tested by attempting to access previously premium or restricted features and confirming no payment UI or restriction is triggered.

**Acceptance Scenarios**:

1. **Given** a new or existing user account, **When** they navigate to a previously paid feature, **Then** they should access it successfully without payment prompts.
2. **Given** a new user signing up, **When** they complete registration, **Then** they should not be asked for billing details.

---

### User Story 2 - Remove Billing Management UI (Priority: P2)

As a user, I should not see any billing, subscription, or payment management settings in my account dashboard since they are no longer relevant.

**Why this priority**: Ensures a clean user interface and avoids user confusion regarding nonexistent subscriptions.

**Independent Test**: Can be fully tested by navigating through all account settings menus to verify the absence of "Billing", "Payment", or "Subscription" options.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they visit their settings dashboard, **Then** there should be no navigation links to a "Billing" or "Subscription" page.

### Edge Cases

- What happens to existing users who previously had active subscriptions? (Assume they seamlessly convert to free/unrestricted access).
- What happens if abandoned webhooks from the legacy payment provider (e.g., Stripe) hit the server? (They will natively 404 since the webhook endpoint will be removed completely).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST remove all payment gateways and checkout flows.
- **FR-002**: System MUST grant all active users full access to the platform's features without subscription checks.
- FR-003: System MUST remove all billing-related UI elements (e.g., "Upgrade" buttons, "Billing" settings tabs).
- FR-004: System MUST remove the Stripe SDK dependency and delete any webhook handling endpoints, letting legacy webhook payloads fail organically (e.g., responding with 404).

### Key Entities

- **User / Team / Account**: The entity that previously possessed a subscription status. The `stripe_customer_id`, `stripe_subscription_id`, or similar billing metadata columns MUST be dropped from the database schema entirely.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can access all features without entering payment information.
- **SC-002**: 0 payment-related errors occur during user onboarding or feature access.
- **SC-003**: All references to payments, subscriptions, and billing are removed from the user interface.

## Assumptions

- We are moving to a fully free, unrestricted, or ad-hoc access model.
- Existing subscriber data can be safely decoupled from the application logic (the actual cancellation of subscriptions was handled out-of-band via the payment provider).
