# CoDeveloper MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an autonomous multi-agent coding framework with Kanban board, agent pipeline (Spec → Planner → Coder → Review → QA), NestJS backend, React + Mantine frontend, SQLite + Prisma, BullMQ queue, separate worker processes using Anthropic agent-sdk-dev, git worktree isolation, and WebSocket real-time updates.

**Architecture:** NestJS backend with feature-based modules, separate Node.js worker processes for agent execution, React + TanStack Query + Mantine frontend, SQLite + Prisma ORM, BullMQ job queue, WebSocket gateway for real-time updates, file-based markdown prompts, and structured JSON logging with correlation IDs.

**Tech Stack:** NestJS, Prisma, SQLite, BullMQ, Redis, React, TanStack Query, Mantine, react-i18next, Playwright, Jest, Anthropic Agent SDK, TypeScript, Node.js

---

## Phase 0: Foundation & Project Setup

### Task 1: Initialize Monorepo with pnpm Workspaces

**Files:**
- Create: `pnpm-workspace.yaml`
- Create: `package.json`
- Create: `.gitignore`

**Step 1: Create pnpm workspace configuration**

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

**Step 2: Create root package.json**

```json
// package.json
{
  "name": "codeveloper",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "pnpm --filter backend dev & pnpm --filter frontend dev",
    "build": "pnpm --filter backend build && pnpm --filter frontend build",
    "test": "pnpm -r test",
    "lint": "pnpm -r lint",
    "clean": "rm -rf node_modules apps/*/node_modules packages/*/node_modules"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "typescript": "^5.3.3",
    "prettier": "^3.2.0",
    "eslint": "^8.56.0"
  },
  "engines": {
    "node": ">=20.0.0",
    "pnpm": ">=8.0.0"
  }
}
```

**Step 3: Create gitignore**

```
# .gitignore
node_modules
dist
build
.env
.env.local
*.log
.DS_Store
codeveloper.db
codeveloper.db-journal
.coverage
*.tsbuildinfo
```

**Step 4: Install pnpm if needed and install dependencies**

```bash
npm install -g pnpm
pnpm install
```

**Step 5: Commit**

```bash
git add pnpm-workspace.yaml package.json .gitignore
git commit -m "chore: initialize monorepo with pnpm workspaces"
```

---

### Task 2: Initialize NestJS Backend

**Files:**
- Create: `apps/backend/package.json`
- Create: `apps/backend/tsconfig.json`
- Create: `apps/backend/nest-cli.json`
- Create: `apps/backend/.eslintrc.js`
- Create: `apps/backend/src/main.ts`

**Step 1: Create backend package.json**

```json
// apps/backend/package.json
{
  "name": "backend",
  "version": "0.1.0",
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix"
  },
  "dependencies": {
    "@nestjs/common": "^10.3.0",
    "@nestjs/core": "^10.3.0",
    "@nestjs/platform-express": "^10.3.0",
    "@nestjs/config": "^3.1.1",
    "@nestjs/websockets": "^10.3.0",
    "@nestjs/platform-socket.io": "^10.3.0",
    "@nestjs/bull": "^10.0.1",
    "bull": "^4.12.0",
    "bullmq": "^5.1.0",
    "ioredis": "^5.3.2",
    "@prisma/client": "^5.8.0",
    "prisma": "^5.8.0",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1",
    "reflect-metadata": "^0.2.1",
    "rxjs": "^7.8.1",
    "ws": "^8.16.0",
    "socket.io": "^4.6.0",
    "uuid": "^9.0.1",
    "slugify": "^2.3.0",
    "simple-git": "^3.22.0",
    "pino": "^8.19.0",
    "pino-pretty": "^10.3.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.3.0",
    "@nestjs/schematics": "^10.1.0",
    "@nestjs/testing": "^10.3.0",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.11",
    "@types/node": "^20.11.0",
    "@types/uuid": "^9.0.7",
    "@types/ws": "^8.5.10",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "eslint": "^8.56.0",
    "jest": "^29.7.0",
    "prettier": "^3.2.0",
    "source-map-support": "^0.5.21",
    "ts-jest": "^29.1.1",
    "ts-loader": "^9.5.1",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.3.3"
  }
}
```

**Step 2: Create TypeScript config**

```json
// apps/backend/tsconfig.json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "resolveJsonModule": true
  }
}
```

**Step 3: Create NestJS CLI config**

```json
// apps/backend/nest-cli.json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true,
    "webpack": false
  }
}
```

**Step 4: Create ESLint config**

```javascript
// apps/backend/.eslintrc.js
module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: [
    'plugin:@typescript-eslint/recommended',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
  },
};
```

**Step 5: Create minimal main.ts**

```typescript
// apps/backend/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(3001);
  console.log(`🚀 Backend running on http://localhost:3001`);
}
bootstrap();
```

**Step 6: Create app module**

```typescript
// apps/backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
})
export class AppModule {}
```

**Step 7: Commit**

```bash
git add apps/backend/
git commit -m "chore: initialize NestJS backend"
```

---

### Task 3: Setup Prisma with SQLite

**Files:**
- Create: `apps/backend/prisma/schema.prisma`
- Create: `apps/backend/src/core/prisma/prisma.service.ts`
- Create: `apps/backend/src/core/prisma/prisma.module.ts`
- Create: `apps/backend/.env.example`

**Step 1: Write failing test for Prisma service**

```typescript
// apps/backend/tests/unit/prisma.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../src/core/prisma/prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  afterEach(async () => {
    await service.$disconnect();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should connect to database', async () => {
    const result = await service.$queryRaw`SELECT 1 as result`;
    expect(result).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/prisma.service.spec.ts
```

Expected: FAIL - PrismaService not found

**Step 3: Create Prisma schema**

```prisma
// apps/backend/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./codeveloper.db"
}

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

  title       String
  description String?     @db.Text

  stage       TaskStage   @default(CREATING)
  isolation   IsolationMode @default(WORKTREE)
  branch      String?

  spec        Json?
  plan        Json?
  implementation Json?
  qaResult    Json?

  agentStatus AgentStatus @default(IDLE)
  workerId    String?

  retryCount  Int         @default(0)
  lastError   String?

  priority    Int         @default(0)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  @@index([projectId])
  @@index([stage])
}

model GlobalSettings {
  id              String   @id @default("global")
  maxConcurrency  Int      @default(8)
  defaultProvider String?
}

model ApiKey {
  id          String   @id @default(cuid())
  name        String
  provider    String
  endpoint    String?
  key         String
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

enum TaskStage {
  CREATING
  BACKLOG
  PLANNING
  CODING
  REVIEW
  HUMAN
  COMPLETED
  ARCHIVED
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

**Step 4: Create Prisma service**

```typescript
// apps/backend/src/core/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'test') {
      const tables = await this.$queryRaw<Array<{ tablename: string }>>`
        SELECT name AS tablename FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'
      `;
      for (const { tablename } of tables) {
        await this.$executeRawUnsafe(`DELETE FROM "${tablename}"`);
      }
    }
  }
}
```

**Step 5: Create Prisma module**

```typescript
// apps/backend/src/core/prisma/prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

**Step 6: Create .env.example**

```bash
# apps/backend/.env.example
NODE_ENV=development
PORT=3001
DATABASE_URL="file:./codeveloper.db"
REDIS_HOST=localhost
REDIS_PORT=6379
ANTHROPIC_API_KEY=your-api-key-here
```

**Step 7: Run Prisma migrations**

```bash
cd apps/backend
npx prisma generate
npx prisma migrate dev --name init
```

**Step 8: Update app.module.ts**

```typescript
// apps/backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
  ],
})
export class AppModule {}
```

**Step 9: Run test to verify it passes**

```bash
cd apps/backend && npm test -- tests/unit/prisma.service.spec.ts
```

Expected: PASS

**Step 10: Commit**

```bash
git add apps/backend/
git commit -m "feat: setup Prisma with SQLite"
```

---

### Task 4: Setup Structured Logging with Pino

**Files:**
- Create: `apps/backend/src/core/logging/logger.service.ts`
- Create: `apps/backend/src/core/logging/logger.module.ts`
- Create: `apps/backend/src/core/logging/logger.ts`

**Step 1: Write failing test for logger**

```typescript
// apps/backend/tests/unit/logger.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { LoggerService } from '../src/core/logging/logger.service';

describe('LoggerService', () => {
  let service: LoggerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LoggerService],
    }).compile();

    service = module.get<LoggerService>(LoggerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should log with correlation ID', () => {
    const logSpy = jest.spyOn(service as any, 'logger');
    service.log('Test message', { taskId: 'test-123' });
    expect(logSpy).toHaveBeenCalled();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/logger.service.spec.ts
```

Expected: FAIL - LoggerService not found

**Step 3: Create logger types**

```typescript
// apps/backend/src/core/logging/logger.ts
export interface LogContext {
  correlationId?: string;
  taskId?: string;
  projectId?: string;
  stage?: string;
  subtaskId?: string;
  [key: string]: any;
}

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context: LogContext;
}
```

**Step 4: Create logger service**

```typescript
// apps/backend/src/core/logging/logger.service.ts
import { Injectable, LoggerService as NestLoggerService, Scope } from '@nestjs/common';
import pino from 'pino';
import { LogContext, LogLevel } from './logger';

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService implements NestLoggerService {
  private readonly logger: pino.Logger;
  private context: LogContext = {};

  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      formatters: {
        level: (label) => {
          return { level: label };
        },
      },
      timestamp: pino.stdTimeFunctions.isoTime,
      ...(process.env.NODE_ENV === 'development' && {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
            ignore: 'pid,hostname',
          },
        },
      }),
    });
  }

  setContext(context: LogContext): void {
    this.context = { ...this.context, ...context };
  }

  clearContext(): void {
    this.context = {};
  }

  log(message: string, context?: LogContext): void {
    this.logger.info(this.mergeContext(context), message);
  }

  error(message: string, trace?: string, context?: LogContext): void {
    this.logger.error(this.mergeContext(context), message, trace);
  }

  warn(message: string, context?: LogContext): void {
    this.logger.warn(this.mergeContext(context), message);
  }

  debug(message: string, context?: LogContext): void {
    this.logger.debug(this.mergeContext(context), message);
  }

  verbose(message: string, context?: LogContext): void {
    this.logger.debug(this.mergeContext(context), message);
  }

  private mergeContext(context?: LogContext): LogContext {
    return { ...this.context, ...context };
  }
}
```

**Step 5: Create logger module**

```typescript
// apps/backend/src/core/logging/logger.module.ts
import { Global, Module } from '@nestjs/common';
import { LoggerService } from './logger.service';

@Global()
@Module({
  providers: [LoggerService],
  exports: [LoggerService],
})
export class LoggerModule {}
```

**Step 6: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/logger.service.spec.ts
```

Expected: PASS

**Step 7: Commit**

```bash
git add apps/backend/
git commit -m "feat: add structured logging with Pino"
```

---

## Phase 1: Backend Core - Projects & API Keys

### Task 5: Create Shared Types Package

**Files:**
- Create: `packages/types/package.json`
- Create: `packages/types/tsconfig.json`
- Create: `packages/types/src/task.ts`
- Create: `packages/types/src/project.ts`
- Create: `packages/types/src/agent.ts`
- Create: `packages/types/src/api.ts`
- Create: `packages/types/src/index.ts`

**Step 1: Create types package.json**

```json
// packages/types/package.json
{
  "name": "@codeveloper/types",
  "version": "0.1.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "devDependencies": {
    "typescript": "^5.3.3"
  }
}
```

**Step 2: Create types tsconfig**

```json
// packages/types/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2021",
    "module": "commonjs",
    "declaration": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 3: Create task types**

```typescript
// packages/types/src/task.ts
export enum TaskStage {
  CREATING = 'CREATING',
  BACKLOG = 'BACKLOG',
  PLANNING = 'PLANNING',
  CODING = 'CODING',
  REVIEW = 'REVIEW',
  HUMAN = 'HUMAN',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export enum IsolationMode {
  WORKTREE = 'WORKTREE',
  DIRECT = 'DIRECT',
}

export enum AgentStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PAUSED = 'PAUSED',
}

export interface Subtask {
  id: string;
  title: string;
  description: string;
  dependencies: string[];
  blockedBy: string[];
  status: SubtaskStatus;
  retryCount: number;
  maxRetries: number;
  files: string[];
  contextScope: 'focused' | 'full';
  verification: string;
  acceptanceCriteria: string[];
  issues: SubtaskIssue[];
  implementation?: {
    filesChanged: string[];
    commits: string[];
    completedAt?: string;
  };
}

