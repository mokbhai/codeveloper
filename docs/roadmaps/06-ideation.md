# Roadmap: Ideation - Discover Improvements

**Priority:** Low
**Estimated Effort:** Medium
**Dependencies:** Insights feature

---

## Overview

Automatically discover potential improvements, performance bottlenecks, security vulnerabilities, and code quality issues in the codebase.

---

## Features

| Feature | Description |
|---------|-------------|
| **Improvement Suggestions** | AI-identified enhancement opportunities |
| **Performance Analysis** | Detect bottlenecks and slow patterns |
| **Security Scanning** | Find vulnerabilities and risks |
| **Code Quality** | Identify technical debt and smells |
| **Prioritized List** | Issues ranked by impact |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/ideation/
├── ideation.module.ts
├── ideation.controller.ts
├── ideation.service.ts
├── analyzers/
│   ├── performance.analyzer.ts
│   ├── security.analyzer.ts
│   ├── quality.analyzer.ts
│   └── improvement.analyzer.ts
└── ideation.agent.ts
```

### Database Schema

```prisma
model IdeationItem {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  category    String   // improvement, performance, security, quality
  title       String
  description String   @db.Text
  severity    String   // low, medium, high, critical
  impact      String   // low, medium, high
  effort      String   // low, medium, high

  files       Json?    // Affected files
  suggestion  String?  @db.Text

  status      String   @default("new") // new, acknowledged, task-created, dismissed
  taskId      String?  // If converted to task

  createdAt   DateTime @default(now())
}
```

---

## Analysis Flow

```
1. User triggers ideation scan
2. System runs multiple analyzers:
   a. Performance analyzer
   b. Security analyzer
   c. Quality analyzer
   d. Improvement analyzer
3. Results aggregated and deduplicated
4. Items prioritized by impact/severity
5. User reviews suggestions
6. User can convert items to tasks
```

---

## Success Criteria

- [ ] Performance issues detected
- [ ] Security vulnerabilities found
- [ ] Code quality issues identified
- [ ] Improvement suggestions generated
- [ ] Items convertible to tasks
