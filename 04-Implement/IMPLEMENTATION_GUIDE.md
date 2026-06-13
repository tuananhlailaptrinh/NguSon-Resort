# IMPLEMENTATION_GUIDE - Developer Implementation Guidelines

This guide details how developers and AI coding assistants must document their implementation tasks, database migrations, and code changes in this repository.

---

## 1. Directory Breakdown

Every new software modification or feature development must organize its metadata inside the subfolders of `04-Implement/`:
* `AI_TASKS/`: Store initial feature prompt details, agent workspace specifications, and intermediate todo checklists.
* `IMPLEMENTATION_REPORTS/`: Store formal reports describing what files were changed, why, and test output verification.
* `DATABASE_MIGRATION_REPORTS/`: Write documentation detailing new SQL statements, schema shifts, or seed records.
* `REFACTOR_REPORTS/`: Log refactoring processes, codebase cleanup tasks, and formatting compliance checks.
* `CHANGE_LOGS/`: Maintain a chronological log of completed feature merges and release checkpoints.

## 2. Reporting Formats

### 2.1 Implementation Report Template
All implementation reports must follow this Markdown structure:
```markdown
# Implementation Report: [Feature/UC Name]

## 1. Summary of Changes
* **Created Files:**
  * `path/to/new_file`
* **Modified Files:**
  * `path/to/modified_file`

## 2. Rationale & Architecture
Describe the structural choices, DTO configurations, and logic workflows implemented.

## 3. Test & Verification Evidence
Detail the manual and automated tests run, commands executed, and output logs showing success.
```
