# GIT_WORKFLOW - Git Branching and Pull Request Guidelines

This document outlines the Git branching strategy and merge requirements.

---

## 1. Branch Naming Conventions
Always use descriptive branch names prefixed with the purpose of the work:
* **Features:** `feature/UCxx-description` (e.g. `feature/UC03-payment-gateway`)
* **Bug Fixes:** `fix/UCxx-description` (e.g. `fix/UC02-booking-overlap`)
* **Maintenance/Chore:** `chore/description` (e.g. `chore/update-readme`)

## 2. Commit Message Structure
Keep commit messages clear and self-documenting. Use prefix tags:
* `feat(module): description` (e.g., `feat(payment): integrate VNPay callback signature verification`)
* `fix(module): description` (e.g., `fix(booking): prevent booking rooms on overlapping dates`)
* `test(module): description` (e.g., `test(invoice): add unit test cases for invoice calculations`)
* `docs(module): description` (e.g., `docs(readme): update repository layout walkthrough`)

## 3. Pull Request / Merge Request Requirements
Before merging code from a feature branch into `main` or `develop` on GitLab, you must follow the Merge Request (MR) pipeline:
1. **Self-Review:** The author must perform a self-review of changes.
2. **Build Verification:** Build the application locally and verify that it compiles and passes all tests successfully.
3. **Open MR:** Open a Merge Request from the feature branch to the target branch (typically `main`).
4. **Peer Review:** At least one member of the development team must review and approve the MR.
5. **No Conflicts:** All conflicts must be resolved before merging.
6. **Merge:** Once approved, the branch is merged and the remote feature branch is deleted.
