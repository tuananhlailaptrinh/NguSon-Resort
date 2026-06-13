# TEST_PLAN - Project Test Strategy and Plan

This document details the software testing strategy, target coverage, test classes, and automation pipelines for the project.

---

## 1. Test Pyramid & Coverage Target

```text
              /\
             /E2E\       <- Key business validation flows
            /------\
           /  API   \    <- REST controllers & request validations
          /----------\
         / Unit/Int  \   <- Services, helpers, entity mappings
        /--------------\
```

### Coverage Targets

| Layer | Target | Rationale |
| :--- | :--- | :--- |
| Unit (Service/Util) | ≥ 80% | Core business logic must be thoroughly tested. |
| Integration (Repo/DB) | ≥ 70% | Verification of SQL queries, JPA mappings, and index performance. |
| API (Controller) | ≥ 80% | Validating API request payloads and output payloads. |
| E2E | Happy paths | Verification of primary customer and receptionist journeys. |

---

## 2. Test Class Naming & Structure
* **JUnit 5 Naming:** `methodName_condition_expectedBehavior()`
  * *Example:* `createInvoice_validBooking_returnsInvoiceDTO()`
* **Structure:** Follow standard Arrange-Act-Assert blocks. Ensure external API clients (e.g. VNPay endpoints) are mocked using `@MockBean` during execution.

---

## 3. Test Environments & Cleanup
* **Local Test DB:** Run H2 in-memory or a local SQL Server testing container.
* **Cleanup Strategy:** Ensure all generated test records are removed in `@AfterEach` teardown handlers.
