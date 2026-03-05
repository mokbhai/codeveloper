#!/bin/bash
# Ralph Parallel - Multi-worker Autonomous AI Agent Loop
# Usage: ./ralph-parallel.sh [max_iterations]
#
# This script runs multiple Claude Code workers in parallel using git worktrees.
# Each worker processes independent tasks from prd.json.

set -e

MAX_ITERATIONS=${1:-50}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
PRD_FILE="$PROJECT_ROOT/prd.json"
PROGRESS_FILE="$PROJECT_ROOT/progress.txt"
LOCK_FILE="$PROJECT_ROOT/.ralph-lock"
WORKTREE_DIR="$PROJECT_ROOT/.ralph-worktrees"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }
log_worker() { echo -e "${CYAN}[WORKER $1]${NC} $2"; }

# Check dependencies
if ! command -v jq &> /dev/null; then
    log_error "jq is required. Install with: brew install jq (macOS) or apt-get install jq (Linux)"
    exit 1
fi

if ! command -v claude &> /dev/null; then
    log_error "claude CLI is required"
    exit 1
fi

# Check PRD exists
if [ ! -f "$PRD_FILE" ]; then
    log_error "prd.json not found at: $PRD_FILE"
    exit 1
fi

# Check if parallel is enabled
PARALLEL_ENABLED=$(jq -r '.parallelConfig.enabled // false' "$PRD_FILE")
if [ "$PARALLEL_ENABLED" != "true" ]; then
    log_info "Parallel execution not enabled. Running sequential Ralph..."
    exec "$SCRIPT_DIR/ralph.sh" "$MAX_ITERATIONS"
fi

MAX_WORKERS=$(jq -r '.parallelConfig.maxWorkers // 4' "$PRD_FILE")
USE_WORKTREES=$(jq -r '.parallelConfig.useWorktrees // true' "$PRD_FILE")

# Create directories
mkdir -p "$WORKTREE_DIR"

# File locking for shared state
acquire_lock() {
    local max_wait=30
    local waited=0
    while [ -f "$LOCK_FILE" ]; do
        if [ $waited -ge $max_wait ]; then
            log_error "Could not acquire lock after ${max_wait}s"
            return 1
        fi
        sleep 1
        waited=$((waited + 1))
    done
    echo $$ > "$LOCK_FILE"
    return 0
}

release_lock() {
    rm -f "$LOCK_FILE"
}

# Get tasks with satisfied dependencies
get_available_tasks() {
    local prd_content
    prd_content=$(cat "$PRD_FILE")

    # Get all incomplete task IDs
    local incomplete_tasks
    incomplete_tasks=$(echo "$prd_content" | jq -r '.userStories[] | select(.passes == false) | .id')

    # For each incomplete task, check if dependencies are met
    local available_tasks=""
    for task_id in $incomplete_tasks; do
        local dependencies
        dependencies=$(echo "$prd_content" | jq -r ".userStories[] | select(.id == \"$task_id\") | .dependencies // [] | .[]" 2>/dev/null || echo "")

        local all_satisfied=true
        for dep_id in $dependencies; do
            local dep_passes
            dep_passes=$(echo "$prd_content" | jq -r ".userStories[] | select(.id == \"$dep_id\") | .passes // false")
            if [ "$dep_passes" != "true" ]; then
                all_satisfied=false
                break
            fi
        done

        if [ "$all_satisfied" = true ]; then
            if [ -n "$available_tasks" ]; then
                available_tasks="$available_tasks $task_id"
            else
                available_tasks="$task_id"
            fi
        fi
    done

    echo "$available_tasks"
}

# Get task details
get_task_details() {
    local task_id="$1"
    jq -r ".userStories[] | select(.id == \"$task_id\")" "$PRD_FILE"
}

# Check if task can run in parallel
can_run_parallel() {
    local task_id="$1"
    local can_parallel
    can_parallel=$(jq -r ".userStories[] | select(.id == \"$task_id\") | .canRunInParallel // false" "$PRD_FILE")
    [ "$can_parallel" = "true" ]
}

