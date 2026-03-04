# CoDeveloper - Design Document

**Version:** 1.0.0
**Last Updated:** March 4, 2026
**Status:** Approved - Ready for Implementation

---

## Overview

CoDeveloper is an autonomous multi-agent coding framework that plans, builds, and validates software. Users describe a goal and AI agents autonomously handle planning, implementation, and QA validation.

**Core workflow:** User creates a task → Spec Agent refines it → User starts task → Planner Agent breaks it into subtasks → Coder Agent implements each subtask (with Review Agent verification) → QA reviewer validates → QA fixer resolves issues → User reviews and merges.

---

## Architecture Decision Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **Backend Framework** | NestJS | Feature-based modules, TypeScript native |
| **Agent Execution** | Separate Node.js workers | Offloads long-running agent tasks from API |
| **Frontend** | React + TanStack Query + Mantine + i18n | Modern stack with internationalization from day one |
| **Database** | SQLite + Prisma | Zero setup, type-safe ORM, file-based |
| **Real-time** | WebSocket | Bidirectional for Kanban updates and terminal streaming |
| **Queue** | BullMQ | Job queue for worker processes |
| **Project Model** | Multi-project with parallel execution | Users can work on multiple repos simultaneously |
| **Resource Limits** | Per-project concurrency | Each project gets N slots, balanced across all projects |
| **Isolation Mode** | Both (configurable) | Worktrees by default, direct mode optional |
| **Authentication** | API Keys only (MVP) | Anthropic API or compatible endpoints |
| **Agent Architecture** | SDK-driven | Claude Agent SDK handles subagent spawning |
| **API Style** | Hybrid REST | Resources for CRUD, actions for operations |
| **UI Library** | Mantine | Full component library with hooks, forms, dates |
| **Error Recovery** | Retry + Smart Recovery | Auto retry with backoff, then smart recovery, then notify |
| **Worktree Naming** | Slug-based | `codeveloper/{task-title-slug}` |
| **Merge Conflicts** | Semantic Auto-Merge | AI resolves conflicts by understanding code intent |
| **Testing** | Full Suite | Unit + Integration + E2E tests |
| **Backend Structure** | Feature-based | Each feature has module, service, controller |
| **Prompt Management** | File-based (.md) | Version controlled, easy to edit |
| **Logging** | Structured JSON | Correlation IDs, request tracing |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Kanban   │ │ Projects │ │ Settings │ │ Task     │           │
│  │ Board    │ │ Dashboard│ │          │ │ Detail   │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                 │
│  [Header: Project Selector - switch between projects]           │
└───────────────────────────┬─────────────────────────────────────┘
                            │ WebSocket + REST API
┌───────────────────────────▼─────────────────────────────────────┐
│                    Backend (NestJS)                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Projects │ │  Tasks   │ │ ApiKeys  │ │ WebSocket│           │
│  │ Module   │ │ Module   │ │ Module   │ │ Gateway  │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Agents   │ │Worktrees │ │  Queue   │ │  Prisma  │           │
│  │ Module   │ │ Module   │ │ Manager  │ │ (SQLite) │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
└───────────────────────────┬─────────────────────────────────────┘
                            │ Job Queue (BullMQ)
