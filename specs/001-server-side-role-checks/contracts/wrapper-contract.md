## Interface Update

**Wrapper Function (`lib/auth/middleware.ts`)**
Any function protected implicitly by an Owner permission requirement should invoke a modified wrapper ensuring strict early exit. 

### Expected Output Payload on Denial
```typescript
{
  error: "You must be a team owner to perform this action."
}
```