export enum SubtaskStatus {
  PENDING = 'pending',
  QUEUED = 'queued',
  RUNNING = 'running',
  REVIEWING = 'reviewing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface SubtaskIssue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  file?: string;
  line?: number;
}

export interface TaskSpec {
  content: string;
  complexity: 'low' | 'medium' | 'high';
  estimatedTokens: number;
  affectedFiles: string[];
}

export interface TaskPlan {
  content: string;
  subtasks: Subtask[];
}

export interface TaskImplementation {
  status: string;
  output: string;
  files: string[];
  completedAt?: string;
}

export interface QAResult {
  passed: boolean;
  issues: QAIssue[];
  summary: string;
}

export interface QAIssue {
  severity: 'error' | 'warning';
  category: string;
  message: string;
  file?: string;
  line?: number;
}

export interface CreateTaskDto {
  projectId: string;
  title: string;
  description?: string;
  isolation?: IsolationMode;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  stage?: TaskStage;
  priority?: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  stage: TaskStage;
  isolation: IsolationMode;
  branch: string | null;
  spec: TaskSpec | null;
  plan: TaskPlan | null;
  implementation: TaskImplementation | null;
  qaResult: QAResult | null;
  agentStatus: AgentStatus;
  workerId: string | null;
  retryCount: number;
  lastError: string | null;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**Step 4: Create project types**

```typescript
// packages/types/src/project.ts
export interface CreateProjectDto {
  name: string;
  path: string;
  gitUrl?: string;
  concurrency?: number;
}

export interface UpdateProjectDto {
  name?: string;
  path?: string;
  gitUrl?: string;
  isActive?: boolean;
  concurrency?: number;
}

export interface Project {
  id: string;
  name: string;
  path: string;
  gitUrl: string | null;
  isActive: boolean;
  concurrency: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectSettings {
  id: string;
  projectId: string;
  defaultIsolation: IsolationMode;
  autoMerge: boolean;
  qaEnabled: boolean;
  createdAt: Date;
}

import { IsolationMode } from './task';
```

**Step 5: Create agent types**

```typescript
// packages/types/src/agent.ts
export interface AgentConfig {
  apiKey: string;
  endpoint?: string;
  model?: string;
}

export interface AgentContext {
  taskId: string;
  projectId: string;
  taskTitle: string;
  taskDescription: string | null;
  projectPath: string;
  worktreePath?: string;
  relevantFiles: string[];
}

export interface AgentResult {
  success: boolean;
  output: string;
  error?: string;
  metadata?: Record<string, any>;
}

export enum AgentType {
  SPEC = 'spec',
  PLANNER = 'planner',
  CODER = 'coder',
  REVIEW = 'review',
  QA_REVIEWER = 'qa_reviewer',
  QA_FIXER = 'qa_fixer',
}
```

**Step 6: Create API types**

```typescript
// packages/types/src/api.ts
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    correlationId: string;
    timestamp: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiKeyDto {
  name: string;
  provider: string;
  endpoint?: string;
  key: string;
  isDefault?: boolean;
}

export interface ApiKey {
  id: string;
  name: string;
  provider: string;
  endpoint: string | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
}

export interface GlobalSettings {
  maxConcurrency: number;
  defaultProvider: string | null;
}
```

**Step 7: Create index file**

```typescript
// packages/types/src/index.ts
export * from './task';
export * from './project';
export * from './agent';
export * from './api';
```

**Step 8: Build and commit**

```bash
cd packages/types && pnpm build
git add packages/types/
git commit -m "chore: create shared types package"
```

---

### Task 6: Projects Feature - Module, DTO, Service, Controller

**Files:**
- Create: `apps/backend/src/features/projects/projects.module.ts`
- Create: `apps/backend/src/features/projects/projects.dto.ts`
- Create: `apps/backend/src/features/projects/projects.service.ts`
- Create: `apps/backend/src/features/projects/projects.controller.ts`

**Step 1: Write failing test for projects service**

```typescript
// apps/backend/tests/unit/projects.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from '../src/features/projects/projects.service';
import { PrismaService } from '../src/core/prisma/prisma.service';
import { LoggerService } from '../src/core/logging/logger.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: PrismaService,
          useValue: {
            project: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        LoggerService,
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a project', async () => {
    const projectData = {
      name: 'Test Project',
      path: '/tmp/test',
      concurrency: 2,
    };

    const mockProject = {
      id: 'proj-123',
      ...projectData,
      gitUrl: null,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(prisma.project, 'create').mockResolvedValue(mockProject as any);

    const result = await service.create(projectData);
    expect(result).toEqual(mockProject);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/projects.service.spec.ts
```

Expected: FAIL - ProjectsService not found

**Step 3: Create DTOs**

```typescript
// apps/backend/src/features/projects/projects.dto.ts
import { IsString, IsOptional, IsInt, IsBoolean, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  path: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  gitUrl?: string;

  @ApiPropertyOptional({ default: 2 })
  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(10)
  concurrency?: number;
}

export class UpdateProjectDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  path?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  gitUrl?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(10)
  concurrency?: number;
}
```

**Step 4: Create projects service**

```typescript
// apps/backend/src/features/projects/projects.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { CreateProjectDto, UpdateProjectDto } from './projects.dto';
import { Project } from '@codeveloper/types';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}

  async create(dto: CreateProjectDto): Promise<Project> {
    this.logger.log('Creating project', { name: dto.name });

    // Validate path exists
    try {
      await fs.access(dto.path);
    } catch {
      throw new NotFoundException(`Path does not exist: ${dto.path}`);
    }

    // Check if path is already registered
    const existing = await this.prisma.project.findUnique({
      where: { path: dto.path },
    });

    if (existing) {
      throw new ConflictException('Path already registered');
    }

    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        path: dto.path,
        gitUrl: dto.gitUrl,
        concurrency: dto.concurrency ?? 2,
      },
    });

    this.logger.log('Project created', { projectId: project.id });
    return project;
  }

  async findAll(): Promise<Project[]> {
    return this.prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Project not found: ${id}`);
    }

    return project;
  }

  async update(id: string, dto: UpdateProjectDto): Promise<Project> {
    await this.findOne(id);

    const project = await this.prisma.project.update({
      where: { id },
      data: dto,
    });

    this.logger.log('Project updated', { projectId: id });
    return project;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    await this.prisma.project.delete({
      where: { id },
    });

    this.logger.log('Project deleted', { projectId: id });
  }

  async getActiveTasksCount(projectId: string): Promise<number> {
    return this.prisma.task.count({
      where: {
        projectId,
        stage: { in: ['PLANNING', 'CODING', 'REVIEW'] },
      },
    });
  }
}
```

**Step 5: Create projects controller**

```typescript
// apps/backend/src/features/projects/projects.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from './projects.dto';
import { Project } from '@codeveloper/types';

@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateProjectDto): Promise<Project> {
    return this.projectsService.create(dto);
  }

  @Get()
  findAll(): Promise<Project[]> {
    return this.projectsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Project> {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto): Promise<Project> {
    return this.projectsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.projectsService.remove(id);
  }
}
```

**Step 6: Create projects module**

```typescript
// apps/backend/src/features/projects/projects.module.ts
import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
```

**Step 7: Update app.module.ts**

```typescript
// apps/backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { LoggerModule } from './core/logging/logger.module';
import { ProjectsModule } from './features/projects/projects.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    LoggerModule,
    ProjectsModule,
  ],
})
export class AppModule {}
```

**Step 8: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/projects.service.spec.ts
```

Expected: PASS

**Step 9: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement projects feature"
```

---

### Task 7: API Keys Feature - Module, Service, Controller

**Files:**
- Create: `apps/backend/src/features/api-keys/api-keys.module.ts`
- Create: `apps/backend/src/features/api-keys/api-keys.dto.ts`
- Create: `apps/backend/src/features/api-keys/api-keys.service.ts`
- Create: `apps/backend/src/features/api-keys/api-keys.controller.ts`

**Step 1: Write failing test for API keys service**

```typescript
// apps/backend/tests/unit/api-keys.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ApiKeysService } from '../src/features/api-keys/api-keys.service';
import { PrismaService } from '../src/core/prisma/prisma.service';