# Create worktree for worker
create_worktree() {
    local worker_id="$1"
    local worktree_path="$WORKTREE_DIR/worker-$worker_id"
    local base_branch
    base_branch=$(jq -r '.branchName // "main"' "$PRD_FILE")

    if [ -d "$worktree_path" ]; then
        log_worker "$worker_id" "Worktree already exists, reusing..."
        return 0
    fi

    log_worker "$worker_id" "Creating worktree at $worktree_path"
    git -C "$PROJECT_ROOT" worktree add -b "ralph/worker-$worker_id" "$worktree_path" "$base_branch" 2>/dev/null || \
        git -C "$PROJECT_ROOT" worktree add "$worktree_path" "$base_branch" 2>/dev/null || \
        { log_error "Failed to create worktree"; return 1; }

    # Copy Ralph files to worktree
    mkdir -p "$worktree_path/scripts/ralph"
    cp "$SCRIPT_DIR/CLAUDE.md" "$worktree_path/scripts/ralph/"
    cp "$SCRIPT_DIR/review-CLAUDE.md" "$worktree_path/scripts/ralph/" 2>/dev/null || true

    return 0
}

# Remove worktree after completion
remove_worktree() {
    local worker_id="$1"
    local worktree_path="$WORKTREE_DIR/worker-$worker_id"

    if [ -d "$worktree_path" ]; then
        log_worker "$worker_id" "Removing worktree..."
        git -C "$PROJECT_ROOT" worktree remove "$worktree_path" --force 2>/dev/null || true
        git -C "$PROJECT_ROOT" branch -D "ralph/worker-$worker_id" 2>/dev/null || true
    fi
}

# Merge worktree changes back
merge_worktree() {
    local worker_id="$1"
    local worktree_path="$WORKTREE_DIR/worker-$worker_id"
    local target_branch
    target_branch=$(jq -r '.branchName // "main"' "$PRD_FILE")

    log_worker "$worker_id" "Merging changes to $target_branch..."

    # Get current branch
    local current_branch
    current_branch=$(git -C "$worktree_path" branch --show-current)

    # Switch to target branch
    git -C "$PROJECT_ROOT" checkout "$target_branch" 2>/dev/null || true

    # Merge worker branch
    git -C "$PROJECT_ROOT" merge "$current_branch" --no-edit -m "merge(worker-$worker_id): Merge parallel worker changes" 2>/dev/null || {
        log_warning "Merge conflict detected, attempting rebase..."
        git -C "$PROJECT_ROOT" rebase --abort 2>/dev/null || true
        return 1
    }

    return 0
}

# Run a single worker
run_worker() {
    local worker_id="$1"
    local task_id="$2"
    local worktree_path="$WORKTREE_DIR/worker-$worker_id"

    log_worker "$worker_id" "Starting task: $task_id"

    # Create worktree
    if ! create_worktree "$worker_id"; then
        return 1
    fi

    # Create single-task prd.json for this worker
    local task_prd="$worktree_path/prd.json"
    jq --arg task_id "$task_id" '
        .userStories = [.userStories[] | select(.id == $task_id)]
    ' "$PRD_FILE" > "$task_prd"

    # Copy progress file
    cp "$PROGRESS_FILE" "$worktree_path/progress.txt" 2>/dev/null || true

    # Run Claude in worktree
    local output
    output=$(cd "$worktree_path" && claude --dangerously-skip-permissions --model "glm-4.7" --print < "$worktree_path/scripts/ralph/CLAUDE.md" 2>&1) || true

    log_worker "$worker_id" "Task output:"
    echo "$output"

    # Check completion
    if echo "$output" | grep -q "<promise>COMPLETE</promise>"; then
        log_worker "$worker_id" "Task completed successfully"

        # Update main prd.json
        acquire_lock
        jq --arg task_id "$task_id" '(.userStories[] | select(.id == $task_id)).passes = true' "$PRD_FILE" > "${PRD_FILE}.tmp"
        mv "${PRD_FILE}.tmp" "$PRD_FILE"
        release_lock

        # Merge changes back
        if ! merge_worktree "$worker_id"; then
            log_worker "$worker_id" "Merge failed, manual intervention required"
            return 1
        fi

        # Update progress file from worktree
        if [ -f "$worktree_path/progress.txt" ]; then
            # Append new entries to main progress file
            grep -A 20 "## $(date +%Y)" "$worktree_path/progress.txt" >> "$PROGRESS_FILE" 2>/dev/null || true
        fi

        return 0
    fi

    log_worker "$worker_id" "Task did not complete"
    return 1
}

