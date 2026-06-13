# PROJECT_CONVENTIONS - Project Structure and General Conventions

This document outlines structural and project-wide conventions.

---

## 1. Directory Structure Organization
* All documents, specifications, and configurations must be stored in their respective structured directories:
  * `00-Policy/`: Coding standards, workflows, rules.
  * `01-Planning/`: Roads, milestones, tasks.
  * `02-Requirement/`: BRDs, SRSs, specifications.
  * `03-Design/`: Software architectures, sequence diagrams, schemas.
  * `04-Implement/`: Logs, reports, tasks.
  * `05-Development/`: Codebases (frontend, backend, database).
  * `06-Testing/`: Test plans, test cases.
  * `07-Reports/`: Weekly and progress reports.
  * `08-Document-References/`: Templates, images, templates.

## 2. File and Naming Conventions
* **Document Files:** Markdown files must use uppercase filenames (e.g. `README.md`, `PROJECT_PLAN.md`) or snake_case with clear prefix markers where applicable.
* **Imports:** Use relative paths or configured project path aliases. Never use absolute paths specific to a developer's machine.