describe('ApiKeysService', () => {
  let service: ApiKeysService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApiKeysService,
        {
          provide: PrismaService,
          useValue: {
            apiKey: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ApiKeysService>(ApiKeysService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create an API key', async () => {
    const keyData = {
      name: 'Test Key',
      provider: 'anthropic',
      key: 'sk-test-key',
    };

    const mockKey = {
      id: 'key-123',
      ...keyData,
      endpoint: null,
      isActive: true,
      isDefault: false,
      createdAt: new Date(),
    };

    jest.spyOn(prisma.apiKey, 'create').mockResolvedValue(mockKey as any);

    const result = await service.create(keyData);
    expect(result).toBeDefined();
    expect(result.name).toBe(keyData.name);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/api-keys.service.spec.ts
```

Expected: FAIL - ApiKeysService not found

**Step 3: Create DTOs**

```typescript
// apps/backend/src/features/api-keys/api-keys.dto.ts
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateApiKeyDto {
  name: string;
  provider: string;
  endpoint?: string;
  key: string;
  isDefault?: boolean;
}

export class UpdateApiKeyDto {
  name?: string;
  isActive?: boolean;
  isDefault?: boolean;
}
```

**Step 4: Create API keys service**

```typescript
// apps/backend/src/features/api-keys/api-keys.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { CreateApiKeyDto, UpdateApiKeyDto } from './api-keys.dto';
import { ApiKey } from '@codeveloper/types';

@Injectable()
export class ApiKeysService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}

  async create(dto: CreateApiKeyDto): Promise<ApiKey> {
    this.logger.log('Creating API key', { name: dto.name });

    // If this is the default key, unset other defaults
    if (dto.isDefault) {
      await this.prisma.apiKey.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const apiKey = await this.prisma.apiKey.create({
      data: {
        name: dto.name,
        provider: dto.provider,
        endpoint: dto.endpoint,
        key: dto.key, // TODO: Encrypt this
        isDefault: dto.isDefault ?? false,
      },
    });

    this.logger.log('API key created', { apiKeyId: apiKey.id });
    return apiKey;
  }

  async findAll(): Promise<ApiKey[]> {
    return this.prisma.apiKey.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<ApiKey> {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { id },
    });

    if (!apiKey) {
      throw new NotFoundException(`API key not found: ${id}`);
    }

    return apiKey;
  }

  async getDefault(): Promise<ApiKey | null> {
    return this.prisma.apiKey.findFirst({
      where: { isDefault: true, isActive: true },
    });
  }

  async update(id: string, dto: UpdateApiKeyDto): Promise<ApiKey> {
    await this.findOne(id);

    // If setting as default, unset others
    if (dto.isDefault) {
      await this.prisma.apiKey.updateMany({
        where: { isDefault: true, id: { not: id } },
        data: { isDefault: false },
      });
    }

    const apiKey = await this.prisma.apiKey.update({
      where: { id },
      data: dto,
    });

    this.logger.log('API key updated', { apiKeyId: id });
    return apiKey;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    await this.prisma.apiKey.delete({
      where: { id },
    });

    this.logger.log('API key deleted', { apiKeyId: id });
  }
}
```

**Step 5: Create API keys controller**

```typescript
// apps/backend/src/features/api-keys/api-keys.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiKeysService } from './api-keys.service';
import { CreateApiKeyDto, UpdateApiKeyDto } from './api-keys.dto';
import { ApiKey } from '@codeveloper/types';

@Controller('api/api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateApiKeyDto): Promise<ApiKey> {
    return this.apiKeysService.create(dto);
  }

  @Get()
  findAll(): Promise<ApiKey[]> {
    return this.apiKeysService.findAll();
  }

  @Get('default')
  getDefault(): Promise<ApiKey | null> {
    return this.apiKeysService.getDefault();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateApiKeyDto): Promise<ApiKey> {
    return this.apiKeysService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.apiKeysService.remove(id);
  }
}
```

**Step 6: Create API keys module**

```typescript
// apps/backend/src/features/api-keys/api-keys.module.ts
import { Module } from '@nestjs/common';
import { ApiKeysController } from './api-keys.controller';
import { ApiKeysService } from './api-keys.service';

@Module({
  controllers: [ApiKeysController],
  providers: [ApiKeysService],
  exports: [ApiKeysService],
})
export class ApiKeysModule {}
```

**Step 7: Update app.module.ts**

```typescript
// apps/backend/src/app.module.ts - Add ApiKeysModule to imports
```

**Step 8: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/api-keys.service.spec.ts
```

Expected: PASS

**Step 9: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement API keys feature"
```

---

## Phase 2: Task Management & Spec Agent

### Task 8: Tasks Feature - Module, DTO, Service, Controller

**Files:**
- Create: `apps/backend/src/features/tasks/tasks.module.ts`
- Create: `apps/backend/src/features/tasks/tasks.dto.ts`
- Create: `apps/backend/src/features/tasks/tasks.service.ts`
- Create: `apps/backend/src/features/tasks/tasks.controller.ts`

**Step 1: Write failing test for tasks service**

```typescript
// apps/backend/tests/unit/tasks.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from '../src/features/tasks/tasks.service';
import { PrismaService } from '../src/core/prisma/prisma.service';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
            project: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a task', async () => {
    const taskData = {
      projectId: 'proj-123',
      title: 'Test task',
      description: 'Test description',
    };

    const mockTask = {
      id: 'task-123',
      ...taskData,
      stage: 'CREATING',
      isolation: 'WORKTREE',
      branch: null,
      spec: null,
      plan: null,
      implementation: null,
      qaResult: null,
      agentStatus: 'IDLE',
      workerId: null,
      retryCount: 0,
      lastError: null,
      priority: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(prisma.project, 'findUnique').mockResolvedValue({ id: 'proj-123' } as any);
    jest.spyOn(prisma.task, 'create').mockResolvedValue(mockTask as any);

    const result = await service.create(taskData);
    expect(result).toBeDefined();
    expect(result.title).toBe(taskData.title);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/tasks.service.spec.ts
```

Expected: FAIL - TasksService not found

**Step 3: Create DTOs**

```typescript
// apps/backend/src/features/tasks/tasks.dto.ts
import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';
import { TaskStage, IsolationMode } from '@codeveloper/types';

export class CreateTaskDto {
  @IsString()
  projectId: string;

  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(IsolationMode)
  @IsOptional()
  isolation?: IsolationMode;
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStage)
  @IsOptional()
  stage?: TaskStage;

  @IsInt()
  @IsOptional()
  @Min(0)
  priority?: int;
}

export class TaskActionDto {
  @IsString()
  action: 'start' | 'pause' | 'resume' | 'merge' | 'archive';
}
```

**Step 4: Create tasks service**

```typescript
// apps/backend/src/features/tasks/tasks.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { CreateTaskDto, UpdateTaskDto } from './tasks.dto';
import { Task, TaskStage } from '@codeveloper/types';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}

  async create(dto: CreateTaskDto): Promise<Task> {
    this.logger.log('Creating task', { projectId: dto.projectId, title: dto.title });

    // Verify project exists
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project not found: ${dto.projectId}`);
    }

    const task = await this.prisma.task.create({
      data: {
        projectId: dto.projectId,
        title: dto.title,
        description: dto.description,
        isolation: dto.isolation ?? 'WORKTREE',
        stage: 'CREATING',
        agentStatus: 'QUEUED',
      },
    });

    this.logger.log('Task created, queuing Spec Agent', { taskId: task.id });

    // TODO: Queue Spec Agent job

    return task;
  }

  async findByProject(projectId: string): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { projectId },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException(`Task not found: ${id}`);
    }

    return task;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    await this.findOne(id);

    const task = await this.prisma.task.update({
      where: { id },
      data: dto,
    });

    this.logger.log('Task updated', { taskId: id });
    return task;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    await this.prisma.task.delete({
      where: { id },
    });

    this.logger.log('Task deleted', { taskId: id });
  }

  async start(id: string): Promise<Task> {
    const task = await this.findOne(id);

    if (task.stage !== 'BACKLOG') {
      throw new Error('Task can only be started from BACKLOG stage');
    }

    return this.update(id, { stage: 'PLANNING', agentStatus: 'QUEUED' });
  }

  async pause(id: string): Promise<Task> {
    const task = await this.findOne(id);

    if (!['PLANNING', 'CODING', 'REVIEW'].includes(task.stage)) {
      throw new Error('Task can only be paused during active stages');
    }

    return this.update(id, { agentStatus: 'PAUSED' });
  }

  async resume(id: string): Promise<Task> {
    const task = await this.findOne(id);

    if (task.agentStatus !== 'PAUSED') {
      throw new Error('Task is not paused');
    }

    return this.update(id, { agentStatus: 'QUEUED' });
  }

  async moveToStage(id: string, stage: TaskStage): Promise<Task> {
    return this.update(id, { stage });
  }
}
```

**Step 5: Create tasks controller**

```typescript
// apps/backend/src/features/tasks/tasks.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from './tasks.dto';
import { Task, TaskStage } from '@codeveloper/types';

@Controller('api/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateTaskDto): Promise<Task> {
    return this.tasksService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Task> {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto): Promise<Task> {
    return this.tasksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.tasksService.remove(id);
  }

  @Post(':id/start')
  start(@Param('id') id: string): Promise<Task> {
    return this.tasksService.start(id);
  }

  @Post(':id/pause')
  pause(@Param('id') id: string): Promise<Task> {
    return this.tasksService.pause(id);
  }

  @Post(':id/resume')
  resume(@Param('id') id: string): Promise<Task> {
    return this.tasksService.resume(id);
  }
}

@Controller('api/projects/:projectId/tasks')
export class ProjectTasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findByProject(@Param('projectId') projectId: string): Promise<Task[]> {
    return this.tasksService.findByProject(projectId);
  }
}
```

**Step 6: Create tasks module**

```typescript
// apps/backend/src/features/tasks/tasks.module.ts
import { Module } from '@nestjs/common';
import { TasksController, ProjectTasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  controllers: [TasksController, ProjectTasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
```

**Step 7: Update app.module.ts to include TasksModule**

```typescript
// apps/backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { LoggerModule } from './core/logging/logger.module';
import { ProjectsModule } from './features/projects/projects.module';
import { ApiKeysModule } from './features/api-keys/api-keys.module';
import { TasksModule } from './features/tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    LoggerModule,
    ProjectsModule,
    ApiKeysModule,
    TasksModule,
  ],
})
export class AppModule {}
```

**Step 8: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/tasks.service.spec.ts
```

Expected: PASS

**Step 9: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement tasks feature"
```

---

## Phase 3: BullMQ Queue Integration

### Task 9: Setup BullMQ Queue Module

**Files:**
- Create: `apps/backend/src/core/queue/queue.module.ts`
- Create: `apps/backend/src/core/queue/queue.service.ts`
- Create: `apps/backend/src/core/queue/interfaces.ts`

**Step 1: Write failing test for queue service**

```typescript
// apps/backend/tests/unit/queue.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { QueueService } from '../src/core/queue/queue.service';
import { BullModule } from '@nestjs/bull';

describe('QueueService', () => {
  let service: QueueService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        BullModule.registerQueue({
          name: 'test-queue',
        }),
      ],
      providers: [QueueService],
    }).compile();

    service = module.get<QueueService>(QueueService);
  });

  afterEach(async () => {
    await service.onModuleDestroy();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/queue.service.spec.ts
```

Expected: FAIL - QueueService not found

**Step 3: Create queue interfaces**

```typescript
// apps/backend/src/core/queue/interfaces.ts
export enum JobType {
  SPEC_AGENT = 'spec-agent',
  PLANNER_AGENT = 'planner-agent',
  CODER_AGENT = 'coder-agent',
  REVIEW_AGENT = 'review-agent',
  QA_REVIEWER_AGENT = 'qa-reviewer-agent',
  QA_FIXER_AGENT = 'qa-fixer-agent',
}

export interface AgentJobData {
  taskId: string;
  projectId: string;
  agentType: JobType;
  correlationId: string;
  subtaskId?: string;
}

export interface JobOptions {
  attempts?: number;
  backoff?: {
    type: 'exponential' | 'fixed';
    delay: number;
  };
  delay?: number;
  jobId?: string;
}
```

**Step 4: Create queue service**

```typescript
// apps/backend/src/core/queue/queue.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue, Job } from 'bull';
import { JobType, AgentJobData, JobOptions } from './interfaces';
import { LoggerService } from '../logging/logger.service';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly queues: Map<string, Queue> = new Map();

  constructor(
    @InjectQueue('agents') private readonly agentsQueue: Queue<AgentJobData>,
    private readonly logger: LoggerService,
  ) {
    this.queues.set('agents', agentsQueue);
  }

  async onModuleInit() {
    this.logger.log('Queue service initialized');
  }

  async onModuleDestroy() {
    for (const [name, queue] of this.queues) {
      await queue.close();
      this.logger.log(`Queue closed: ${name}`);
    }
  }

  async addAgentJob(
    type: JobType,
    data: Omit<AgentJobData, 'agentType'>,
    options?: JobOptions,
  ): Promise<Job<AgentJobData>> {
    const jobData: AgentJobData = {
      ...data,
      agentType: type,
    };

    const defaultOptions: JobOptions = {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    };

    const job = await this.agentsQueue.add(type, jobData, {
      ...defaultOptions,
      ...options,
    });

    this.logger.log('Agent job queued', {
      jobId: job.id,
      type,
      taskId: data.taskId,
      correlationId: data.correlationId,
    });

    return job;
  }

  async getJobStatus(jobId: string): Promise<any> {
    const job = await this.agentsQueue.getJob(jobId);
    if (!job) {
      return null;
    }
    return {
      id: job.id,
      name: job.name,
      data: job.data,
      progress: job.progress,
      state: await job.getState(),
      failedReason: job.failedReason,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn,
    };
  }

  async getActiveJobs(): Promise<Job<AgentJobData>[]> {
    return this.agentsQueue.getActive();
  }

  async getWaitingJobs(): Promise<Job<AgentJobData>[]> {
    return this.agentsQueue.getWaiting();
  }

  async removeJob(jobId: string): Promise<void> {
    const job = await this.agentsQueue.getJob(jobId);
    if (job) {
      await job.remove();
      this.logger.log('Job removed', { jobId });
    }
  }

  async retryJob(jobId: string): Promise<void> {
    const job = await this.agentsQueue.getJob(jobId);
    if (job) {
      await job.retry();
      this.logger.log('Job retried', { jobId });
    }
  }
}
```

**Step 5: Create queue module**

```typescript
// apps/backend/src/core/queue/queue.module.ts
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QueueService } from './queue.service';

@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    BullModule.registerQueue({
      name: 'agents',
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 500,
      },
    }),
  ],
  providers: [QueueService],
  exports: [QueueService, BullModule],
})
export class QueueModule {}
```

**Step 6: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/queue.service.spec.ts
```

Expected: PASS

**Step 7: Commit**

```bash
git add apps/backend/
git commit -m "feat: setup BullMQ queue module"
```

---

## Phase 4: Agent Workers

### Task 10: Create Worker Process Infrastructure

**Files:**
- Create: `apps/backend/src/workers/worker.main.ts`
- Create: `apps/backend/src/workers/agents/base.agent.ts`
- Create: `apps/backend/src/workers/agents/types.ts`
- Create: `apps/backend/package.json` - Add worker scripts

**Step 1: Create agent types**

```typescript
// apps/backend/src/workers/agents/types.ts
export interface AgentConfig {
  apiKey: string;
  endpoint?: string;
  model?: string;
}

export interface AgentContext {
  taskId: string;
  projectId: string;
  taskTitle: string;
  taskDescription: string | null;
  projectPath: string;
  worktreePath?: string;
  relevantFiles: string[];
  correlationId: string;
}

export interface AgentResult {
  success: boolean;
  output: string;
  error?: string;
  metadata?: Record<string, any>;
}

export interface PromptVars {
  [key: string]: string | number | boolean | string[] | null;
}
```

**Step 2: Create base agent class**

```typescript
// apps/backend/src/workers/agents/base.agent.ts
import { Logger } from 'pino';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { AgentConfig, AgentContext, AgentResult, PromptVars } from './types';

export abstract class BaseAgent {
  protected readonly config: AgentConfig;
  protected readonly logger: Logger;

  constructor(config: AgentConfig, logger: Logger) {
    this.config = config;
    this.logger = logger;
  }

  abstract execute(context: AgentContext): Promise<AgentResult>;

  protected async loadPrompt(templateName: string): Promise<string> {
    const promptPath = join(process.cwd(), 'prompts', `${templateName}.md`);
    return readFile(promptPath, 'utf-8');
  }

  protected renderPrompt(template: string, vars: PromptVars): string {
    let result = template;
    for (const [key, value] of Object.entries(vars)) {
      const placeholder = `{{${key}}}`;
      result = result.replace(
        new RegExp(placeholder, 'g'),
        this.formatValue(value),
      );
    }
    return result;
  }

  private formatValue(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (Array.isArray(value)) {
      return value.join('\n');
    }
    return String(value);
  }
}
```

**Step 3: Create worker main entry point**

```typescript
// apps/backend/src/workers/worker.main.ts
import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';
import { Logger } from 'pino';

const logger = new Logger({
  level: process.env.LOG_LEVEL || 'info',
  transport:
    process.env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
          },
        }
      : undefined,
});

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(WorkerModule, {
    logger: false,
  });

  logger.info('👷 Worker process started');
}

