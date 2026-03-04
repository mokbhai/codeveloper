# Roadmap: Changelog Generation

**Priority:** Low
**Estimated Effort:** Low
**Dependencies:** Core pipeline complete

---

## Overview

Automatically generate release notes and changelogs from completed tasks with categorized changes and links to commits/PRs.

---

## Features

| Feature | Description |
|---------|-------------|
| **Auto Generation** | Create changelog from completed tasks |
| **Categorization** | Group changes: features, fixes, improvements |
| **Multiple Formats** | Markdown, HTML output |
| **Commit Links** | Reference relevant commits |
| **Version Tagging** | Associate with version numbers |

---

## Technical Requirements

### Backend

```
apps/backend/src/features/changelog/
├── changelog.module.ts
├── changelog.controller.ts
├── changelog.service.ts
├── generator/
│   └── changelog.agent.ts
└── templates/
    ├── markdown.ts
    └── html.ts
```

### Database Schema

```prisma
model Changelog {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  version     String
  releasedAt  DateTime @default(now())

  content     String   @db.Text
  format      String   @default("markdown")

  tasks       ChangelogTask[]
  createdAt   DateTime @default(now())
}

model ChangelogTask {
  id          String   @id @default(cuid())
  changelogId String
  changelog   Changelog @relation(fields: [changelogId], references: [id])
  taskId      String
  category    String   // feature, fix, improvement, breaking
}
```

---

## Generation Flow

```
1. User selects completed tasks for release
2. System categorizes each task
3. Agent generates human-readable descriptions
4. Template formats the changelog
5. User reviews and edits
6. Changelog saved/exported
```

---

## Output Example

```markdown
## v1.2.0 (2026-03-04)

### Features
- Add user authentication with OAuth support (#123)
- Implement dark mode theme (#125)

### Fixes
- Fix login timeout on slow connections (#124)
- Resolve database connection pooling issue (#126)

### Improvements
- Improve query performance by 40% (#127)
- Update dependencies to latest versions (#128)

### Breaking Changes
- API endpoint `/auth/login` deprecated, use `/auth/oauth` (#123)
```

---

## Success Criteria

- [ ] Changelog generated from tasks
- [ ] Categories correctly assigned
- [ ] Markdown and HTML formats supported
- [ ] Commits and PRs linked
- [ ] User can edit before finalizing
