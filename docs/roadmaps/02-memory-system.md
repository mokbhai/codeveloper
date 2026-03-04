# Roadmap: Memory System (Graphiti)

**Priority:** Medium
**Estimated Effort:** High
**Dependencies:** Core pipeline complete

---

## Overview

Implement a knowledge graph-based memory system that retains insights across sessions, learns project-specific patterns, and provides contextual intelligence to agents.

---

## Features

| Feature | Description |
|---------|-------------|
| **Cross-Session Memory** | Insights persist across conversations |
| **Project Patterns** | Learn and remember code conventions |
| **Gotchas Database** | Store project-specific edge cases |
| **Semantic Search** | Query past solutions and decisions |
| **Memory Episodes** | Track learning over time |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/memory/
├── memory.module.ts
├── memory.service.ts
├── graphiti/
│   ├── graphiti.client.ts
│   ├── episode.manager.ts
│   └── search.service.ts
└── types.ts
```

### Database Schema

```prisma
model MemoryEpisode {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  // Episode content
  content     String   @db.Text
  source      String   // task, manual, insight
  sourceId    String?  // Related task/insight ID

  // Embedding
  embedding   String?  @db.Text // JSON array

  // Metadata
  importance  Float    @default(0.5)
  accessedAt  DateTime @default(now())

  createdAt   DateTime @default(now())
}

model MemoryQuery {
  id          String   @id @default(cuid())
  projectId   String
  query       String   @db.Text
  results     Json?
  createdAt   DateTime @default(now())
}
```

### Integration Points

1. **Spec Agent** - Query memory for similar past tasks
2. **Planner Agent** - Retrieve project patterns and conventions
3. **Coder Agent** - Access gotchas and edge cases
4. **QA Reviewer** - Reference past issues and solutions

---

## Graphiti Configuration

```typescript
interface GraphitiConfig {
  provider: 'openai' | 'anthropic' | 'local';
  embeddingModel: string;
  graphDatabase: 'neo4j' | 'embedded'; // Embedded for zero-setup
  indexOnStartup: boolean;
}
```

---

## User Flow

```
1. Memory system enabled in project settings
2. Agents query memory before execution
3. Relevant memories injected into context
4. New learnings stored after task completion
5. User can view/edit memories in settings
```

---

## Success Criteria

- [ ] Graphiti client integrated
- [ ] Memory episodes created from task completions
- [ ] Semantic search returns relevant context
- [ ] Agents use memory in decision-making
- [ ] Memory inspection UI available