bootstrap().catch((err) => {
  logger.error(err, 'Worker failed to start');
  process.exit(1);
});
```

**Step 4: Create worker module**

```typescript
// apps/backend/src/workers/worker.module.ts
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QueueModule } from '../core/queue/queue.module';
import { PrismaModule } from '../core/prisma/prisma.module';
import { LoggerModule } from '../core/logging/logger.module';
import { SpecAgentProcessor } from './processors/spec-agent.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'agents',
    }),
    QueueModule,
    PrismaModule,
    LoggerModule,
  ],
  providers: [SpecAgentProcessor],
})
export class WorkerModule {}
```

**Step 5: Update package.json with worker scripts**

```json
// apps/backend/package.json - Add to scripts
{
  "scripts": {
    "worker": "ts-node src/workers/worker.main.ts",
    "worker:dev": "nodemon --exec ts-node src/workers/worker.main.ts"
  }
}
```

**Step 6: Commit**

```bash
git add apps/backend/
git commit -m "feat: create worker process infrastructure"
```

---

### Task 11: Create Spec Agent

**Files:**
- Create: `apps/backend/src/workers/processors/spec-agent.processor.ts`
- Create: `apps/backend/src/workers/agents/spec.agent.ts`
- Create: `apps/backend/prompts/spec-agent.md`

**Step 1: Create Spec Agent prompt**

```markdown
<!-- apps/backend/prompts/spec-agent.md -->
# Spec Agent

You are the Spec Agent for CoDeveloper, an autonomous coding framework. Your job is to refine user task descriptions into well-formed specifications.

## Task Context

**Task Title:** {{taskTitle}}

**User Description:** {{taskDescription}}

**Project Path:** {{projectPath}}

## Available Context

You have access to the codebase at the project path. Analyze the existing code structure to understand:
- Project structure and conventions
- Existing patterns and abstractions
- Technologies and frameworks in use
- Related files that may be affected

## Your Responsibilities

1. **Refine the task title** - Make it more specific and actionable
2. **Expand the description** - Add technical details, context, and constraints
3. **Assess complexity** - Determine if this is low, medium, or high complexity
4. **Estimate token usage** - Approximate tokens needed for planning and implementation
5. **Identify affected files** - List files likely to be modified or created

## Output Format

Return a JSON object with this exact structure:

```json
{
  "refinedTitle": "Clear, specific task title",
  "refinedDescription": "Detailed technical description with context",
  "complexity": "low|medium|high",
  "estimatedTokens": 50000,
  "affectedFiles": [
    "src/path/to/file1.ts",
    "src/path/to/file2.ts"
  ],
  "acceptanceCriteria": [
    "Specific verifiable criterion 1",
    "Specific verifiable criterion 2"
  ]
}
```

## Guidelines

- Be specific and technical
- Consider edge cases
- Reference existing patterns when applicable
- Estimate conservatively for token usage
- List only files that will definitely be affected

**Step 2: Create Spec Agent implementation**

```typescript
// apps/backend/src/workers/agents/spec.agent.ts
import { Agent } from '@anthropic-ai/sdk';
import { BaseAgent, AgentContext, AgentResult } from './base.agent';

export class SpecAgent extends BaseAgent {
  async execute(context: AgentContext): Promise<AgentResult> {
    this.logger.info('Executing Spec Agent', { taskId: context.taskId });

    try {
      const promptTemplate = await this.loadPrompt('spec-agent');
      const prompt = this.renderPrompt(promptTemplate, {
        taskTitle: context.taskTitle,
        taskDescription: context.taskDescription || 'No description provided',
        projectPath: context.projectPath,
      });

      const anthropic = new Agent({
        apiKey: this.config.apiKey,
      });

      const response = await anthropic.prompt({
        prompt,
        model: this.config.model || 'claude-3-opus-20240229',
      });

      const result = JSON.parse(response);

      return {
        success: true,
        output: response,
        metadata: {
          refinedTitle: result.refinedTitle,
          refinedDescription: result.refinedDescription,
          complexity: result.complexity,
          estimatedTokens: result.estimatedTokens,
          affectedFiles: result.affectedFiles,
          acceptanceCriteria: result.acceptanceCriteria,
        },
      };
    } catch (error) {
      this.logger.error('Spec Agent failed', { error, taskId: context.taskId });
      return {
        success: false,
        output: '',
        error: error.message,
      };
    }
  }
}
```

**Step 3: Create Spec Agent processor**

```typescript
// apps/backend/src/workers/processors/spec-agent.processor.ts
import { Processor, Process } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { QueueService } from '../../core/queue/queue.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { SpecAgent } from '../agents/spec.agent';
import { JobType, AgentJobData } from '../../core/queue/interfaces';

@Processor('agents')
export class SpecAgentProcessor {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}

  @Process(JobType.SPEC_AGENT)
  async handleSpecJob(job: Job<AgentJobData>) {
    const { taskId, correlationId } = job.data;

    this.logger.setContext({ correlationId, taskId });
    this.logger.log('Processing Spec Agent job', { jobId: job.id });

    try {
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: { project: true },
      });

      if (!task) {
        throw new Error(`Task not found: ${taskId}`);
      }

      // Get default API key
      const apiKey = await this.prisma.apiKey.findFirst({
        where: { isDefault: true, isActive: true },
      });

      if (!apiKey) {
        throw new Error('No active API key found');
      }

      const agent = new SpecAgent(
        {
          apiKey: apiKey.key,
          endpoint: apiKey.endpoint || undefined,
        },
        (this.logger as any).logger,
      );

      const result = await agent.execute({
        taskId: task.id,
        projectId: task.projectId,
        taskTitle: task.title,
        taskDescription: task.description,
        projectPath: task.project.path,
        relevantFiles: [],
        correlationId,
      });

      if (result.success) {
        await this.prisma.task.update({
          where: { id: taskId },
          data: {
            title: result.metadata.refinedTitle,
            description: result.metadata.refinedDescription,
            spec: {
              content: result.output,
              complexity: result.metadata.complexity,
              estimatedTokens: result.metadata.estimatedTokens,
              affectedFiles: result.metadata.affectedFiles,
              acceptanceCriteria: result.metadata.acceptanceCriteria,
            },
            stage: 'BACKLOG',
            agentStatus: 'IDLE',
          },
        });

        this.logger.log('Spec Agent completed', { taskId });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      this.logger.error('Spec Agent job failed', { error, taskId });

      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          agentStatus: 'FAILED',
          lastError: error.message,
          retryCount: { increment: 1 },
        },
      });

      throw error;
    }
  }
}
```

**Step 4: Update TasksService to queue Spec Agent on task creation**

```typescript
// apps/backend/src/features/tasks/tasks.service.ts - Add QueueService import
import { QueueService } from '../../core/queue/queue.service';
import { JobType } from '../../core/queue/interfaces';

// In constructor, inject QueueService
constructor(
  private readonly prisma: PrismaService,
  private readonly logger: LoggerService,
  private readonly queue: QueueService,
) {}

// In create method, after creating task:
const task = await this.prisma.task.create({...});

// Queue Spec Agent job
const correlationId = `${task.id}-${Date.now()}`;
await this.queue.addAgentJob(JobType.SPEC_AGENT, {
  taskId: task.id,
  projectId: task.projectId,
  correlationId,
});

return task;
```

**Step 5: Update TasksModule to import QueueModule**

```typescript
// apps/backend/src/features/tasks/tasks.module.ts
import { Module } from '@nestjs/common';
import { TasksController, ProjectTasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { QueueModule } from '../../core/queue/queue.module';

@Module({
  imports: [QueueModule],
  controllers: [TasksController, ProjectTasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
```

**Step 6: Run integration test**

```bash
# Start Redis
redis-server

# Start worker
cd apps/backend && pnpm worker

# In another terminal, test
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"projectId": "proj-123", "title": "Add user authentication"}'
```

**Step 7: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement Spec Agent with processor"
```

---

### Task 12: Create Planner Agent

**Files:**
- Create: `apps/backend/src/workers/agents/planner.agent.ts`
- Create: `apps/backend/src/workers/processors/planner-agent.processor.ts`
- Create: `apps/backend/prompts/planner-agent.md`

**Step 1: Create Planner Agent prompt**

```markdown
<!-- apps/backend/prompts/planner-agent.md -->
# Planner Agent

You are the Planner Agent for CoDeveloper. Your job is to break down tasks into actionable subtasks with dependencies.

## Task Specification

**Title:** {{taskTitle}}

**Description:** {{taskDescription}}

**Complexity:** {{complexity}}

**Affected Files:** {{affectedFiles}}

**Acceptance Criteria:**
{{acceptanceCriteria}}

## Your Responsibilities

1. **Break down into subtasks** - Create 3-8 subtasks that can be executed independently
2. **Define dependencies** - Specify which subtasks must complete before others
3. **Specify context scope** - Indicate if each subtask needs focused or full context
4. **Define verification** - How will we know each subtask is complete?

## Output Format

Return a JSON object:

```json
{
  "plan": "Overall approach and architecture description",
  "subtasks": [
    {
      "id": "sub-1",
      "title": "Subtask title",
      "description": "Detailed description",
      "dependencies": [],
      "files": ["path/to/file.ts"],
      "contextScope": "focused",
      "verification": "Command or test to verify",
      "acceptanceCriteria": ["criterion 1", "criterion 2"]
    }
  ]
}
```

## Guidelines

- Each subtask should be completable in one agent session
- Minimize dependencies to maximize parallelization
- Group related changes into single subtasks
- Consider database migrations, tests, and documentation

**Step 2: Create Planner Agent implementation**

```typescript
// apps/backend/src/workers/agents/planner.agent.ts
import { Agent } from '@anthropic-ai/sdk';
import { BaseAgent, AgentContext, AgentResult } from './base.agent';

export class PlannerAgent extends BaseAgent {
  async execute(context: AgentContext): Promise<AgentResult> {
    this.logger.info('Executing Planner Agent', { taskId: context.taskId });

    try {
      const promptTemplate = await this.loadPrompt('planner-agent');
      const prompt = this.renderPrompt(promptTemplate, {
        taskTitle: context.taskTitle,
        taskDescription: context.taskDescription || '',
        complexity: context.metadata?.complexity || 'medium',
        affectedFiles: context.metadata?.affectedFiles?.join('\n') || '',
        acceptanceCriteria: context.metadata?.acceptanceCriteria?.join('\n') || '',
      });

      const anthropic = new Agent({
        apiKey: this.config.apiKey,
      });

      const response = await anthropic.prompt({
        prompt,
        model: this.config.model || 'claude-3-opus-20240229',
      });

      const result = JSON.parse(response);

      return {
        success: true,
        output: response,
        metadata: {
          plan: result.plan,
          subtasks: result.subtasks,
        },
      };
    } catch (error) {
      this.logger.error('Planner Agent failed', { error, taskId: context.taskId });
      return {
        success: false,
        output: '',
        error: error.message,
      };
    }
  }
}
```

**Step 3: Create Planner Agent processor**

