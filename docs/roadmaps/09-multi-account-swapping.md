# Roadmap: Multi-Account Swapping

**Priority:** Low
**Estimated Effort:** Medium
**Dependencies:** OAuth Authentication or multiple API keys

---

## Overview

Automatically switch between Claude accounts when rate limits are hit, ensuring uninterrupted workflow.

---

## Features

| Feature | Description |
|---------|-------------|
| **Rate Limit Detection** | Detect when rate limit is hit |
| **Auto Switch** | Automatically switch to available account |
| **Account Pool** | Register multiple accounts |
| **Load Balancing** | Distribute load across accounts |
| **Status Dashboard** | View account usage and limits |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/accounts/
├── accounts.module.ts
├── accounts.controller.ts
├── accounts.service.ts
├── swapping/
│   ├── rate-limiter.ts
│   ├── account.pool.ts
│   └── swap.manager.ts
└── monitoring/
    └── usage.tracker.ts
```

### Database Schema

```prisma
model AccountPool {
  id            String   @id @default(cuid())

  // Either OAuth or API key
  oauthProfileId String?
  apiKeyId      String?

  // Status
  status        String   @default("active") // active, rate-limited, error
  lastUsed      DateTime?
  requestCount  Int      @default(0)
  limitResetAt  DateTime?

  // Priority
  priority      Int      @default(0)
  isDefault     Boolean  @default(false)

  createdAt     DateTime @default(now())
}

model AccountUsage {
  id            String   @id @default(cuid())
  accountId     String
  date          DateTime @default(now())

  requestCount  Int      @default(0)
  tokenCount    Int      @default(0)
  errorCount    Int      @default(0)
}
```

---

## Swap Flow

```
1. Request sent to Claude API
2. Rate limit error received (429)
3. Swap manager activated:
   a. Mark current account as rate-limited
   b. Find available account in pool
   c. Switch to new account
   d. Retry request
4. If no accounts available:
   a. Queue request
   b. Wait for limit reset
   c. Retry when available
5. User notified of swap
```

---

## Rate Limit Tracking

```typescript
interface RateLimitStatus {
  accountId: string;
  limit: number;
  remaining: number;
  resetAt: Date;
  isLimited: boolean;
}
```

---

## Success Criteria

- [ ] Rate limits detected correctly
- [ ] Auto-swap to available account
- [ ] Multiple accounts in pool
- [ ] Usage tracking per account
- [ ] User notified of swaps
