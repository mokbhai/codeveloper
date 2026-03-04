# Roadmap: GitHub/GitLab Integration

**Priority:** High
**Estimated Effort:** Medium
**Dependencies:** Core pipeline complete

---

## Overview

Enable users to connect their GitHub and GitLab accounts to import issues, create PRs/MRs, and leverage AI-powered code review.

---

## Features

### GitHub Integration

| Feature | Description |
|---------|-------------|
| **Issue Import** | Import GitHub issues as CoDeveloper tasks |
| **Issue Sync** | Two-way sync of task status with issue labels |
| **PR Creation** | Automatically create PRs when tasks complete |
| **PR Review** | AI-powered PR review with suggestions |
| **Bot Detection** | Skip reviewing bot commits to avoid redundant reviews |

### GitLab Integration

| Feature | Description |
|---------|-------------|
| **Issue Import** | Import GitLab issues (self-hosted supported) |
| **MR Creation** | Create merge requests from completed tasks |
| **MR Review** | AI-powered merge request review |
| **Internal Repos** | Support for internal/private repositories |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/integrations/
├── github/
│   ├── github.module.ts
│   ├── github.service.ts
│   ├── github.controller.ts
│   ├── github.oauth.ts
│   └── github.types.ts
├── gitlab/
│   ├── gitlab.module.ts
│   ├── gitlab.service.ts
│   ├── gitlab.controller.ts
│   ├── gitlab.oauth.ts
│   └── gitlab.types.ts
└── shared/
    └── issue.mapper.ts
```

### Database Schema

```prisma
model Integration {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  provider    String   // github, gitlab
  accessToken String   // Encrypted
  refreshToken String? // Encrypted
  expiresAt   DateTime?

  // Configuration
  syncIssues  Boolean  @default(true)
  autoPR      Boolean  @default(true)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model ImportedIssue {
  id              String   @id @default(cuid())
  taskId          String   @unique
  task            Task     @relation(fields: [taskId], references: [id])

  providerIssueId String   // GitHub/GitLab issue number
  provider        String
  repository      String
  url             String

  syncedAt        DateTime @default(now())
}
```

### API Endpoints

```
# GitHub
GET    /api/integrations/github/connect     # OAuth flow
POST   /api/integrations/github/callback    # OAuth callback
DELETE /api/integrations/github             # Disconnect
GET    /api/integrations/github/issues      # List importable issues
POST   /api/integrations/github/import      # Import issue as task

# GitLab
GET    /api/integrations/gitlab/connect     # OAuth flow
POST   /api/integrations/gitlab/callback    # OAuth callback
DELETE /api/integrations/gitlab             # Disconnect
GET    /api/integrations/gitlab/issues      # List importable issues
POST   /api/integrations/gitlab/import      # Import issue as task
```

---

## User Flow

```
1. User navigates to Project Settings > Integrations
2. User clicks "Connect GitHub" or "Connect GitLab"
3. OAuth flow completes
4. User sees list of open issues from connected repos
5. User clicks "Import as Task" on an issue
6. CoDeveloper creates task with issue context
7. Task flows through normal pipeline
8. On completion, PR/MR is created automatically
```

---

## Success Criteria

- [ ] GitHub OAuth flow working
- [ ] GitLab OAuth flow working (including self-hosted)
- [ ] Issues importable as tasks
- [ ] Task status synced with issue labels
- [ ] PRs/MRs created automatically on task completion
- [ ] AI-powered PR/MR review available
