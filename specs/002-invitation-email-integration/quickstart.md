# Feature Setup: Invitation Email Integration

## Prerequisites

1. **Resend Account**: Create a free account at [resend.com](https://resend.com) and generate an API key.
2. **Domain Verification** (optional for dev): Verify a sending domain in Resend dashboard, or use the default test sender during development.

## Environment Setup

Add the following to your `.env` file:

```bash
# Email (Resend)
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

## Database Migration

After pulling this feature branch, apply the new migration:

```bash
npm run db:generate   # Generate migration for expires_at column
npm run db:migrate    # Apply migration
```

## Verification

1. **Email Sending**: Go to Dashboard → Invite Team Member → Enter an email → Submit.
   - Check Resend dashboard for the sent email.
   - Check the recipient's inbox for the invitation email.
   - Verify the email contains a sign-up link with `?inviteId={id}`.

2. **Invitation Acceptance**: Click the sign-up link in the email → Create an account → Verify the user joins the correct team with the assigned role.

3. **Expiration**: Create an invitation, then manually set `expires_at` to the past in the database. Attempt to sign up with that `inviteId` — it should be rejected.

```sql
-- Test expiration manually
UPDATE invitations SET expires_at = NOW() - INTERVAL '1 day' WHERE id = <invitation_id>;
```
