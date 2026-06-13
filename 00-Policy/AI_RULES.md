# AI_RULES - AI Development Rules & Regulations

This document defines the strict rules and guidelines for any AI coding assistant interacting with this repository. Compliance with these rules is mandatory.

---

## 1. Context Reading Priority
* **Read First:** Before executing any task, writing code, or suggesting changes, the AI **must** read the relevant documentation in this order:
  1. Policy: `00-Policy/AI_RULES.md` (this file), `00-Policy/CODING_STANDARDS.md`.
  2. Planning: `01-Planning/PROJECT_PLAN.md` to understand scope.
  3. Requirement: `02-Requirement/` (e.g. `BUSINESS_PROCESS.md` or `SRS_Summary.md`).
  4. Design: `03-Design/` (e.g. `BACKEND_ARCHITECTURE.md`, `DATABASE_DESIGN.md`).
* **No Speculation:** If the business logic or requirements are ambiguous, the AI must not guess. It must refer to the documentation or ask the development team.

## 2. Modification & Editing Restrictions
* **No Unapproved Changes to Requirements/Design:** The AI is strictly forbidden from editing or updating documents under `02-Requirement` or `03-Design` without explicit approval from the project architect or tech lead.
* **Keep Old Comments & Context:** Do not delete existing code comments, JavaDoc, or logging statements unless explicitly instructed.
* **Limit Scope:** Only modify files within the scope of the assigned task/Use Case. Do not perform global refactoring or rename public APIs or database columns unless explicitly asked.

## 3. Implementation and Verification Workflow
* **No Hardcoded Secrets:** All credentials, database passwords, private keys, API keys, and configurations must be loaded via environment variables (.env files). No secrets are allowed in version control.
* **Database Migrations:** Every database schema modification requires corresponding migration scripts under `05-Development/database/migrations` and must be documented.
* **Implementation Reports:** Every task implementation requires an implementation report to be placed inside `04-Implement/IMPLEMENTATION_REPORTS/` detailing what was modified, test results, and dependencies.
* **Changelogs:** The AI must update the changelogs under `04-Implement/CHANGE_LOGS/` after successfully finishing an implementation task.
* **Test Validation:** Before declaring a task finished, the AI must run the relevant test commands locally (e.g. Maven compile and tests, frontend production build) to verify the build is clean and stable.