┌───────────────────────────▼─────────────────────────────────────┐
│                    Agent Workers                                 │
│  ┌──────────────────┐  ┌──────────────────┐                     │
│  │  Worker Process  │  │  Worker Process  │  ... (N workers)    │
│  │  ┌────────────┐  │  │  ┌────────────┐  │                     │
│  │  │Claude SDK  │  │  │  │Claude SDK  │  │                     │
│  │  │Agent Runner│  │  │  │Agent Runner│  │                     │
│  │  └────────────┘  │  │  └────────────┘  │                     │
│  └──────────────────┘  └──────────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    Git Repositories                              │
│  Project A (main + worktrees)  │  Project B (main + worktrees)  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
apps/
├── backend/
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── features/
│   │   │   ├── tasks/
│   │   │   │   ├── tasks.module.ts
│   │   │   │   ├── tasks.controller.ts
│   │   │   │   ├── tasks.service.ts
│   │   │   │   └── tasks.dto.ts
│   │   │   ├── projects/
│   │   │   │   ├── projects.module.ts
│   │   │   │   ├── projects.controller.ts
│   │   │   │   ├── projects.service.ts
│   │   │   │   └── projects.dto.ts
│   │   │   ├── agents/
│   │   │   │   ├── agents.module.ts
│   │   │   │   ├── agents.controller.ts
│   │   │   │   └── agents.service.ts
│   │   │   ├── worktrees/
│   │   │   │   ├── worktrees.module.ts
│   │   │   │   └── worktrees.service.ts
│   │   │   ├── pipelines/
│   │   │   │   ├── pipelines.module.ts
│   │   │   │   └── pipelines.service.ts
│   │   │   ├── api-keys/
│   │   │   │   ├── api-keys.module.ts
│   │   │   │   ├── api-keys.controller.ts
│   │   │   │   └── api-keys.service.ts
│   │   │   └── websocket/
│   │   │       ├── websocket.module.ts
│   │   │       └── websocket.gateway.ts
│   │   ├── core/
│   │   │   ├── prisma/
│   │   │   │   └── prisma.service.ts
│   │   │   ├── queue/
│   │   │   │   ├── queue.module.ts
│   │   │   │   └── queue.service.ts
│   │   │   ├── config/
│   │   │   │   └── config.ts
│   │   │   └── logging/
│   │   │       └── logger.ts
│   │   └── workers/
│   │       ├── worker.main.ts
│   │       └── agents/
│   │           ├── spec.agent.ts
│   │           ├── planner.agent.ts
│   │           ├── coder.agent.ts
│   │           ├── review.agent.ts
│   │           ├── qa-reviewer.agent.ts
│   │           └── qa-fixer.agent.ts
│   ├── prompts/
│   │   ├── spec-agent.md
│   │   ├── planner-agent.md
│   │   ├── coder-agent.md
│   │   ├── review-agent.md
│   │   ├── qa-reviewer.md
│   │   └── qa-fixer.md
│   ├── prisma/
│   │   └── schema.prisma
│   └── tests/
│       ├── unit/
│       ├── integration/
│       └── e2e/
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── pages/
│   │   │   ├── Kanban.tsx
│   │   │   ├── Projects.tsx
│   │   │   ├── TaskDetail.tsx
│   │   │   └── Settings.tsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   ├── kanban/
│   │   │   │   ├── KanbanBoard.tsx
│   │   │   │   ├── KanbanColumn.tsx
│   │   │   │   └── TaskCard.tsx
│   │   │   ├── tasks/
│   │   │   │   ├── TaskForm.tsx
│   │   │   │   ├── TaskDetail.tsx
│   │   │   │   └── SubtaskList.tsx
│   │   │   └── projects/
│   │   │       ├── ProjectSelector.tsx
│   │   │       └── ProjectForm.tsx
│   │   ├── services/
│   │   │   ├── api/
│   │   │   │   ├── projects.ts
│   │   │   │   ├── tasks.ts
│   │   │   │   └── api-keys.ts
│   │   │   └── websocket.ts
│   │   ├── hooks/
│   │   │   ├── useProjects.ts
│   │   │   ├── useTasks.ts
│   │   │   └── useWebSocket.ts
│   │   ├── i18n/
│   │   │   ├── index.ts
│   │   │   ├── en/
│   │   │   │   └── translation.json
│   │   │   └── fr/
│   │   │       └── translation.json
│   │   └── test/
│   │       ├── unit/
│   │       ├── integration/
│   │       └── e2e/
│   └── ...
│
└── shared/
    └── types/
        ├── task.ts
        ├── project.ts
        ├── agent.ts
        └── api.ts
