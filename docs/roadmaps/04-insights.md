# Roadmap: Insights - AI Codebase Chat

**Priority:** Medium
**Estimated Effort:** Medium
**Dependencies:** Core pipeline complete

---

## Overview

Provide an AI chat interface for exploring and understanding the codebase. Users can ask questions about code structure, patterns, and get intelligent answers.

---

## Features

| Feature | Description |
|---------|-------------|
| **Natural Language Queries** | Ask questions in plain English |
| **Semantic Search** | Search code by meaning, not keywords |
| **Pattern Discovery** | Identify code patterns and conventions |
| **Memory Integration** | Reference past learnings |
| **Code Navigation** | Jump to relevant files from answers |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/insights/
├── insights.module.ts
├── insights.controller.ts
├── insights.service.ts
├── search/
│   ├── semantic.search.ts
│   └── code.indexer.ts
└── chat/
    └── insights.agent.ts
```

### API Endpoints

```
POST   /api/insights/search     # Semantic code search
POST   /api/insights/chat       # Chat with codebase
GET    /api/insights/index      # Get indexing status
POST   /api/insights/reindex    # Trigger reindex
```

---

## Chat Flow

```
1. User opens Insights panel
2. User types question: "How does authentication work?"
3. System:
   a. Semantic search for relevant code
   b. Query memory for context
   c. Build context for insights agent
   d. Generate response with code references
4. User sees answer with clickable file links
5. User can ask follow-up questions
```

---

## Indexing Strategy

```typescript
interface CodeIndex {
  files: IndexedFile[];
  embeddings: Map<string, number[]>;
  lastIndexed: Date;
  indexHash: string; // Detect changes
}

interface IndexedFile {
  path: string;
  content: string;
  chunks: CodeChunk[];
  symbols: string[];
}
```

---

## Success Criteria

- [ ] Semantic search returns relevant results
- [ ] Chat interface answers codebase questions
- [ ] Code references are clickable
- [ ] Memory integration enhances answers
- [ ] Indexing runs incrementally
