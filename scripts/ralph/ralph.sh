#!/bin/bash
# Ralph Wiggum - Autonomous AI Agent Loop
# Usage: ./ralph.sh [max_iterations]
#
# This script runs Claude Code repeatedly until all tasks in prd.json are complete.
# It passes task context directly to Claude instead of having Claude read files.

set -e

MAX_ITERATIONS=${1:-50}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
PRD_FILE="$PROJECT_ROOT/prd.json"
PROGRESS_FILE="$PROJECT_ROOT/progress.txt"
ARCHIVE_DIR="$PROJECT_ROOT/.ralph-archive"
LAST_BRANCH_FILE="$PROJECT_ROOT/.ralph-last-branch"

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
log_review() { echo -e "${MAGENTA}[REVIEW]${NC} $1"; }

# Check dependencies
if ! command -v jq &> /dev/null; then
    log_error "jq is required but not installed. Install with: brew install jq (macOS) or apt-get install jq (Linux)"
    exit 1
fi

if ! command -v claude &> /dev/null; then
    log_error "claude CLI is required but not installed. Install Claude Code first."
    exit 1
fi

# Check PRD exists
if [ ! -f "$PRD_FILE" ]; then
    log_error "prd.json not found at: $PRD_FILE"
    log_info "Run setup-ralph.sh first to create the project structure"
    exit 1
fi

# Validate prd.json
if ! jq empty "$PRD_FILE" 2>/dev/null; then
    log_error "prd.json contains invalid JSON"
    exit 1
fi

# Archive previous run if branch changed
if [ -f "$LAST_BRANCH_FILE" ]; then
    CURRENT_BRANCH=$(jq -r '.branchName // empty' "$PRD_FILE" 2>/dev/null || echo "")
    LAST_BRANCH=$(cat "$LAST_BRANCH_FILE" 2>/dev/null || echo "")
    if [ -n "$CURRENT_BRANCH" ] && [ -n "$LAST_BRANCH" ] && [ "$CURRENT_BRANCH" != "$LAST_BRANCH" ]; then
        DATE=$(date +%Y-%m-%d)
        FOLDER_NAME=$(echo "$LAST_BRANCH" | sed 's|^ralph/||' | sed 's|^feature/||')
        ARCHIVE_FOLDER="$ARCHIVE_DIR/$DATE-$FOLDER_NAME"
        log_info "Archiving previous run: $LAST_BRANCH"
        mkdir -p "$ARCHIVE_FOLDER"
        [ -f "$PRD_FILE" ] && cp "$PRD_FILE" "$ARCHIVE_FOLDER/"
        [ -f "$PROGRESS_FILE" ] && cp "$PROGRESS_FILE" "$ARCHIVE_FOLDER/"
        log_success "Archived to: $ARCHIVE_FOLDER"
        # Reset progress for new branch
        cat > "$PROGRESS_FILE" << 'EOF'
## Codebase Patterns

---
EOF
    fi
fi

# Track branch
CURRENT_BRANCH=$(jq -r '.branchName // empty' "$PRD_FILE" 2>/dev/null || echo "")
if [ -n "$CURRENT_BRANCH" ]; then
    echo "$CURRENT_BRANCH" > "$LAST_BRANCH_FILE"
fi

# Initialize progress file
if [ ! -f "$PROGRESS_FILE" ]; then
    cat > "$PROGRESS_FILE" << 'EOF'
## Codebase Patterns

---
EOF
fi

# Show status
echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                    Ralph Wiggum - Agent Loop                   ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Get project info
PROJECT_NAME=$(jq -r '.project // "Unknown"' "$PRD_FILE")
TARGET_BRANCH=$(jq -r '.branchName // "main"' "$PRD_FILE")
PROJECT_DESCRIPTION=$(jq -r '.description // ""' "$PRD_FILE")
REVIEW_ENABLED=$(jq -r '.reviewConfig.enabled // true' "$PRD_FILE")
MIN_REVIEWS=$(jq -r '.reviewConfig.minReviews // 1' "$PRD_FILE")
MAX_REVIEWS=$(jq -r '.reviewConfig.maxReviews // 5' "$PRD_FILE")

