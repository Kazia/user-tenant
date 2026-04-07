# Data Model: User Tenant Migration

## Revisions to existing entities

### `users`
Retains the current fields (id, name, email, passwordHash, role, createdAt, updatedAt, deletedAt).

### `teams`
**TO BE DELETED**

### `teamMembers`
**TO BE DELETED**

### `invitations`
**TO BE DELETED**

### `activityLogs`
- **CURRENT RELATION:** `teamId`
- **NEW RELATION:** `userId` referencing `users.id`.
- Removed `teamId` entirely.