# Cleanup function
cleanup() {
    log_info "Cleaning up worktrees..."
    for worker_dir in "$WORKTREE_DIR"/worker-*; do
        if [ -d "$worker_dir" ]; then
            local worker_id=$(basename "$worker_dir" | sed 's/worker-//')
            remove_worktree "$worker_id"
        fi
    done
    release_lock
}

trap cleanup EXIT

# Show status
echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                Ralph Parallel - Agent Loop                     ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

PROJECT_NAME=$(jq -r '.project // "Unknown"' "$PRD_FILE")
TARGET_BRANCH=$(jq -r '.branchName // "main"' "$PRD_FILE")

log_info "Project: $PROJECT_NAME"
log_info "Branch: $TARGET_BRANCH"
log_info "Max workers: $MAX_WORKERS"
log_info "Using worktrees: $USE_WORKTREES"
echo ""

# Switch to target branch
CURRENT_BRANCH=$(git -C "$PROJECT_ROOT" branch --show-current 2>/dev/null || echo "")
if [ "$CURRENT_BRANCH" != "$TARGET_BRANCH" ]; then
    log_info "Switching to branch: $TARGET_BRANCH"
    git -C "$PROJECT_ROOT" checkout "$TARGET_BRANCH" 2>/dev/null || \
        git -C "$PROJECT_ROOT" checkout -b "$TARGET_BRANCH"
fi

# Count tasks
REMAINING=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
COMPLETED=$(jq '[.userStories[] | select(.passes == true)] | length' "$PRD_FILE")
TOTAL=$(jq '.userStories | length' "$PRD_FILE")

log_info "Task Status: $COMPLETED/$TOTAL completed, $REMAINING remaining"
echo ""

if [ "$REMAINING" -eq 0 ]; then
    log_success "All tasks complete!"
    exit 0
fi

log_info "Starting parallel Ralph loop - Max iterations: $MAX_ITERATIONS"
echo ""

# Main parallel loop
for i in $(seq 1 $MAX_ITERATIONS); do
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${BLUE}  Parallel Iteration $i of $MAX_ITERATIONS${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    # Get available tasks
    available_tasks=$(get_available_tasks)

    if [ -z "$available_tasks" ]; then
        log_warning "No tasks available (dependencies not met or all complete)"

        # Check if all tasks are done
        REMAINING=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
        if [ "$REMAINING" -eq 0 ]; then
            log_success "All tasks complete!"
            exit 0
        fi

        log_warning "Some tasks are blocked. Check dependencies."
        sleep 5
        continue
    fi

    # Find parallelizable tasks
    parallel_tasks=""
    for task_id in $available_tasks; do
        if can_run_parallel "$task_id"; then
            parallel_tasks="$parallel_tasks $task_id"
        fi
    done

    # Run tasks
    if [ -n "$parallel_tasks" ]; then
        # Run up to MAX_WORKERS in parallel
        worker_count=0
        pids=""

        for task_id in $parallel_tasks; do
            if [ $worker_count -ge $MAX_WORKERS ]; then
                break
            fi

            worker_count=$((worker_count + 1))
            run_worker "$worker_count" "$task_id" &
            pids="$pids $!"
        done

        # Wait for all workers
        for pid in $pids; do
            wait $pid || true
        done
    else
        # No parallel tasks, run one sequentially
        first_task=$(echo "$available_tasks" | awk '{print $1}')
        log_info "Running sequential task: $first_task"
        run_worker "1" "$first_task"
    fi

    # Check if all done
    REMAINING=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
    if [ "$REMAINING" -eq 0 ]; then
        echo ""
        log_success "All tasks complete!"
        exit 0
    fi

    log_info "Iteration $i complete. Remaining: $REMAINING"
    echo ""
    sleep 2
done

log_warning "Reached max iterations ($MAX_ITERATIONS)"
log_info "Run again to continue: ./scripts/ralph/ralph-parallel.sh"