log_info "Project: $PROJECT_NAME"
log_info "Branch: $TARGET_BRANCH"
log_info "Review enabled: $REVIEW_ENABLED"
echo ""

# Switch to branch
CURRENT_BRANCH_ACTUAL=$(git -C "$PROJECT_ROOT" branch --show-current 2>/dev/null || echo "")

if [ "$CURRENT_BRANCH_ACTUAL" != "$TARGET_BRANCH" ]; then
    log_info "Switching to branch: $TARGET_BRANCH"
    cd "$PROJECT_ROOT"
    if git show-ref --verify --quiet "refs/heads/$TARGET_BRANCH"; then
        git checkout "$TARGET_BRANCH"
    elif git show-ref --verify --quiet "refs/remotes/origin/$TARGET_BRANCH"; then
        git checkout -b "$TARGET_BRANCH" "origin/$TARGET_BRANCH"
    else
        git checkout main 2>/dev/null || git checkout master 2>/dev/null || true
        git checkout -b "$TARGET_BRANCH"
    fi
    log_success "Now on branch: $TARGET_BRANCH"
fi

# Pull latest
log_info "Pulling latest changes..."
git -C "$PROJECT_ROOT" pull --rebase 2>/dev/null || true

# Count tasks
REMAINING=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
COMPLETED=$(jq '[.userStories[] | select(.passes == true)] | length' "$PRD_FILE")
TOTAL=$(jq '.userStories | length' "$PRD_FILE")

echo ""
log_info "Task Status: $COMPLETED/$TOTAL completed, $REMAINING remaining"
echo ""

if [ "$REMAINING" -eq 0 ]; then
    log_success "All tasks already complete!"
    run_code_review
    exit 0
fi

log_info "Starting Ralph loop - Max iterations: $MAX_ITERATIONS"
echo ""