```

---

## Data Model (Prisma Schema)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./codeveloper.db"
}

// Core entities

model Project {
  id          String   @id @default(cuid())
  name        String
  path        String   @unique
  gitUrl      String?
  isActive    Boolean  @default(false)
  concurrency Int      @default(2)

  tasks       Task[]
  settings    ProjectSettings?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Task {
  id          String      @id @default(cuid())
  projectId   String
  project     Project     @relation(fields: [projectId], references: [id])

  // User input
  title       String
  description String?     @db.Text

  // Kanban stage
  stage       TaskStage   @default(CREATING)

  // Execution settings
  isolation   IsolationMode @default(WORKTREE)
  branch      String?

  // Pipeline outputs (all in one place)
  spec        Json?       // { content, complexity, estimatedTokens, affectedFiles }
  plan        Json?       // { content, subtasks: [] }
  implementation Json?    // { status, output, files: [], completedAt }
  qaResult    Json?       // { passed, issues: [], summary }

  // Agent execution state
  agentStatus AgentStatus @default(IDLE)
  workerId    String?

  // Error recovery
  retryCount  Int         @default(0)
  lastError   String?

  priority    Int         @default(0)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

// Global settings

model GlobalSettings {
  id              String   @id @default("global")
  maxConcurrency  Int      @default(8)
  defaultProvider String?
}

model ApiKey {
  id          String   @id @default(cuid())
  name        String
  provider    String            // anthropic, openai-compatible
  endpoint    String?           // Custom endpoint URL
  key         String            // Encrypted API key
  isActive    Boolean  @default(true)
  isDefault   Boolean  @default(false)
  createdAt   DateTime @default(now())
}

model ProjectSettings {
  id              String   @id @default(cuid())
  projectId       String   @unique
  project         Project  @relation(fields: [projectId], references: [id])
  defaultIsolation IsolationMode @default(WORKTREE)
  autoMerge       Boolean  @default(false)
  qaEnabled       Boolean  @default(true)
  createdAt       DateTime @default(now())
}

// Enums

enum TaskStage {
  CREATING    // Spec Agent running
  BACKLOG     // Spec done, ready to start
  PLANNING    // Planner Agent running
  CODING      // Subtask execution
  REVIEW      // QA validation
  HUMAN       // User review
  COMPLETED   // Merged
  ARCHIVED    // Cancelled/archived
}

enum IsolationMode {
  WORKTREE
  DIRECT
}

enum AgentStatus {
  IDLE
  QUEUED
  RUNNING
  COMPLETED
  FAILED
  PAUSED
}
```

---

## Agent Pipeline Workflow

### Task Lifecycle

```
  ┌─────────────────────────────────────────────────────────────────────────┐
  │                                                                         │
  │   User creates task (basic title + description)                         │
  │            │                                                            │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │   Spec Agent    │  ◀── Runs IMMEDIATELY on task creation            │
  │   │   (automatic)   │                                                   │
  │   └────────┬────────┘                                                   │
  │            │                                                            │
  │            ▼                                                            │
  │   Task updated with:                                                    │
  │   - Refined title/description                                           │
  │   - Complexity assessment                                                │
  │   - Affected files identified                                           │
  │   - Estimated tokens                                                    │
  │            │                                                            │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │    BACKLOG      │  ◀── Task sits here, well-formed                  │
  │   └────────┬────────┘                                                   │
  │            │                                                            │
  │            │  User clicks "Start"                                       │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │    PLANNING     │  ◀── Planner Agent creates subtasks               │
  │   └────────┬────────┘                                                   │
  │            │                                                            │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │     CODING      │  ◀── Subtask execution (parallel, fresh context)  │
  │   └────────┬────────┘                                                   │
  │            │                                                            │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │     REVIEW      │  ◀── QA Reviewer + QA Fixer                       │
  │   └────────┬────────┘                                                   │
  │            │                                                            │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │     HUMAN       │  ◀── User reviews and merges                      │
  │   └────────┬────────┘                                                   │
  │            │                                                            │
  │            ▼                                                            │
  │   ┌─────────────────┐                                                   │
  │   │   COMPLETED /   │                                                   │
  │   │    ARCHIVED     │                                                   │
  │   └─────────────────┘                                                   │
  │                                                                         │
  └─────────────────────────────────────────────────────────────────────────┘
```

