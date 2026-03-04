# Roadmap: Agent Terminals

**Priority:** Medium
**Estimated Effort:** High
**Dependencies:** Core pipeline complete, WebSocket infrastructure

---

## Overview

Provide up to 12 parallel AI-powered terminals with one-click task context injection. Users can spawn multiple agent sessions for parallel work.

---

## Features

| Feature | Description |
|---------|-------------|
| **Parallel Terminals** | Up to 12 concurrent terminal sessions |
| **Context Injection** | One-click task context into terminal |
| **Real-time I/O** | WebSocket-based terminal streaming |
| **PTY Management** | Full pseudo-terminal support |
| **History Persistence** | Terminal history saved across sessions |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/terminals/
├── terminals.module.ts
├── terminals.controller.ts
├── terminals.service.ts
├── pty/
│   ├── pty.manager.ts
│   ├── pty.process.ts
│   └── pty.buffer.ts
└── websocket/
    └── terminal.gateway.ts
```

### Database Schema

```prisma
model TerminalSession {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  // State
  status      String   // starting, connected, disconnected
  cwd         String

  // Task context
  taskId      String?
  contextInjected Boolean @default(false)

  // Display
  cols        Int      @default(80)
  rows        Int      @default(24)

  createdAt   DateTime @default(now())
  lastActivity DateTime @default(now())
}

model TerminalHistory {
  id          String   @id @default(cuid())
  sessionId   String
  output      String   @db.Text
  createdAt   DateTime @default(now())
}
```

### Frontend

```typescript
// xterm.js integration with WebGL rendering
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebglAddon } from 'xterm-addon-webgl';
```

---

## API Endpoints

```
POST   /api/terminals                    # Create terminal session
GET    /api/terminals                    # List active sessions
DELETE /api/terminals/:id                # Terminate session
POST   /api/terminals/:id/resize         # Resize terminal
POST   /api/terminals/:id/inject-context # Inject task context

WS     /ws/terminals/:id                 # Terminal I/O stream
```

---

## User Flow

```
1. User opens Terminals tab
2. User clicks "New Terminal"
3. Terminal session created, WebSocket connected
4. User can type commands directly
5. User clicks "Inject Context" to add task context
6. Agent runs with full task knowledge
7. Multiple terminals can run in parallel
```

---

## Success Criteria

- [ ] PTY-based terminal sessions working
- [ ] WebSocket streaming for I/O
- [ ] xterm.js frontend with WebGL
- [ ] Up to 12 parallel sessions
- [ ] Task context injection working
- [ ] History persisted and searchable