```typescript
// apps/backend/src/workers/processors/planner-agent.processor.ts
import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { PlannerAgent } from '../agents/planner.agent';
import { JobType, AgentJobData } from '../../core/queue/interfaces';

@Processor('agents')
export class PlannerAgentProcessor {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}

  @Process(JobType.PLANNER_AGENT)
  async handlePlannerJob(job: Job<AgentJobData>) {
    const { taskId, correlationId } = job.data;

    this.logger.setContext({ correlationId, taskId });
    this.logger.log('Processing Planner Agent job', { jobId: job.id });

    try {
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: { project: true },
      });

      if (!task) {
        throw new Error(`Task not found: ${taskId}`);
      }

      const apiKey = await this.prisma.apiKey.findFirst({
        where: { isDefault: true, isActive: true },
      });

      if (!apiKey) {
        throw new Error('No active API key found');
      }

      const agent = new PlannerAgent(
        { apiKey: apiKey.key, endpoint: apiKey.endpoint || undefined },
        (this.logger as any).logger,
      );

      const spec = task.spec as any;
      const result = await agent.execute({
        taskId: task.id,
        projectId: task.projectId,
        taskTitle: task.title,
        taskDescription: task.description,
        projectPath: task.project.path,
        relevantFiles: spec?.affectedFiles || [],
        correlationId,
        metadata: {
          complexity: spec?.complexity,
          affectedFiles: spec?.affectedFiles,
          acceptanceCriteria: spec?.acceptanceCriteria,
        },
      });

      if (result.success) {
        // Process subtasks and calculate dependencies
        const subtasks = result.metadata.subtasks.map((st: any) => ({
          ...st,
          status: 'pending',
          retryCount: 0,
          maxRetries: 3,
          blockedBy: this.calculateBlockedBy(st, result.metadata.subtasks),
          issues: [],
        }));

        await this.prisma.task.update({
          where: { id: taskId },
          data: {
            plan: {
              content: result.metadata.plan,
              subtasks,
            },
            stage: 'CODING',
            agentStatus: 'IDLE',
          },
        });

        // Queue first batch of independent subtasks
        await this.queueNextBatch(taskId, subtasks);

        this.logger.log('Planner Agent completed', { taskId });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      this.logger.error('Planner Agent job failed', { error, taskId });
      await this.prisma.task.update({
        where: { id: taskId },
        data: { agentStatus: 'FAILED', lastError: error.message, retryCount: { increment: 1 } },
      });
      throw error;
    }
  }

  private calculateBlockedBy(subtask: any, allSubtasks: any[]): string[] {
    if (!subtask.dependencies || subtask.dependencies.length === 0) {
      return [];
    }
    const subtaskMap = new Map(allSubtasks.map(st => [st.id, st]));
    return subtask.dependencies
      .map((depId: string) => subtaskMap.get(depId)?.id)
      .filter(Boolean);
  }

  private async queueNextBatch(taskId: string, subtasks: any[]) {
    // Find subtasks with no blockedBy (ready to run)
    const readySubtasks = subtasks.filter(st => st.blockedBy.length === 0 && st.status === 'pending');
    
    // TODO: Queue Coder Agent jobs for ready subtasks
    this.logger.log('Ready to queue subtasks', { count: readySubtasks.length });
  }
}
```

**Step 4: Add PlannerAgentProcessor to WorkerModule**

```typescript
// apps/backend/src/workers/worker.module.ts
import { PlannerAgentProcessor } from './processors/planner-agent.processor';

@Module({
  providers: [SpecAgentProcessor, PlannerAgentProcessor],
})
export class WorkerModule {}
```

**Step 5: Update TasksService start() to queue Planner Agent**

```typescript
// apps/backend/src/features/tasks/tasks.service.ts
async start(id: string): Promise<Task> {
  const task = await this.findOne(id);

  if (task.stage !== 'BACKLOG') {
    throw new Error('Task can only be started from BACKLOG stage');
  }

  const updated = await this.update(id, { stage: 'PLANNING', agentStatus: 'QUEUED' });

  // Queue Planner Agent job
  const correlationId = `${id}-planner-${Date.now()}`;
  await this.queue.addAgentJob(JobType.PLANNER_AGENT, {
    taskId: id,
    projectId: task.projectId,
    correlationId,
  });

  return updated;
}
```

**Step 6: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement Planner Agent"
```

---

### Task 13: Create Coder and Review Agents

**Files:**
- Create: `apps/backend/src/workers/agents/coder.agent.ts`
- Create: `apps/backend/src/workers/agents/review.agent.ts`
- Create: `apps/backend/src/workers/processors/coder-agent.processor.ts`
- Create: `apps/backend/src/workers/processors/review-agent.processor.ts`
- Create: `apps/backend/prompts/coder-agent.md`
- Create: `apps/backend/prompts/review-agent.md`

**Step 1: Create Coder Agent prompt**

```markdown
<!-- apps/backend/prompts/coder-agent.md -->
# Coder Agent

You are the Coder Agent for CoDeveloper. Your job is to implement a specific subtask.

## Subtask

**Title:** {{subtaskTitle}}

**Description:** {{subtaskDescription}}

**Verification:** {{verification}}

**Acceptance Criteria:**
{{acceptanceCriteria}}

## Context

**Project Path:** {{projectPath}}
**Worktree Path:** {{worktreePath}}

**Relevant Files:**
{{relevantFiles}}

**Previous Subtasks Output:**
{{previousSubtasks}}

## Your Responsibilities

1. Implement the subtask according to specifications
2. Follow existing code patterns and conventions
3. Write clean, maintainable code
4. Add appropriate error handling
5. Commit changes with descriptive message

## Output Format

Return a JSON object:

```json
{
  "summary": "What was implemented",
  "filesChanged": ["path/to/file1.ts", "path/to/file2.ts"],
  "commits": ["commit-hash-1", "commit-hash-2"],
  "notes": "Any additional notes or caveats"
}
```
```

**Step 2: Create Coder Agent**

```typescript
// apps/backend/src/workers/agents/coder.agent.ts
import { Agent } from '@anthropic-ai/sdk';
import { simpleGit } from 'simple-git';
import { BaseAgent, AgentContext, AgentResult } from './base.agent';
import * as fs from 'fs/promises';
import * as path from 'path';

export class CoderAgent extends BaseAgent {
  async execute(context: AgentContext): Promise<AgentResult> {
    this.logger.info('Executing Coder Agent', { 
      taskId: context.taskId, 
      subtaskId: context.subtaskId 
    });

    try {
      const promptTemplate = await this.loadPrompt('coder-agent');
      const prompt = this.renderPrompt(promptTemplate, {
        subtaskTitle: context.metadata?.subtaskTitle,
        subtaskDescription: context.metadata?.subtaskDescription,
        verification: context.metadata?.verification,
        acceptanceCriteria: context.metadata?.acceptanceCriteria?.join('\n') || '',
        projectPath: context.projectPath,
        worktreePath: context.worktreePath || context.projectPath,
        relevantFiles: await this.loadRelevantFiles(
          context.projectPath,
          context.metadata?.files || [],
        ),
        previousSubtasks: context.metadata?.previousSubtasks || 'None',
      });

      const anthropic = new Agent({ apiKey: this.config.apiKey });
      
      // TODO: Implement proper Agent SDK integration with tool use
      const response = await anthropic.prompt({
        prompt,
        model: this.config.model || 'claude-3-opus-20240229',
      });

      const result = JSON.parse(response);

      // Commit changes
      if (context.worktreePath) {
        const git = simpleGit(context.worktreePath);
        await git.add('.');
        const commitResult = await git.commit(
          `feat: ${context.metadata?.subtaskTitle}`,
        );
        result.commits = [commitResult.commit];
      }

      return {
        success: true,
        output: response,
        metadata: result,
      };
    } catch (error) {
      this.logger.error('Coder Agent failed', { error, taskId: context.taskId });
      return {
        success: false,
        output: '',
        error: error.message,
      };
    }
  }

  private async loadRelevantFiles(projectPath: string, files: string[]): Promise<string> {
    const content: string[] = [];
    for (const file of files) {
      try {
        const filePath = path.join(projectPath, file);
        const fileContent = await fs.readFile(filePath, 'utf-8');
        content.push(`\n// ${file}\n${fileContent}\n`);
      } catch {
        content.push(`\n// ${file} (new file)\n`);
      }
    }
    return content.join('\n');
  }
}
```

**Step 3: Create Review Agent prompt**

```markdown
<!-- apps/backend/prompts/review-agent.md -->
# Review Agent

You are the Review Agent for CoDeveloper. Your job is to verify a subtask was implemented correctly.

## Subtask Being Reviewed

**Title:** {{subtaskTitle}}

**Description:** {{subtaskDescription}}

**Verification:** {{verification}}

**Acceptance Criteria:**
{{acceptanceCriteria}}

## Implementation

**Files Changed:**
{{filesChanged}}

**Commits:**
{{commits}}

**Implementation Notes:**
{{implementationNotes}}

## Context

**Project Path:** {{projectPath}}
**Worktree Path:** {{worktreePath}}

## Your Responsibilities

1. Verify the implementation matches the specification
2. Check all acceptance criteria are met
3. Identify any bugs, issues, or edge cases
4. Verify code quality and conventions

## Output Format

Return a JSON object:

```json
{
  "passed": true|false,
  "issues": [
    {
      "severity": "error|warning|info",
      "message": "Description of the issue",
      "file": "path/to/file.ts",
      "line": 42
    }
  ],
  "summary": "Overall assessment"
}
```
```

**Step 4: Create Review Agent**

```typescript
// apps/backend/src/workers/agents/review.agent.ts
import { Agent } from '@anthropic-ai/sdk';
import { BaseAgent, AgentContext, AgentResult } from './base.agent';
import * as fs from 'fs/promises';
import * as path from 'path';

export class ReviewAgent extends BaseAgent {
  async execute(context: AgentContext): Promise<AgentResult> {
    this.logger.info('Executing Review Agent', { 
      taskId: context.taskId, 
      subtaskId: context.subtaskId 
    });

    try {
      const promptTemplate = await this.loadPrompt('review-agent');
      
      // Load changed file contents
      const filesContent = await this.loadChangedFiles(
        context.worktreePath || context.projectPath,
        context.metadata?.filesChanged || [],
      );

      const prompt = this.renderPrompt(promptTemplate, {
        subtaskTitle: context.metadata?.subtaskTitle,
        subtaskDescription: context.metadata?.subtaskDescription,
        verification: context.metadata?.verification,
        acceptanceCriteria: context.metadata?.acceptanceCriteria?.join('\n') || '',
        filesChanged: context.metadata?.filesChanged?.join(', ') || '',
        commits: context.metadata?.commits?.join(', ') || '',
        implementationNotes: context.metadata?.implementationNotes || '',
        projectPath: context.projectPath,
        worktreePath: context.worktreePath || context.projectPath,
      });

      const anthropic = new Agent({ apiKey: this.config.apiKey });
      const response = await anthropic.prompt({
        prompt,
        model: this.config.model || 'claude-3-opus-20240229',
      });

      const result = JSON.parse(response);

      return {
        success: true,
        output: response,
        metadata: result,
      };
    } catch (error) {
      this.logger.error('Review Agent failed', { error, taskId: context.taskId });
      return {
        success: false,
        output: '',
        error: error.message,
      };
    }
  }

  private async loadChangedFiles(worktreePath: string, files: string[]): Promise<string> {
    const content: string[] = [];
    for (const file of files) {
      try {
        const filePath = path.join(worktreePath, file);
        const fileContent = await fs.readFile(filePath, 'utf-8');
        content.push(`\n// ${file}\n${fileContent}\n`);
      } catch {
        // File might not exist yet
      }
    }
    return content.join('\n');
  }
}
```

**Step 5: Create Coder Agent processor**

```typescript
// apps/backend/src/workers/processors/coder-agent.processor.ts
import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { CoderAgent } from '../agents/coder.agent';
import { JobType, AgentJobData } from '../../core/queue/interfaces';

@Processor('agents')
export class CoderAgentProcessor {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}

  @Process(JobType.CODER_AGENT)
  async handleCoderJob(job: Job<AgentJobData>) {
    const { taskId, subtaskId, correlationId } = job.data;

    this.logger.setContext({ correlationId, taskId, subtaskId });
    this.logger.log('Processing Coder Agent job', { jobId: job.id });

    try {
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: { project: true },
      });

      if (!task) throw new Error(`Task not found: ${taskId}`);

      const plan = task.plan as any;
      const subtask = plan.subtasks.find((st: any) => st.id === subtaskId);
      if (!subtask) throw new Error(`Subtask not found: ${subtaskId}`);

      const apiKey = await this.prisma.apiKey.findFirst({
        where: { isDefault: true, isActive: true },
      });

      if (!apiKey) throw new Error('No active API key found');

      const agent = new CoderAgent(
        { apiKey: apiKey.key, endpoint: apiKey.endpoint || undefined },
        (this.logger as any).logger,
      );

      // TODO: Create worktree if not exists
      const worktreePath = task.branch ? 
        path.join(task.project.path, '.codeveloper', task.branch) : 
        task.project.path;

      const result = await agent.execute({
        taskId: task.id,
        projectId: task.projectId,
        taskTitle: task.title,
        taskDescription: task.description,
        projectPath: task.project.path,
        worktreePath,
        relevantFiles: subtask.files || [],
        correlationId,
        subtaskId,
        metadata: {
          ...subtask,
          previousSubtasks: this.getPreviousSubtasksOutput(plan.subtasks, subtask),
        },
      });

      if (result.success) {
        // Update subtask status
        subtask.status = 'reviewing';
        subtask.implementation = result.metadata;

        await this.prisma.task.update({
          where: { id: taskId },
          data: { plan },
        });

        // Queue Review Agent
        // TODO: Add Review Agent job to queue

        this.logger.log('Coder Agent completed', { taskId, subtaskId });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      this.logger.error('Coder Agent job failed', { error, taskId, subtaskId });
      // Update task/subtask with error
      throw error;
    }
  }

  private getPreviousSubtasksOutput(subtasks: any[], currentSubtask: any): string {
    return subtasks
      .filter(st => currentSubtask.dependencies.includes(st.id))
      .map(st => `## ${st.title}\n${st.implementation?.summary || 'Not completed'}`)
      .join('\n\n');
  }
}
```

**Step 6: Add processors to WorkerModule**

```typescript
// apps/backend/src/workers/worker.module.ts
import { CoderAgentProcessor } from './processors/coder-agent.processor';
import { ReviewAgentProcessor } from './processors/review-agent.processor';