### Stage Definitions

| Stage | Trigger | What Happens |
|-------|---------|--------------|
| **CREATING** | User creates task | Spec Agent runs automatically |
| **BACKLOG** | Spec Agent completes | Task sits with refined spec, ready to start |
| **PLANNING** | User clicks "Start" | Planner Agent creates subtasks |
| **CODING** | Plan complete | Subtasks execute in parallel with Review loop |
| **REVIEW** | All subtasks done | QA Reviewer validates, QA Fixer addresses issues |
| **HUMAN** | QA passed | User reviews changes and merges |
| **COMPLETED** | User merges | Task done |
| **ARCHIVED** | User cancels | Task archived without merge |

### Agent Responsibilities

| Agent | Stage | Input | Output | Purpose |
|-------|-------|-------|--------|---------|
| **Spec Agent** | CREATING | task.title, task.description, project context | `{ content, complexity, estimatedTokens, affectedFiles }` | Refine task, assess complexity, identify files |
| **Planner Agent** | PLANNING | task.spec, codebase context | `{ content, subtasks: [] }` | Create ordered subtasks with dependencies |
| **Coder Agent** | CODING (per subtask) | subtask, focused context | Code changes, commits | Implement specific subtask |
| **Review Agent** | CODING (per subtask) | subtask, implementation | `{ passed, issues: [] }` | Verify subtask completion |
| **QA Reviewer** | REVIEW | Full implementation, acceptance criteria | `{ passed, issues: [], summary }` | Overall task validation |
| **QA Fixer** | REVIEW (loop) | QA issues | Fixed implementation | Address QA issues |

### Subtask Execution (CODING Stage)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│              SUBTASK EXECUTION WITH PARALLELIZATION                         │
│                                                                             │
│   Each subtask gets FRESH context. Independent subtasks run in PARALLEL.    │
└─────────────────────────────────────────────────────────────────────────────┘

  Example: 6 subtasks with dependencies

  ┌─────────────────────────────────────────────────────────────────────────┐
  │                                                                         │
  │   Subtask 1 ──────────┐                                                 │
  │   (no deps)           │                                                 │
  │                       ▼                                                 │
  │   Subtask 2 ────▶ Subtask 4 ────▶ Subtask 6                            │
  │   (dep: 1)       (dep: 2,3)       (dep: 4,5)                           │
  │                       ▲               ▲                                 │
  │   Subtask 3 ──────────┘               │                                 │
  │   (no deps)                           │                                 │
  │                                       │                                 │
  │   Subtask 5 ──────────────────────────┘                                 │
  │   (dep: 3)                                                              │
  │                                                                         │
  └─────────────────────────────────────────────────────────────────────────┘

  Execution Timeline:
  ─────────────────────────────────────────────────────────────────────────▶

  Batch 1 (parallel):    [Subtask 1]    [Subtask 3]
                              │              │
                              ▼              ▼
  Batch 2 (parallel):    [Subtask 2]    [Subtask 5]
                              │              │
                              └──────┬───────┘
                                     ▼
  Batch 3:                      [Subtask 4]
                                     │
                                     ▼
  Batch 4:                      [Subtask 6]
