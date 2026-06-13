# 06-Testing/TEST_CASES - Test Cases and Scenarios

This directory contains test cases and guidelines for writing structured test scenarios in Markdown format.

---

## 1. Test Case Markdown Guide
When adding a new feature or fixing an issue, create a test case file under this directory named `UCxx_[module-name]_TESTCASE.md` (e.g. `UC03_PaymentInvoice_TESTCASE.md`).

Each test case file must contain:
1. **Document Control:** Version, Status, Author, Reviewer, and Classification.
2. **Use Case Summary:** Goal, Actors, and Scope.
3. **Requirement Traceability Matrix:** Link test cases directly to design and requirement IDs.
4. **Test Case Summary Table:** Listing ID, Type (Unit, API, Security, E2E), Priority, and Scenario.
5. **Detailed Steps:** Arrange, Act, and Assert steps.
6. **Expected vs Actual Results:** With logged output, commands run, and screenshots.

## 2. Test Case ID Format
Use the pattern: `TC-[MODULE]-[TYPE]-[NNN]`
* *Example:* `TC-PAY-UNIT-001`, `TC-AUTH-API-002`, `TC-BOOK-SEC-001`.
