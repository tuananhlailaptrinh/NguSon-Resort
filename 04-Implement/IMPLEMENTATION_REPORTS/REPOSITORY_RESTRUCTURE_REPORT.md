# Repository Restructure Report

This report documents the architectural restructuring of the repository into a standardized AI-Driven Development format.

---

## 1. Context and Objective
The codebase has been reorganized into the target structure (`SU26-SEP490_G70`) to separate code, documentation, templates, testing plans, planning records, and system policies. This provides a clear, clean layout that facilitates cooperative development for both human developers and AI assistants.

---

## 2. Restructured Layout Map

The project files have been organized into the following layout:

* **`00-Policy/`**: Development standards, git workflow pipelines, coding requirements, and AI instructions.
* **`01-Planning/`**: roads, project milestones, team configurations.
* **`02-Requirement/`**: Use cases, business workflow sequences, and functional specs.
* **`03-Design/`**: Systems architecture design, external service configurations, database models.
* **`04-Implement/`**: Changelogs, developer migration/refactor guides, implementation logs.
* **`05-Development/`**: Core backend application code, React frontend, database scripts.
* **`06-Testing/`**: Automated and manual testing guidelines, plans, and case matrices.
* **`07-Reports/`**: Progress trackers and retrospective reports.
* **`08-Document-References/`**: References, meeting notes, research papers, templates.

---

## 3. Detailed Files Movement Summary

| Original Path | Reorganized Destination | Purpose |
| :--- | :--- | :--- |
| `docs/SRS/BUSINESS_PROCESS.md` | `02-Requirement/BUSINESS_PROCESS.md` | Business flow documentation. |
| `docs/SRS/SRS_Summary.md` | `02-Requirement/SRS_Summary.md` | Requirements overview. |
| `docs/SWP391_G3_SRS_MAIN.docx (1).pdf` | `02-Requirement/SWP391_G3_SRS_MAIN.pdf` | Core SRS document. |
| `docs/SDS/BACKEND_ARCHITECTURE.md` | `03-Design/BACKEND_ARCHITECTURE.md` | Architecture design mapping. |
| `docs/SDS/DATABASE_DESIGN.md` | `03-Design/DATABASE_DESIGN.md` | DB design mapping. |
| `docs/G3_SDS_MAIN (1).pdf` | `03-Design/G3_SDS_MAIN.pdf` | Core SDS design document. |
| `docs/PAYMENT_EDS.md` | `03-Design/PAYMENT_EDS.md` | Payment External Design Spec. |
| `docs/PAYMENT_TDD.md` | `03-Design/PAYMENT_TDD.md` | Payment Technical Design Doc. |
| `docs/SDS/implementation_plan.md` | `04-Implement/AI_TASKS/implementation_plan.md` | Archival plan. |
| `docs/SDS/walkthrough.md` | `04-Implement/IMPLEMENTATION_REPORTS/walkthrough.md` | Archival walkthrough. |
| `03_Implement/DataBase.md` | `04-Implement/IMPLEMENTATION_REPORTS/DataBase.md` | DB implementation notes. |
| `03_Implement/Module2.md` | `04-Implement/IMPLEMENTATION_REPORTS/Module2.md` | Feature implementation notes. |
| `Backend/` | `05-Development/backend/` | Spring Boot code base. |
| `frontend/` | `05-Development/frontend/src/` | React codebase src. |
| `package.json`, `index.html`, etc. | `05-Development/frontend/` | React configurations and entry points. |
| `Backend/.../resort_spa_db.sql` | `05-Development/database/schema/resort_spa_db.sql` | Primary DDL schema. |
| `docs/Template/` | `08-Document-References/Templates/` | Document templates. |
| `docs/TaiLieu/` | `08-Document-References/References/` | Reference materials. |
| `docs/WORK_SUMMARY.md` | `07-Reports/PROGRESS_REPORTS/WORK_SUMMARY.md` | Progress report. |

---

## 4. Risks & Next Steps
* **Next Steps:**
  1. Developers must navigate to `05-Development/backend` or `05-Development/frontend` to run build/run commands.
  2. Developers should copy `.env.example` to `.env` in both folders before starting applications.