```

### Per-Subtask Execution Flow

```
For each subtask (fresh context each time):

  1. Build Subtask Context
     - Relevant files for THIS subtask only
     - Dependencies' outputs (if any)
     - Project conventions

  2. Run Coder Agent
     - Fresh Claude SDK instance
     - Focused context injection
     - Implement subtask

  3. Run Review Agent
     - Verify implementation
     - Check acceptance criteria

        ┌──────────────┐
        │   Passed?    │
        └──────┬───────┘
               │
        ┌──────┴──────┐
        │             │
       YES           NO
        │             │
        ▼             ▼
   Mark done      Update issues
                   │
                   ▼
              Retry Coder
              (max 3 retries)
                   │
                   └──▶ Review Agent ◀──┘
```

### Subtask Data Model

```typescript
interface Subtask {
  id: string;
  title: string;
  description: string;

  // Dependencies for parallel execution
  dependencies: string[];        // IDs of subtasks that must complete first
  blockedBy: string[];           // Calculated: which subtasks are blocking this

  // Execution state
  status: 'pending' | 'queued' | 'running' | 'reviewing' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;            // Default: 3

  // Context
  files: string[];               // Files relevant to this subtask
  contextScope: 'focused' | 'full';

  // Verification
  verification: string;          // How to verify completion
  acceptanceCriteria: string[];  // What Review Agent checks

  // Outputs
  issues: SubtaskIssue[];
  implementation: {
    filesChanged: string[];
    commits: string[];
    completedAt?: string;
  };
}
```

### Key Distinction: Review Agent vs QA Reviewer

| Aspect | Review Agent | QA Reviewer |
|--------|--------------|-------------|
| **Scope** | Single subtask | Entire task |
| **When** | During CODING stage | During REVIEW stage |
| **Purpose** | Verify subtask completion | Validate overall quality |
| **Checks** | Did the code change work as intended? | Tests pass? Security? Code quality? |
| **Fix loop** | Coder Agent | QA Fixer Agent |

---

## API Endpoints

### Projects

```
GET    /api/projects                    # List all projects
POST   /api/projects                    # Add project
GET    /api/projects/:id                # Get project details
DELETE /api/projects/:id                # Remove project
PATCH  /api/projects/:id                # Update project settings
```

### Tasks

```
GET    /api/projects/:projectId/tasks   # List tasks for project
POST   /api/tasks                       # Create task (triggers Spec Agent)
GET    /api/tasks/:id                   # Get task details
PATCH  /api/tasks/:id                   # Update task
DELETE /api/tasks/:id                   # Delete task
POST   /api/tasks/:id/start             # Start task (triggers Planner)
POST   /api/tasks/:id/pause             # Pause task
POST   /api/tasks/:id/resume            # Resume task
POST   /api/tasks/:id/merge             # Merge worktree to main
POST   /api/tasks/:id/archive           # Archive without merge
```

### API Keys

```
GET    /api/api-keys                    # List all API keys
POST   /api/api-keys                    # Add API key
DELETE /api/api-keys/:id                # Remove API key
PATCH  /api/api-keys/:id                # Update API key (set default)
```

### Settings

```
GET    /api/settings                    # Get global settings
PATCH  /api/settings                    # Update global settings
```

### WebSocket

```
WS     /ws                              # Real-time updates

Events:
  - task:created
  - task:updated
  - task:stage-changed
  - task:progress
  - project:added
  - project:removed
```

---

## Error Recovery Strategy

```
Failure
    │
    ▼
┌─────────────────────────────────────┐
│  Automatic Retry (exponential backoff) │
│  - 3 retries with increasing delay  │
└──────────────────┬──────────────────┘
                   │
                   │ Still failing?
                   ▼
┌─────────────────────────────────────┐
│  Smart Recovery                      │
│  - Rollback subtask                  │
│  - Try alternative approach          │
│  - Adjust context/prompts            │
└──────────────────┬──────────────────┘
                   │
                   │ Still failing?
                   ▼
┌─────────────────────────────────────┐
│  Pause + Notify User                 │
│  - Task moved to PAUSED state        │
│  - User can: retry, skip, cancel     │
└─────────────────────────────────────┘
```

---

## Git Worktree Management

### Naming Convention

```
codeveloper/{task-title-slug}