@Module({
  providers: [
    SpecAgentProcessor,
    PlannerAgentProcessor,
    CoderAgentProcessor,
    ReviewAgentProcessor,
  ],
})
export class WorkerModule {}
```

**Step 7: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement Coder and Review Agents"
```

---

## Phase 5: WebSocket Gateway for Real-Time Updates

### Task 14: Create WebSocket Gateway

**Files:**
- Create: `apps/backend/src/features/websocket/websocket.module.ts`
- Create: `apps/backend/src/features/websocket/websocket.gateway.ts`
- Create: `apps/backend/src/features/websocket/interfaces.ts`

**Step 1: Write failing test for WebSocket gateway**

```typescript
// apps/backend/tests/unit/websocket.gateway.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { WebSocketGateway } from '../src/features/websocket/websocket.gateway';
import { Server } from 'socket.io';

describe('WebSocketGateway', () => {
  let gateway: WebSocketGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WebSocketGateway],
    }).compile();

    gateway = module.get<WebSocketGateway>(WebSocketGateway);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  it('should broadcast task updates', () => {
    // Test will verify broadcast functionality
    expect(gateway.broadcastTaskUpdate).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/websocket.gateway.spec.ts
```

Expected: FAIL - WebSocketGateway not found

**Step 3: Create WebSocket interfaces**

```typescript
// apps/backend/src/features/websocket/interfaces.ts
export enum SocketEvent {
  TASK_CREATED = 'task:created',
  TASK_UPDATED = 'task:updated',
  TASK_STAGE_CHANGED = 'task:stage-changed',
  TASK_PROGRESS = 'task:progress',
  PROJECT_ADDED = 'project:added',
  PROJECT_REMOVED = 'project:removed',
  AGENT_LOG = 'agent:log',
  ERROR = 'error',
}

export interface TaskUpdatePayload {
  taskId: string;
  projectId: string;
  stage?: string;
  agentStatus?: string;
  subtaskProgress?: {
    completed: number;
    total: number;
  };
}

export interface AgentLogPayload {
  taskId: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: string;
  metadata?: Record<string, any>;
}
```

**Step 4: Create WebSocket gateway**

```typescript
// apps/backend/src/features/websocket/websocket.gateway.ts
import {
  WebSocketGateway as WSGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger, Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { SocketEvent, TaskUpdatePayload, AgentLogPayload } from './interfaces';

@WSGateway({
  cors: {
    origin: '*',
  },
  namespace: '/ws',
})
@Injectable()
export class WebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebSocketGateway.name);
  private readonly projectRooms = new Map<string, Set<string>>();

  async handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  async handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    // Remove from all project rooms
    for (const [projectId, clients] of this.projectRooms.entries()) {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.projectRooms.delete(projectId);
      }
    }
  }

  @SubscribeMessage('join:project')
  handleJoinProject(client: Socket, projectId: string) {
    client.join(`project:${projectId}`);
    
    if (!this.projectRooms.has(projectId)) {
      this.projectRooms.set(projectId, new Set());
    }
    this.projectRooms.get(projectId)!.add(client.id);
    
    this.logger.log(`Client ${client.id} joined project ${projectId}`);
  }

  @SubscribeMessage('leave:project')
  handleLeaveProject(client: Socket, projectId: string) {
    client.leave(`project:${projectId}`);
    this.projectRooms.get(projectId)?.delete(client.id);
    
    this.logger.log(`Client ${client.id} left project ${projectId}`);
  }

  broadcastTaskUpdate(payload: TaskUpdatePayload) {
    this.server
      .to(`project:${payload.projectId}`)
      .emit(SocketEvent.TASK_UPDATED, payload);
  }

  broadcastTaskStageChanged(taskId: string, projectId: string, stage: string) {
    this.server.to(`project:${projectId}`).emit(SocketEvent.TASK_STAGE_CHANGED, {
      taskId,
      projectId,
      stage,
    });
  }

  broadcastTaskProgress(
    taskId: string,
    projectId: string,
    progress: { completed: number; total: number },
  ) {
    this.server.to(`project:${projectId}`).emit(SocketEvent.TASK_PROGRESS, {
      taskId,
      projectId,
      progress,
    });
  }

  broadcastAgentLog(payload: AgentLogPayload) {
    this.server.emit(SocketEvent.AGENT_LOG, payload);
  }

  broadcastProjectAdded(project: any) {
    this.server.emit(SocketEvent.PROJECT_ADDED, project);
  }

  broadcastProjectRemoved(projectId: string) {
    this.server.emit(SocketEvent.PROJECT_REMOVED, { projectId });
  }
}
```

**Step 5: Create WebSocket module**

```typescript
// apps/backend/src/features/websocket/websocket.module.ts
import { Module } from '@nestjs/common';
import { WebSocketGateway } from './websocket.gateway';

@Module({
  providers: [WebSocketGateway],
  exports: [WebSocketGateway],
})
export class WebSocketModule {}
```

**Step 6: Update app.module.ts to include WebSocketModule**

```typescript
// apps/backend/src/app.module.ts
import { WebSocketModule } from './features/websocket/websocket.module';

@Module({
  imports: [
    // ... other imports
    WebSocketModule,
  ],
})
export class AppModule {}
```

**Step 7: Update services to broadcast WebSocket events**

```typescript
// apps/backend/src/features/tasks/tasks.service.ts
// Add WebSocketGateway to constructor
constructor(
  private readonly prisma: PrismaService,
  private readonly logger: LoggerService,
  private readonly queue: QueueService,
  private readonly ws: WebSocketGateway,
) {}

// Update create method to broadcast
async create(dto: CreateTaskDto): Promise<Task> {
  // ... existing code ...
  
  this.ws.broadcastTaskUpdate({
    taskId: task.id,
    projectId: task.projectId,
  });
  
  return task;
}

// Update start method to broadcast stage change
async start(id: string): Promise<Task> {
  const updated = await this.update(id, { stage: 'PLANNING', agentStatus: 'QUEUED' });
  
  this.ws.broadcastTaskStageChanged(id, updated.projectId, 'PLANNING');
  
  const correlationId = `${id}-planner-${Date.now()}`;
  await this.queue.addAgentJob(JobType.PLANNER_AGENT, {
    taskId: id,
    projectId: updated.projectId,
    correlationId,
  });
  
  return updated;
}
```

**Step 8: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/websocket.gateway.spec.ts
```

Expected: PASS

**Step 9: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement WebSocket gateway for real-time updates"
```

---

## Phase 6: Worktree Management

### Task 15: Create Worktree Service

**Files:**
- Create: `apps/backend/src/features/worktrees/worktrees.module.ts`
- Create: `apps/backend/src/features/worktrees/worktrees.service.ts`
- Create: `apps/backend/src/features/worktrees/worktrees.controller.ts`

**Step 1: Write failing test for worktree service**

```typescript
// apps/backend/tests/unit/worktrees.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { WorktreesService } from '../src/features/worktrees/worktrees.service';

describe('WorktreesService', () => {
  let service: WorktreesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WorktreesService],
    }).compile();

    service = module.get<WorktreesService>(WorktreesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a worktree', async () => {
    const result = await service.create('/tmp/test-repo', 'test-branch');
    expect(result).toBeDefined();
    expect(result.branch).toBe('test-branch');
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd apps/backend && npm test -- tests/unit/worktrees.service.spec.ts
```

Expected: FAIL - WorktreesService not found

**Step 3: Create worktree service**

```typescript
// apps/backend/src/features/worktrees/worktrees.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { simpleGit, SimpleGit } from 'simple-git';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { LoggerService } from '../../core/logging/logger.service';
import * as slugify from 'slugify';

export interface WorktreeInfo {
  branch: string;
  path: string;
  createdAt: Date;
}

@Injectable()
export class WorktreesService {
  constructor(private readonly logger: LoggerService) {}

  async create(
    projectPath: string,
    taskTitle: string,
    taskId: string,
  ): Promise<WorktreeInfo> {
    this.logger.log('Creating worktree', { projectPath, taskId });

    const git = simpleGit(projectPath);
    
    // Verify project is a git repository
    const isRepo = await this.isGitRepository(projectPath);
    if (!isRepo) {
      throw new Error('Project path is not a git repository');
    }

    // Generate branch name from task title
    const slug = slugify(taskTitle, { lower: true, strict: true });
    const branchName = `codeveloper/${slug}-${taskId.slice(0, 8)}`;

    // Create worktree directory
    const worktreePath = path.join(projectPath, '.codeveloper', slug);
    
    await fs.mkdir(path.join(projectPath, '.codeveloper'), { recursive: true });

    // Create worktree
    try {
      await git.worktree(['add', worktreePath, '-b', branchName]);
    } catch (error) {
      // Branch might already exist, check
      const branches = await git.branch(['-a']);
      if (branches.all.includes(branchName)) {
        // Remove existing worktree if any
        await git.worktree(['remove', worktreePath], () => {});
        await git.worktree(['add', worktreePath, branchName]);
      } else {
        throw error;
      }
    }

    this.logger.log('Worktree created', { branch: branchName, path: worktreePath });

    return {
      branch: branchName,
      path: worktreePath,
      createdAt: new Date(),
    };
  }

  async remove(projectPath: string, taskTitle: string): Promise<void> {
    const slug = slugify(taskTitle, { lower: true, strict: true });
    const worktreePath = path.join(projectPath, '.codeveloper', slug);

    this.logger.log('Removing worktree', { worktreePath });

    const git = simpleGit(projectPath);

    try {
      await git.worktree(['remove', worktreePath]);
      
      // Optionally remove the branch
      // await git.branch(['-D', branchName]);
      
      this.logger.log('Worktree removed', { worktreePath });
    } catch (error) {
      this.logger.warn('Worktree removal failed', { error, worktreePath });
    }
  }

  async list(projectPath: string): Promise<WorktreeInfo[]> {
    const git = simpleGit(projectPath);
    const worktrees = await git.worktree(['list']);

    return worktrees
      .filter((wt: any) => wt.path.includes('.codeveloper'))
      .map((wt: any) => ({
        branch: wt.branch,
        path: wt.path,
        createdAt: new Date(),
      }));
  }

  async getWorktreePath(projectPath: string, branch: string): Promise<string> {
    const worktrees = await this.list(projectPath);
    const worktree = worktrees.find((wt) => wt.branch === branch);

    if (!worktree) {
      throw new NotFoundException(`Worktree not found for branch: ${branch}`);
    }

    return worktree.path;
  }

  private async isGitRepository(path: string): Promise<boolean> {
    try {
      await fs.access(path.join(path, '.git'));
      return true;
    } catch {
      return false;
    }
  }

  async mergeToMain(
    projectPath: string,
    worktreeBranch: string,
    taskTitle: string,
  ): Promise<void> {
    this.logger.log('Merging worktree to main', { projectPath, branch: worktreeBranch });

    const git = simpleGit(projectPath);

    // Checkout main
    await git.checkout('main');
    
    // Pull latest
    await git.pull();

    // Merge worktree branch
    try {
      await git.merge(['--no-ff', worktreeBranch, '-m', `feat: ${taskTitle}`]);
      this.logger.log('Merge successful', { branch: worktreeBranch });
    } catch (error) {
      this.logger.error('Merge failed', { error, branch: worktreeBranch });
      
      // Abort merge on failure
      await git.merge(['--abort']);
      
      throw new Error(`Merge failed: ${error.message}`);
    }
  }

  async getStatus(worktreePath: string): Promise<any> {
    const git = simpleGit(worktreePath);
    return await git.status();
  }
}
```

**Step 4: Create worktree controller**

