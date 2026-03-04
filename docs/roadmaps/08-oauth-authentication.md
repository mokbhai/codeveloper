# Roadmap: OAuth Authentication

**Priority:** Medium
**Estimated Effort:** Medium
**Dependencies:** Core pipeline complete

---

## Overview

Add OAuth support for Claude Pro/Max subscription authentication, allowing users to connect their existing Claude accounts instead of managing API keys.

---

## Features

| Feature | Description |
|---------|-------------|
| **Claude OAuth** | Connect Claude Pro/Max subscription |
| **Token Management** | Secure token storage and refresh |
| **Profile Switching** | Multiple Claude accounts |
| **Session Persistence** | Stay logged in across sessions |
| **API Key Fallback** | Use API keys when OAuth unavailable |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/auth/
├── auth.module.ts
├── auth.controller.ts
├── auth.service.ts
├── oauth/
│   ├── claude.oauth.ts
│   └── token.manager.ts
└── guards/
    └── auth.guard.ts
```

### Database Schema

```prisma
model OAuthProfile {
  id            String   @id @default(cuid())
  userId        String   @unique

  provider      String   // claude
  accessToken   String   // Encrypted
  refreshToken  String?  // Encrypted
  expiresAt     DateTime?

  profile       Json?    // User profile data

  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model AuthSession {
  id            String   @id @default(cuid())
  userId        String
  token         String   @unique
  expiresAt     DateTime
  createdAt     DateTime @default(now())
}
```

---

## OAuth Flow

```
1. User clicks "Connect Claude Account"
2. Redirect to Claude OAuth endpoint
3. User authorizes CoDeveloper
4. Callback receives authorization code
5. Exchange code for tokens
6. Store tokens securely
7. User can now use Claude subscription
```

---

## Token Refresh Strategy

```typescript
interface TokenManager {
  getValidToken(): Promise<string>;
  refreshToken(): Promise<void>;
  isTokenExpiring(): boolean;
}
```

---

## Success Criteria

- [ ] Claude OAuth flow working
- [ ] Tokens stored securely
- [ ] Automatic token refresh
- [ ] Multiple profiles supported
- [ ] Fallback to API keys