# Function to generate the prompt with injected context
generate_prompt() {
    local current_task_id="$1"

    # Get project info
    local project_name=$(jq -r '.project // "Unknown"' "$PRD_FILE")
    local project_description=$(jq -r '.description // ""' "$PRD_FILE")
    local branch_name=$(jq -r '.branchName // "main"' "$PRD_FILE")

    # Get tech stack info
    local tech_stack=$(jq -r '.techStack.stack // "unknown"' "$PRD_FILE")
    local tech_languages=$(jq -r '.techStack.languages // ""' "$PRD_FILE")
    local tech_frameworks=$(jq -r '.techStack.frameworks // ""' "$PRD_FILE")

    # Get coding patterns
    local coding_patterns=$(jq -r '.codingPatterns // [] | join("\n")' "$PRD_FILE")

    # Get all tasks
    local all_tasks=$(jq -c '.userStories[]' "$PRD_FILE")

    # Get current task details
    local current_task=$(jq -c --arg id "$current_task_id" '.userStories[] | select(.id == $id)' "$PRD_FILE")
    local task_title=$(echo "$current_task" | jq -r '.title')
    local task_description=$(echo "$current_task" | jq -r '.description')
    local task_criteria=$(echo "$current_task" | jq -r '.acceptanceCriteria | join("\n- ")')
    local task_notes=$(echo "$current_task" | jq -r '.notes // ""')
    local task_priority=$(echo "$current_task" | jq -r '.priority // 1')

    # Get codebase patterns from progress.txt
    local patterns=""
    if [ -f "$PROGRESS_FILE" ]; then
        patterns=$(sed -n '/^## Codebase Patterns/,/^---$/p' "$PROGRESS_FILE" | head -n -1 | tail -n +2 | grep -v '^$' || true)
    fi

    # Build the prompt
    cat << PROMPT_EOF
# Ralph Agent - Task Execution

You are an autonomous coding agent. Execute the task below.

## Project Context

**Project:** $project_name
**Branch:** $branch_name
**Description:** $project_description

## Tech Stack

**Primary:** $tech_stack
**Languages:** $tech_languages
**Frameworks:** $tech_frameworks

## Your Coding Patterns (detected from your codebase)
$(if [ -n "$coding_patterns" ] && [ "$coding_patterns" != "null" ]; then echo "$coding_patterns"; else echo "No patterns detected - use consistent style."; fi)

## Codebase Patterns (from previous iterations)
$(if [ -n "$patterns" ]; then echo "$patterns"; else echo "No patterns discovered yet."; fi)

## All Tasks Status

$(jq -r '.userStories[] | "- [\(.passes | if true then "x" else " " end)] \(.id): \(.title)"' "$PRD_FILE")

---

## Your Task: $current_task_id

**Title:** $task_title
**Priority:** $task_priority

**Description:**
$task_description

**Acceptance Criteria:**
- $task_criteria
$(if [ -n "$task_notes" ] && [ "$task_notes" != "null" ]; then echo "**Notes:** $task_notes"; fi)

---

## Instructions

1. **Implement the task** - Focus only on this single task
2. **Run quality checks** appropriate for the codebase
3. **If checks pass, commit ALL changes:**
   - Format: \`type(scope): description\`
   - Include: \`Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>\`
4. **Update prd.json** - Set \`passes: true\` for task ID \`$current_task_id\`
5. **Append to progress.txt** with this format:

\`\`\`markdown
## $(date '+%Y-%m-%d %H:%M') - $current_task_id - $task_title

**What was implemented:**
- Brief description

**Files changed:**
- file1.ext, file2.ext

**Learnings for future iterations:**
- Pattern discovered
- Gotcha encountered

---
\`\`\`

## Important

- Work on **ONLY this task**
- **Do NOT commit broken code**
- Follow existing code patterns
- Keep changes minimal and focused

Begin implementation now.
PROMPT_EOF
}

# Main loop
for i in $(seq 1 $MAX_ITERATIONS); do
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${BLUE}  Ralph Iteration $i of $MAX_ITERATIONS${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    cd "$PROJECT_ROOT"

    # Get current task
    CURRENT_TASK_ID=$(jq -r '[.userStories[] | select(.passes == false)] | sort_by(.priority) | .[0].id' "$PRD_FILE" 2>/dev/null || echo "")

    if [ -z "$CURRENT_TASK_ID" ] || [ "$CURRENT_TASK_ID" = "null" ]; then
        log_success "No more tasks to complete!"
        run_code_review
        exit 0
    fi

    CURRENT_TASK_TITLE=$(jq -r --arg id "$CURRENT_TASK_ID" '.userStories[] | select(.id == $id) | .title' "$PRD_FILE")
    echo -e "${YELLOW}  Current task: $CURRENT_TASK_ID - $CURRENT_TASK_TITLE${NC}"
    echo ""

    # Generate prompt with injected context
    PROMPT=$(generate_prompt "$CURRENT_TASK_ID")

    # Run Claude Code with the generated prompt
    OUTPUT=$(echo "$PROMPT" | claude --dangerously-skip-permissions --print 2>&1) || true
    echo "$OUTPUT"

    # Check for completion signal
    if echo "$OUTPUT" | grep -q "<promise>COMPLETE</promise>"; then
        echo ""
        log_success "Ralph completed all tasks!"
        log_info "Completed at iteration $i of $MAX_ITERATIONS"
        run_code_review
        exit 0
    fi

    # Check if task was marked complete
    TASK_PASSES=$(jq -r --arg id "$CURRENT_TASK_ID" '.userStories[] | select(.id == $id) | .passes // false' "$PRD_FILE")
    if [ "$TASK_PASSES" = "true" ]; then
        log_success "Task $CURRENT_TASK_ID completed!"
    fi

    # Check if all done
    REMAINING=$(jq '[.userStories[] | select(.passes == false)] | length' "$PRD_FILE")
    if [ "$REMAINING" -eq 0 ]; then
        echo ""
        log_success "All tasks marked as complete!"
        run_code_review
        exit 0
    fi

    echo ""
    log_info "Iteration $i complete. Remaining: $REMAINING"
    echo ""
    sleep 2
done

echo ""
log_warning "Reached max iterations ($MAX_ITERATIONS)"
log_info "Run again to continue: ./scripts/ralph/ralph.sh"
echo ""

# Code review function
run_code_review() {
    if [ "$REVIEW_ENABLED" != "true" ]; then
        log_info "Code review is disabled in prd.json"
        return 0
    fi

    if [ ! -f "$SCRIPT_DIR/review-CLAUDE.md" ]; then
        log_warning "review-CLAUDE.md not found, skipping code review"
        return 0
    fi

    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${MAGENTA}  Starting Code Review Phase${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    local review_count=0

    while [ $review_count -lt $MAX_REVIEWS ]; do
        review_count=$((review_count + 1))
        log_review "Review iteration $review_count of $MAX_REVIEWS (min: $MIN_REVIEWS)"

        cd "$PROJECT_ROOT"

        # Generate review prompt with project context
        local project_name=$(jq -r '.project // "Unknown"' "$PRD_FILE")
        local branch_name=$(jq -r '.branchName // "main"' "$PRD_FILE")
        local base_branch="main"
        git show-ref --verify --quiet "refs/heads/main" || base_branch="master"

        REVIEW_PROMPT=$(cat << EOF
# Ralph Code Review

You are a code reviewer performing a post-implementation review.

## Project Context

**Project:** $project_name
**Branch:** $branch_name
**Base Branch:** $base_branch

## Review Process

1. **Get commits to review:**
   \`git log $base_branch..HEAD --oneline\`

2. **Get changed files:**
   \`git diff $base_branch...HEAD --name-only\`

3. **Check for these issues:**

### Security
- [ ] No hardcoded credentials, API keys, or secrets
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities
- [ ] Proper input validation

### Logic Errors
- [ ] No off-by-one errors
- [ ] Proper null/undefined handling
- [ ] Correct conditional logic
- [ ] Proper error handling

### Code Quality
- [ ] No dead code or unused imports
- [ ] No console.log/debug statements
- [ ] No unresolved TODO/FIXME comments
- [ ] Consistent code style

### Testing
- [ ] Tests exist for new functionality
- [ ] Tests pass

## Auto-Fix

If you find issues:
1. Fix them immediately
2. Run quality checks
3. Commit with: \`fix(review): description\`

## Output Format

- If you fixed issues: \`<review>FIXED</review>\`
- If issues cannot be auto-fixed: \`<review>FAILED</review>\`
- If no issues found: \`<review>PASSED</review>\`

Begin your review now.
EOF
)

        OUTPUT=$(echo "$REVIEW_PROMPT" | claude --dangerously-skip-permissions --print 2>&1) || true
        echo "$OUTPUT"

        if echo "$OUTPUT" | grep -q "<review>PASSED</review>"; then
            if [ $review_count -ge $MIN_REVIEWS ]; then
                echo ""
                log_success "Code review passed!"
                return 0
            else
                log_info "Review passed, but minimum reviews ($MIN_REVIEWS) not met. Continuing..."
            fi
        elif echo "$OUTPUT" | grep -q "<review>FAILED</review>"; then
            log_warning "Review found issues that cannot be auto-fixed."
            if [ $review_count -ge $MAX_REVIEWS ]; then
                log_warning "Reached max reviews. Some issues may remain."
            fi
        fi

        echo ""
        sleep 2
    done

    log_info "Code review phase complete"
}