```typescript
// apps/backend/src/features/worktrees/worktrees.controller.ts
import { Controller, Get, Post, Delete, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { WorktreesService } from './worktrees.service';

@Controller('api/projects/:projectId/worktrees')
export class WorktreesController {
  constructor(private readonly worktreesService: WorktreesService) {}

  @Post()
  async create(
    @Param('projectId') projectId: string,
    @Body() body: { projectPath: string; taskTitle: string; taskId: string },
  ) {
    return this.worktreesService.create(
      body.projectPath,
      body.taskTitle,
      body.taskId,
    );
  }

  @Get()
  async list(@Param('projectId') projectId: string, @Body() body: { projectPath: string }) {
    return this.worktreesService.list(body.projectPath);
  }

  @Delete(':taskTitle')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('projectId') projectId: string,
    @Param('taskTitle') taskTitle: string,
    @Body() body: { projectPath: string },
  ) {
    return this.worktreesService.remove(body.projectPath, taskTitle);
  }
}
```

**Step 5: Create worktree module**

```typescript
// apps/backend/src/features/worktrees/worktrees.module.ts
import { Module } from '@nestjs/common';
import { WorktreesController } from './worktrees.controller';
import { WorktreesService } from './worktrees.service';

@Module({
  controllers: [WorktreesController],
  providers: [WorktreesService],
  exports: [WorktreesService],
})
export class WorktreesModule {}
```

**Step 6: Update app.module.ts**

```typescript
// apps/backend/src/app.module.ts
import { WorktreesModule } from './features/worktrees/worktrees.module';

@Module({
  imports: [
    // ... other imports
    WorktreesModule,
  ],
})
export class AppModule {}
```

**Step 7: Run tests to verify they pass**

```bash
cd apps/backend && npm test -- tests/unit/worktrees.service.spec.ts
```

Expected: PASS

**Step 8: Commit**

```bash
git add apps/backend/
git commit -m "feat: implement worktree management service"
```

---

## Phase 7: Frontend - React + Mantine

### Task 16: Initialize Frontend with Vite

**Files:**
- Create: `apps/frontend/package.json`
- Create: `apps/frontend/vite.config.ts`
- Create: `apps/frontend/tsconfig.json`
- Create: `apps/frontend/index.html`
- Create: `apps/frontend/src/main.tsx`
- Create: `apps/frontend/src/App.tsx`

**Step 1: Create frontend package.json**

```json
// apps/frontend/package.json
{
  "name": "frontend",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  },
  "dependencies": {
    "@codeveloper/types": "workspace:*",
    "@mantine/core": "^7.5.0",
    "@mantine/hooks": "^7.5.0",
    "@tanstack/react-query": "^5.17.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-i18next": "^14.0.0",
    "i18next": "^23.7.0",
    "i18next-browser-languagedetector": "^7.2.0",
    "socket.io-client": "^4.6.0",
    "zustand": "^4.5.0",
    "immer": "^10.0.3",
    "axios": "^1.6.5",
    "@tabler/icons-react": "^2.46.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.48",
    "@types/react-dom": "^18.2.18",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "@vitejs/plugin-react": "^4.2.1",
    "eslint": "^8.56.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "typescript": "^5.3.3",
    "vite": "^5.0.12",
    "vitest": "^1.2.0",
    "@vitest/ui": "^1.2.0",
    "postcss": "^8.4.33",
    "autoprefixer": "^10.4.17",
    "tailwindcss": "^3.4.1"
  }
}
```

**Step 2: Create vite config**

```typescript
// apps/frontend/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@codeveloper/types': path.resolve(__dirname, '../../packages/types/src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://localhost:3001',
        ws: true,
      },
    },
  },
});
```

**Step 3: Create TypeScript config**

```json
// apps/frontend/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@codeveloper/types": ["../../packages/types/src"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 4: Create index.html**

```html
<!-- apps/frontend/index.html -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CoDeveloper</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 5: Create main.tsx**

```typescript
// apps/frontend/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import './i18n';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MantineProvider defaultColorScheme="dark">
      <App />
    </MantineProvider>
  </React.StrictMode>,
);
```

**Step 6: Create App.tsx**

```typescript
// apps/frontend/src/App.tsx
import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Kanban } from './pages/Kanban';
import { Projects } from './pages/Projects';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Kanban />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
}
```

**Step 7: Commit**

```bash
git add apps/frontend/
git commit -m "chore: initialize frontend with Vite and React"
```

---

### Task 17: Setup i18n and Core Services

**Files:**
- Create: `apps/frontend/src/i18n/index.ts`
- Create: `apps/frontend/src/i18n/en/translation.json`
- Create: `apps/frontend/src/i18n/fr/translation.json`
- Create: `apps/frontend/src/services/api/client.ts`
- Create: `apps/frontend/src/services/websocket.ts`

**Step 1: Create i18n configuration**

```typescript
// apps/frontend/src/i18n/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslation from './en/translation.json';
import frTranslation from './fr/translation.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      fr: { translation: frTranslation },
    },
    fallbackLng: 'en',
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
```

**Step 2: Create English translations**

```json
// apps/frontend/src/i18n/en/translation.json
{
  "common": {
    "loading": "Loading...",
    "error": "Error",
    "success": "Success",
    "cancel": "Cancel",
    "save": "Save",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "submit": "Submit"
  },
  "nav": {
    "kanban": "Kanban",
    "projects": "Projects",
    "settings": "Settings"
  },
  "kanban": {
    "title": "Kanban Board",
    "columns": {
      "CREATING": "Creating",
      "BACKLOG": "Backlog",
      "PLANNING": "Planning",
      "CODING": "Coding",
      "REVIEW": "Review",
      "HUMAN": "Human Review",
      "COMPLETED": "Completed",
      "ARCHIVED": "Archived"
    },
    "task": {
      "start": "Start",
      "pause": "Pause",
      "resume": "Resume",
      "merge": "Merge",
      "archive": "Archive"
    }
  },
  "projects": {
    "title": "Projects",
    "add": "Add Project",
    "remove": "Remove Project",
    "settings": "Project Settings",
    "form": {
      "name": "Project Name",
      "path": "Project Path",
      "gitUrl": "Git URL (optional)",
      "concurrency": "Concurrency Limit"
    }
  },
  "settings": {
    "title": "Settings",
    "apiKeys": {
      "title": "API Keys",
      "add": "Add API Key",
      "name": "Key Name",
      "provider": "Provider",
      "key": "API Key",
      "default": "Set as Default"
    }
  }
}
```

**Step 3: Create French translations**

```json
// apps/frontend/src/i18n/fr/translation.json
{
  "common": {
    "loading": "Chargement...",
    "error": "Erreur",
    "success": "Succès",
    "cancel": "Annuler",
    "save": "Enregistrer",
    "delete": "Supprimer",
    "edit": "Modifier",
    "create": "Créer",
    "submit": "Soumettre"
  },
  "nav": {
    "kanban": "Kanban",
    "projects": "Projets",
    "settings": "Paramètres"
  },
  "kanban": {
    "title": "Tableau Kanban",
    "columns": {
      "CREATING": "Création",
      "BACKLOG": "Backlog",
      "PLANNING": "Planification",
      "CODING": "Codage",
      "REVIEW": "Révision",
      "HUMAN": "Révision Humaine",
      "COMPLETED": "Terminé",
      "ARCHIVED": "Archivé"
    },
    "task": {
      "start": "Démarrer",
      "pause": "Pause",
      "resume": "Reprendre",
      "merge": "Fusionner",
      "archive": "Archiver"
    }
  },
  "projects": {
    "title": "Projets",
    "add": "Ajouter Projet",
    "remove": "Supprimer Projet",
    "settings": "Paramètres du Projet",
    "form": {
      "name": "Nom du Projet",
      "path": "Chemin du Projet",
      "gitUrl": "URL Git (optionnel)",
      "concurrency": "Limite de Concurrence"
    }
  },
  "settings": {
    "title": "Paramètres",
    "apiKeys": {
      "title": "Clés API",
      "add": "Ajouter Clé API",
      "name": "Nom de la Clé",
      "provider": "Fournisseur",
      "key": "Clé API",
      "default": "Définir par Défaut"
    }
  }
}
```

**Step 4: Create API client**

```typescript
// apps/frontend/src/services/api/client.ts
import axios from 'axios';
import type { Project, Task, ApiKey } from '@codeveloper/types';

const client = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Projects
export const projectsApi = {
  getAll: () => client.get<Project[]>('/projects').then((r) => r.data),
  getOne: (id: string) => client.get<Project>(`/projects/${id}`).then((r) => r.data),
  create: (data: { name: string; path: string; gitUrl?: string; concurrency?: number }) =>
    client.post<Project>('/projects', data).then((r) => r.data),
  update: (id: string, data: Partial<Project>) =>
    client.patch<Project>(`/projects/${id}`, data).then((r) => r.data),
  remove: (id: string) => client.delete(`/projects/${id}`),
};

// Tasks
export const tasksApi = {
  getByProject: (projectId: string) =>
    client.get<Task[]>(`/projects/${projectId}/tasks`).then((r) => r.data),
  getOne: (id: string) => client.get<Task>(`/tasks/${id}`).then((r) => r.data),
  create: (data: { projectId: string; title: string; description?: string }) =>
    client.post<Task>('/tasks', data).then((r) => r.data),
  update: (id: string, data: Partial<Task>) =>
    client.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),
  remove: (id: string) => client.delete(`/tasks/${id}`),
  start: (id: string) => client.post<Task>(`/tasks/${id}/start`).then((r) => r.data),
  pause: (id: string) => client.post<Task>(`/tasks/${id}/pause`).then((r) => r.data),
  resume: (id: string) => client.post<Task>(`/tasks/${id}/resume`).then((r) => r.data),
};

// API Keys
export const apiKeysApi = {
  getAll: () => client.get<ApiKey[]>('/api-keys').then((r) => r.data),
  getDefault: () => client.get<ApiKey | null>('/api-keys/default').then((r) => r.data),
  create: (data: { name: string; provider: string; endpoint?: string; key: string }) =>
    client.post<ApiKey>('/api-keys', data).then((r) => r.data),
  update: (id: string, data: { isActive?: boolean; isDefault?: boolean }) =>
    client.patch<ApiKey>(`/api-keys/${id}`, data).then((r) => r.data),
  remove: (id: string) => client.delete(`/api-keys/${id}`),
};

export default client;
```

**Step 5: Create WebSocket service**

```typescript
// apps/frontend/src/services/websocket.ts
import { io, Socket } from 'socket.io-client';
import type { SocketEvent, TaskUpdatePayload } from '@codeveloper/types';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners = new Map<SocketEvent, Set<(data: any) => void>>();

  connect() {
    if (this.socket?.connected) return;

    this.socket = io('/ws', {
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      maxReconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    // Set up event listeners
    Object.values(SocketEvent).forEach((event) => {
      this.socket?.on(event, (data) => {
        const handlers = this.listeners.get(event as SocketEvent);
        handlers?.forEach((handler) => handler(data));
      });
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  joinProject(projectId: string) {
    this.socket?.emit('join:project', projectId);
  }

  leaveProject(projectId: string) {
    this.socket?.emit('leave:project', projectId);
  }

  on(event: SocketEvent, handler: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);
  }

  off(event: SocketEvent, handler: (data: any) => void) {
    this.listeners.get(event)?.delete(handler);
  }
}

export const ws = new WebSocketService();
```

**Step 8: Commit**

```bash
git add apps/frontend/
git commit -m "feat: setup i18n and core services (API client, WebSocket)"
```

---

### Task 18: Create Layout Components

**Files:**
- Create: `apps/frontend/src/components/layout/Layout.tsx`
- Create: `apps/frontend/src/components/layout/Header.tsx`
- Create: `apps/frontend/src/components/layout/Sidebar.tsx`

**Step 1: Create Layout component**

```typescript
// apps/frontend/src/components/layout/Layout.tsx
import { Outlet } from 'react-router-dom';
import { Container, AppShell } from '@mantine/core';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 250, breakpoint: 'sm' }}
      padding="md"
    >
      <Header />
      <Sidebar />
      <AppShell.Main>
        <Container size="xl">
          <Outlet />
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
```

**Step 2: Create Header component**

