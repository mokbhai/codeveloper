-- CreateIndex
CREATE INDEX "ApiKey_isActive_idx" ON "ApiKey"("isActive");

-- CreateIndex
CREATE INDEX "Task_agentStatus_idx" ON "Task"("agentStatus");

-- CreateIndex
CREATE INDEX "Task_priority_idx" ON "Task"("priority");

-- CreateTrigger for auto-updating updatedAt timestamp on Project
-- Uses UPDATE OF to avoid recursion - only fires when other columns change
CREATE TRIGGER "Project_updatedAt_trigger"
  AFTER UPDATE OF name, path, gitUrl, isActive, concurrency ON "Project"
  FOR EACH ROW
  WHEN NEW.updatedAt IS NULL OR NEW.updatedAt <= OLD.updatedAt
  BEGIN
    UPDATE "Project" SET "updatedAt" = (strftime('%Y-%m-%dT%H:%M:%f', 'now')) WHERE rowid = NEW.rowid;
  END;

-- CreateTrigger for auto-updating updatedAt timestamp on Task
CREATE TRIGGER "Task_updatedAt_trigger"
  AFTER UPDATE OF title, description, stage, isolation, branch, spec, plan, implementation, qaResult, agentStatus, workerId, retryCount, lastError, priority ON "Task"
  FOR EACH ROW
  WHEN NEW.updatedAt IS NULL OR NEW.updatedAt <= OLD.updatedAt
  BEGIN
    UPDATE "Task" SET "updatedAt" = (strftime('%Y-%m-%dT%H:%M:%f', 'now')) WHERE rowid = NEW.rowid;
  END;

