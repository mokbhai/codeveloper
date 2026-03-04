# CoDeveloper Roadmaps

This directory contains roadmap documents for future features planned for CoDeveloper.

## Roadmap Index

| # | Feature | Priority | Effort | Dependencies |
|---|---------|----------|--------|--------------|
| 01 | [GitHub/GitLab Integration](./01-github-gitlab-integration.md) | High | Medium | Core pipeline |
| 02 | [Memory System (Graphiti)](./02-memory-system.md) | Medium | High | Core pipeline |
| 03 | [Agent Terminals](./03-agent-terminals.md) | Medium | High | Core pipeline, WebSocket |
| 04 | [Insights - AI Codebase Chat](./04-insights.md) | Medium | Medium | Core pipeline |
| 05 | [Roadmap Generation](./05-roadmap-generation.md) | Low | Medium | Insights |
| 06 | [Ideation - Discover Improvements](./06-ideation.md) | Low | Medium | Insights |
| 07 | [Changelog Generation](./07-changelog-generation.md) | Low | Low | Core pipeline |
| 08 | [OAuth Authentication](./08-oauth-authentication.md) | Medium | Medium | Core pipeline |
| 09 | [Multi-Account Swapping](./09-multi-account-swapping.md) | Low | Medium | OAuth or API keys |
| 10 | [Linear Integration](./10-linear-integration.md) | Low | Medium | Core pipeline |

## Priority Definitions

- **High**: Essential for competitive feature parity
- **Medium**: Important for user experience
- **Low**: Nice-to-have, can be deferred

## Effort Definitions

- **Low**: 1-2 weeks
- **Medium**: 2-4 weeks
- **High**: 4+ weeks

## Implementation Phases

### Phase 1: Core MVP (Current)
- Task creation with Spec Agent
- Kanban board
- Multi-project support
- Agent pipeline (Planner → Coder → Review → QA)
- Git worktree isolation

### Phase 2: Integrations
- GitHub/GitLab integration
- OAuth authentication
- Linear integration

### Phase 3: Intelligence
- Memory system (Graphiti)
- Insights chat interface
- Ideation scanning

### Phase 4: Developer Experience
- Agent terminals
- Roadmap generation
- Changelog generation
- Multi-account swapping

## Contributing

When picking up a roadmap item:
1. Read the full roadmap document
2. Create implementation plan
3. Break into tasks/issues
4. Implement with tests
5. Update roadmap status
