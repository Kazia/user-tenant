# Email Service Contract

## Module: `lib/email/index.ts`

### `sendInvitationEmail()`

**Purpose**: Send an HTML invitation email to a prospective team member.

**Signature**:
```typescript
export async function sendInvitationEmail(
  to: string,
  teamName: string,
  role: string,
  inviteId: number
): Promise<void>
```

**Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `to` | `string` | Recipient email address (validated upstream by Zod) |
| `teamName` | `string` | Name of the inviting team (for email subject/body) |
| `role` | `string` | Assigned role (`'member'` or `'owner'`) |
| `inviteId` | `number` | The invitation record ID to embed in the sign-up URL |

**Returns**: `Promise<void>` — resolves on success, throws on Resend API error.

**Error Handling**: The caller (`inviteTeamMember` action) MUST wrap calls in try/catch and log failures via `console.error`. Failures MUST NOT propagate to the user.

**Email Content**:
- **From**: `process.env.RESEND_FROM_EMAIL` (fallback: `'noreply@example.com'`)
- **To**: `to` parameter
- **Subject**: `"You're invited to join {teamName} on Ligue Connect"`
- **Body**: HTML containing team name, role, and a CTA link: `{BASE_URL}/sign-up?inviteId={inviteId}`

**Environment Dependencies**:

| Variable | Required | Description |
|----------|----------|-------------|
| `RESEND_API_KEY` | Yes | Resend API authentication key |
| `RESEND_FROM_EMAIL` | No | Verified sender address (defaults to `noreply@example.com`) |
| `BASE_URL` | Yes | Application public URL (already in constitution) |
