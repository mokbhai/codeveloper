# Roadmap: Roadmap Generation

**Priority:** Low
**Estimated Effort:** Medium
**Dependencies:** Insights feature

---

## Overview

AI-assisted feature planning that generates strategic roadmaps with competitor analysis, audience targeting, and prioritized features.

---

## Features

| Feature | Description |
|---------|-------------|
| **Feature Discovery** | AI suggests features based on codebase |
| **Competitor Analysis** | Compare with similar products |
| **Audience Targeting** | Identify user segments |
| **Priority Scoring** | AI-ranked feature priorities |
| **Roadmap Visualization** | Timeline view of planned features |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/roadmap/
├── roadmap.module.ts
├── roadmap.controller.ts
├── roadmap.service.ts
├── generator/
│   └── roadmap.agent.ts
└── analysis/
    ├── competitor.analyzer.ts
    └── audience.analyzer.ts
```

### Database Schema

```prisma
model Roadmap {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  name        String
  description String?  @db.Text

  features    RoadmapFeature[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model RoadmapFeature {
  id          String   @id @default(cuid())
  roadmapId   String
  roadmap     Roadmap  @relation(fields: [roadmapId], references: [id])

  title       String
  description String?  @db.Text
  priority    Int
  quadrant    String   // existing, existing-new, new, new-new
  effort      String?  // low, medium, high
  impact      String?  // low, medium, high

  createdAt   DateTime @default(now())
}
```

---

## Generation Flow

```
1. User requests roadmap generation
2. System analyzes codebase
3. Agent identifies potential features
4. Optional: Web search for competitor analysis
5. Features prioritized by impact/effort
6. User reviews and adjusts roadmap
7. Roadmap saved and shareable
```

---

## Success Criteria

- [ ] Features discovered from codebase
- [ ] Competitor analysis available
- [ ] Priority scoring working
- [ ] Roadmap visualization in UI
- [ ] Manual adjustment supported