Examples:
- codeveloper/add-user-authentication
- codeveloper/fix-login-timeout-error
- codeveloper/improve-database-query-performance
```

### Worktree Lifecycle

```
1. Task starts (CODING stage)
   └── Create worktree: git worktree add .codeveloper/add-user-auth -b codeveloper/add-user-auth

2. Implementation in progress
   └── All changes happen in worktree

3. Task completes (HUMAN stage)
   └── Ready for merge

4. User merges
   └── Semantic merge with conflict resolution
   └── Remove worktree: git worktree remove .codeveloper/add-user-auth
```

### Semantic Merge Flow

```
1. Fetch latest main
2. Attempt standard merge
3. If conflicts:
   ├── AI analyzes conflict context
   ├── Generates resolution suggestions
   ├── Applies semantic merge
   └── User reviews before final commit
4. Merge complete
```

---

## Test Strategy

| Type | Scope | Tools | Coverage Target |
|------|-------|-------|-----------------|
| **Unit** | Services, utilities, agents | Jest | 80%+ |
| **Integration** | API endpoints, database | Supertest + Jest | 70%+ |
| **E2E** | Full user flows | Playwright | Critical paths |

### Test Categories

**Unit Tests:**
- Agent prompt rendering
- Subtask dependency resolution
- Context building logic
- Error recovery logic

**Integration Tests:**
- Task CRUD operations
- Pipeline execution flow
- WebSocket events
- Queue job processing

**E2E Tests:**
- User creates task → sees spec
- User starts task → sees progress
- User merges task → sees completion
- Multi-project parallel execution

---

## Logging Strategy

### Structured Log Format

```json
{
  "timestamp": "2026-03-04T10:30:00.000Z",
  "level": "info",
  "message": "Task started",
  "correlationId": "abc-123-def",
  "context": {
    "taskId": "task-001",
    "projectId": "proj-001",
    "stage": "CODING",
    "subtaskId": "sub-003"
  }
}
```

### Log Levels

| Level | Usage |
|-------|-------|
| **debug** | Development, detailed agent outputs |
| **info** | Task lifecycle events, stage changes |
| **warn** | Retries, recoverable errors |
| **error** | Failures, user notifications |

---

## Frontend Components

### Header
- Project selector dropdown
- Add new project button
- Settings link
- Current user context

### Kanban Board
- Columns: CREATING, BACKLOG, PLANNING, CODING, REVIEW, HUMAN, COMPLETED, ARCHIVED
- Drag and drop support
- Real-time updates via WebSocket
- Task cards showing:
  - Title
  - Complexity badge
  - Current stage
  - Progress (for CODING: X/Y subtasks)

### Task Detail View
- Full spec display
- Subtask list with status and dependencies
- Implementation logs
- QA results
- Action buttons (Start, Pause, Merge, Archive)

### Project Dashboard
- List of projects
- Add/Remove projects
- Project settings (concurrency, isolation mode)
- Active tasks per project

---

## Roadmap

See `docs/roadmaps/` for detailed plans on future features:

1. **GitHub/GitLab Integration** - Issue import, PR/MR creation and review
2. **Memory System** - Graphiti-based knowledge graph
3. **Agent Terminals** - Up to 12 parallel AI-powered terminals
4. **Insights** - AI chat for codebase exploration
5. **Roadmap Generation** - AI-assisted feature planning
6. **Ideation** - Discover improvements and issues
7. **Changelog Generation** - Release notes from tasks
8. **OAuth Authentication** - Claude Pro/Max subscription
9. **Multi-Account Swapping** - Auto-switch on rate limits

---

## References

- [Claude Agent SDK Docs](https://docs.anthropic.com/claude-agent-sdk)
- [NestJS Documentation](https://docs.nestjs.com)
- [Mantine Documentation](https://mantine.dev)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Auto Claude PRD](./roadmaps/auto-claude-prd.md) - Competitor reference
