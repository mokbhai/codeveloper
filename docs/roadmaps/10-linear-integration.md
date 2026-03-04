# Roadmap: Linear Integration

**Priority:** Low
**Estimated Effort:** Medium
**Dependencies:** Core pipeline complete

---

## Overview

Sync tasks with Linear for teams using Linear for project management. Keep status in sync between CoDeveloper and Linear.

---

## Features

| Feature | Description |
|---------|-------------|
| **Issue Sync** | Import Linear issues as tasks |
| **Status Sync** | Two-way status synchronization |
| **Commit Linking** | Link commits to Linear issues |
| **Team Visibility** | Team can track progress in Linear |
| **Priority Sync** | Sync priority between systems |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/integrations/linear/
├── linear.module.ts
├── linear.service.ts
├── linear.controller.ts
├── linear.client.ts
└── sync/
    ├── status.sync.ts
    └── priority.sync.ts
```

### Database Schema

```prisma
model LinearIntegration {
  id            String   @id @default(cuid())
  projectId     String
  project       Project  @relation(fields: [projectId], references: [id])

  apiKey        String   // Encrypted
  workspaceId   String
  teamId        String

  syncEnabled   Boolean  @default(true)
  lastSyncAt    DateTime?

  createdAt     DateTime @default(now())
}

model LinearIssueSync {
  id            String   @id @default(cuid())
  taskId        String   @unique
  task          Task     @relation(fields: [taskId], references: [id])

  linearIssueId String
  linearStatus  String
  linearPriority Int

  lastSyncedAt  DateTime @default(now())
}
```

---

## Sync Flow

```
1. Linear integration enabled
2. User imports Linear issue as task
3. Task created in CoDeveloper
4. Status mapping:
   - Backlog → Backlog
   - Todo → Backlog
   - In Progress → Coding
   - Done → Completed
5. On task stage change:
   - Update Linear issue status
6. On Linear issue change:
   - Update task status
```

---

## Status Mapping

| CoDeveloper | Linear |
|-------------|--------|
| BACKLOG | Backlog |
| PLANNING | In Progress |
| CODING | In Progress |
| REVIEW | In Review |
| HUMAN | In Review |
| COMPLETED | Done |
| ARCHIVED | Canceled |

---

## Success Criteria

- [ ] Linear API connected
- [ ] Issues importable as tasks
- [ ] Status synced bidirectionally
- [ ] Commits linked to issues
- [ ] Priority synced