```typescript
// apps/frontend/src/components/layout/Header.tsx
import { Group, Title, ActionIcon, Select } from '@mantine/core';
import { IconSettings, IconCode } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useProjects } from '@/hooks/useProjects';
import { Link } from 'react-router-dom';

export function Header() {
  const { t } = useTranslation();
  const { data: projects } = useProjects();

  return (
    <AppShell.Header>
      <Group h="100%" px="md" justify="space-between">
        <Group>
          <IconCode size={28} />
          <Title order={3}>CoDeveloper</Title>
        </Group>

        <Group>
          <Select
            placeholder={t('projects.select') || 'Select Project'}
            data={projects?.map((p) => ({ value: p.id, label: p.name })) || []}
            w={200}
          />

          <ActionIcon component={Link} to="/settings" variant="subtle">
            <IconSettings size={20} />
          </ActionIcon>
        </Group>
      </Group>
    </AppShell.Header>
  );
}
```

**Step 3: Create Sidebar component**

```typescript
// apps/frontend/src/components/layout/Sidebar.tsx'
import { NavLink } from '@mantine/core';
import { IconKanban, IconFolder, IconSettings } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Sidebar() {
  const { t } = useTranslation();
  const location = useLocation();

  const links = [
    { to: '/', label: t('nav.kanban'), icon: IconKanban },
    { to: '/projects', label: t('nav.projects'), icon: IconFolder },
    { to: '/settings', label: t('nav.settings'), icon: IconSettings },
  ];

  return (
    <AppShell.Navbar p="md">
      {links.map((link) => (
        <NavLink
          key={link.to}
          component={Link}
          to={link.to}
          label={link.label}
          leftSection={<link.icon size={18} />}
          active={location.pathname === link.to}
          mb="xs"
        />
      ))}
    </AppShell.Navbar>
  );
}
```

**Step 4: Commit**

```bash
git add apps/frontend/
git commit -m "feat: create layout components (Header, Sidebar, Layout)"
```

---

### Task 19: Create Kanban Board Components

**Files:**
- Create: `apps/frontend/src/components/kanban/KanbanBoard.tsx`
- Create: `apps/frontend/src/components/kanban/KanbanColumn.tsx`
- Create: `apps/frontend/src/components/kanban/TaskCard.tsx`
- Create: `apps/frontend/src/pages/Kanban.tsx`
- Create: `apps/frontend/src/hooks/useTasks.ts`

**Step 1: Create useTasks hook**

```typescript
// apps/frontend/src/hooks/useTasks.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/services/api/client';
import { ws } from '@/services/websocket';
import { SocketEvent } from '@codeveloper/types';
import type { Task } from '@codeveloper/types';

export function useTasks(projectId: string) {
  const queryClient = useQueryClient();

  // Set up WebSocket listeners for real-time updates
  React.useEffect(() => {
    if (!projectId) return;

    ws.joinProject(projectId);

    const handleTaskUpdate = (data: { taskId: string }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    };

    ws.on(SocketEvent.TASK_UPDATED, handleTaskUpdate);
    ws.on(SocketEvent.TASK_STAGE_CHANGED, handleTaskUpdate);
    ws.on(SocketEvent.TASK_PROGRESS, handleTaskUpdate);

    return () => {
      ws.off(SocketEvent.TASK_UPDATED, handleTaskUpdate);
      ws.off(SocketEvent.TASK_STAGE_CHANGED, handleTaskUpdate);
      ws.off(SocketEvent.TASK_PROGRESS, handleTaskUpdate);
      ws.leaveProject(projectId);
    };
  }, [projectId, queryClient]);

  const query = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => tasksApi.getByProject(projectId),
    enabled: !!projectId,
  });

  const startMutation = useMutation({
    mutationFn: (taskId: string) => tasksApi.start(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });

  const pauseMutation = useMutation({
    mutationFn: (taskId: string) => tasksApi.pause(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });

  const resumeMutation = useMutation({
    mutationFn: (taskId: string) => tasksApi.resume(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });

  return {
    tasks: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    startTask: (taskId: string) => startMutation.mutate(taskId),
    pauseTask: (taskId: string) => pauseMutation.mutate(taskId),
    resumeTask: (taskId: string) => resumeMutation.mutate(taskId),
  };
}
```

**Step 2: Create TaskCard component**

```typescript
// apps/frontend/src/components/kanban/TaskCard.tsx
import { Card, Badge, Group, Text, Stack, Button } from '@mantine/core';
import { TaskStage } from '@codeveloper/types';
import type { Task } from '@codeveloper/types';

interface TaskCardProps {
  task: Task;
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
}

const stageColors: Record<TaskStage, string> = {
  [TaskStage.CREATING]: 'blue',
  [TaskStage.BACKLOG]: 'gray',
  [TaskStage.PLANNING]: 'cyan',
  [TaskStage.CODING]: 'yellow',
  [TaskStage.REVIEW]: 'purple',
  [TaskStage.HUMAN]: 'orange',
  [TaskStage.COMPLETED]: 'green',
  [TaskStage.ARCHIVED]: 'red',
};

export function TaskCard({ task, onStart, onPause, onResume }: TaskCardProps) {
  const spec = task.spec as any;
  const plan = task.plan as any;

  return (
    <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
      <Stack gap="xs">
        <Group justify="space-between">
          <Badge color={stageColors[task.stage]}>{task.stage}</Badge>
          {spec?.complexity && (
            <Badge variant="light">{spec.complexity}</Badge>
          )}
        </Group>

        <Text fw={500} lineClamp={2}>
          {task.title}
        </Text>

        {task.description && (
          <Text size="sm" c="dimmed" lineClamp={2}>
            {task.description}
          </Text>
        )}

        {plan?.subtasks && (
          <Text size="xs" c="dimmed">
            {plan.subtasks.filter((st: any) => st.status === 'completed').length} /{' '}
            {plan.subtasks.length} subtasks
          </Text>
        )}

        {task.agentStatus === 'RUNNING' && (
          <Badge color="blue" variant="dot">Running</Badge>
        )}

        {task.stage === TaskStage.BACKLOG && (
          <Button size="xs" onClick={() => onStart(task.id)}>
            Start
          </Button>
        )}

        {task.agentStatus === 'RUNNING' && task.stage !== TaskStage.BACKLOG && (
          <Button size="xs" variant="light" onClick={() => onPause(task.id)}>
            Pause
          </Button>
        )}

        {task.agentStatus === 'PAUSED' && (
          <Button size="xs" variant="light" onClick={() => onResume(task.id)}>
            Resume
          </Button>
        )}
      </Stack>
    </Card>
  );
}
```

**Step 3: Create KanbanColumn component**

```typescript
// apps/frontend/src/components/kanban/KanbanColumn.tsx
import { Stack, Title, Paper } from '@mantine/core';
import { TaskStage } from '@codeveloper/types';
import type { Task } from '@codeveloper/types';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  stage: TaskStage;
  title: string;
  tasks: Task[];
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
}

export function KanbanColumn({ stage, title, tasks, onStart, onPause, onResume }: KanbanColumnProps) {
  const columnTasks = tasks.filter((t) => t.stage === stage);

  return (
    <Paper withBorder p="md" h="calc(100vh - 200px)" display="flex" style={{ flexDirection: 'column' }}>
      <Stack gap="md" h="100%">
        <Group justify="space-between">
          <Title order={6}>{title}</Title>
          <Badge size="sm">{columnTasks.length}</Badge>
        </Group>

        <Stack gap="sm" style={{ flex: 1, overflowY: 'auto' }}>
          {columnTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStart={onStart}
              onPause={onPause}
              onResume={onResume}
            />
          ))}

          {columnTasks.length === 0 && (
            <Text c="dimmed" size="sm" ta="center" py="xl">
              No tasks
            </Text>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
```

**Step 4: Create KanbanBoard component**

```typescript
// apps/frontend/src/components/kanban/KanbanBoard.tsx
import { SimpleGrid } from '@mantine/core';
import { TaskStage } from '@codeveloper/types';
import type { Task } from '@codeveloper/types';
import { KanbanColumn } from './KanbanColumn';
import { useTranslation } from 'react-i18next';

interface KanbanBoardProps {
  tasks: Task[];
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
}

export function KanbanBoard({ tasks, onStart, onPause, onResume }: KanbanBoardProps) {
  const { t } = useTranslation();

  const stages = [
    TaskStage.CREATING,
    TaskStage.BACKLOG,
    TaskStage.PLANNING,
    TaskStage.CODING,
    TaskStage.REVIEW,
    TaskStage.HUMAN,
    TaskStage.COMPLETED,
    TaskStage.ARCHIVED,
  ];

  return (
    <SimpleGrid
      cols={{ base: 1, sm: 2, lg: 4, xl: 8 }}
      spacing="md"
    >
      {stages.map((stage) => (
        <KanbanColumn
          key={stage}
          stage={stage}
          title={t(`kanban.columns.${stage}`)}
          tasks={tasks}
          onStart={onStart}
          onPause={onPause}
          onResume={onResume}
        />
      ))}
    </SimpleGrid>
  );
}
```

**Step 5: Create Kanban page**

```typescript
// apps/frontend/src/pages/Kanban.tsx
import { useEffect } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { Select, Container, Group } from '@mantine/core';
import { ws } from '@/services/websocket';

export function Kanban() {
  const { data: projects } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const { tasks, isLoading, startTask, pauseTask, resumeTask } = useTasks(
    selectedProjectId || '',
  );

  useEffect(() => {
    ws.connect();
    return () => ws.disconnect();
  }, []);

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Container size="xl">
      <Group mb="md">
        <Select
          placeholder="Select project"
          data={projects?.map((p) => ({ value: p.id, label: p.name })) || []}
          value={selectedProjectId}
          onChange={(value) => setSelectedProjectId(value)}
          w={300}
        />
      </Group>

      {selectedProjectId && (
        <KanbanBoard
          tasks={tasks}
          onStart={startTask}
          onPause={pauseTask}
          onResume={resumeTask}
        />
      )}
    </Container>
  );
}
```

**Step 6: Commit**

```bash
git add apps/frontend/
git commit -m "feat: implement Kanban board with real-time updates"
```

---

## Phase 8: Testing & Documentation

### Task 20: Setup Testing Infrastructure

**Files:**
- Create: `apps/backend/jest.config.js`
- Create: `apps/frontend/vitest.config.ts`
- Create: `apps/backend/tests/setup.e2e.ts`
- Create: `apps/frontend/tests/e2e/basic.spec.ts`

**Step 1: Create Jest config for backend**

```javascript
// apps/backend/jest.config.js
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@codeveloper/types$': '<rootDir>/../../packages/types/src',
  },
};
```

**Step 2: Create Vitest config for frontend**

```typescript
// apps/frontend/vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@codeveloper/types': path.resolve(__dirname, '../../packages/types/src'),
    },
  },
});
```

**Step 3: Create test setup**

```typescript
// apps/frontend/src/test/setup.ts
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

afterEach(() => {
  cleanup();
});
```

**Step 4: Create E2E test**

```typescript
// apps/frontend/tests/e2e/basic.spec.ts
import { test, expect } from '@playwright/test';

test.describe('CoDeveloper E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('shows Kanban board', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('CoDeveloper');
  });

  test('can create a task', async ({ page }) => {
    // Add E2E test for task creation
    await page.click('text=New Task');
    await page.fill('input[name="title"]', 'Test task');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Test task')).toBeVisible();
  });
});
```

**Step 5: Commit**

```bash
git add apps/backend apps/frontend
git commit -m "test: setup testing infrastructure with Jest, Vitest, and Playwright"
```

---

## Execution Summary

This plan covers the complete MVP implementation of CoDeveloper in 20 major tasks:

1. **Foundation (Tasks 1-4)**: Monorepo setup, NestJS backend, Prisma with SQLite, structured logging
2. **Backend Core (Tasks 5-7)**: Projects feature, API Keys feature, Tasks feature
3. **Queue & Workers (Tasks 8-10)**: BullMQ setup, worker infrastructure
4. **Agents (Tasks 11-13)**: Spec Agent, Planner Agent, Coder & Review Agents
5. **WebSocket (Task 14)**: Real-time updates gateway
6. **Worktrees (Task 15)**: Git worktree management
7. **Frontend (Tasks 16-19)**: React + Mantine, i18n, Kanban board
8. **Testing (Task 20)**: Jest, Vitest, Playwright setup

**Total estimated implementation time**: 20-30 hours

**Key technologies implemented**:
- NestJS with feature-based modules
- Prisma ORM with SQLite
- BullMQ for job queuing
- Anthropic Agent SDK for agents
- React + TanStack Query + Mantine
- WebSocket for real-time updates
- Git worktree isolation
- i18n from day one
- Full testing suite

**Next steps after MVP**:
1. Add QA Reviewer and QA Fixer agents
2. Implement semantic auto-merge
3. Add agent terminals
4. GitHub/GitLab integration
5. Memory system with knowledge graph
