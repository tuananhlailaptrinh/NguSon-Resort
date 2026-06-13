# CODING_STANDARDS - Code Development Standards

This document establishes the code quality, formatting, and architecture guidelines for the Ngũ Sơn Resort & Spa project.

---

## 1. REST API Design Standards
* **URI Paths:** Use lowercase, plural nouns, and hyphen-separated (kebab-case) path segments. Avoid camelCase or actions in the path.
  * *Example:* `/api/room-bookings/{id}/confirm` instead of `/api/roomBookings/confirmRoomBooking`.
* **HTTP Verbs:**
  * `GET`: Fetch resources. Safe and idempotent.
  * `POST`: Create a new resource or initiate an operation (e.g. initiate payments).
  * `PUT`/`PATCH`: Update resource data.
  * `DELETE`: Decommission or delete a resource.
* **Separation of Entities:** Never return JPA Entity classes directly in the Controller layer. Use Data Transfer Objects (DTOs) to serialize/deserialize API request and response bodies.
* **Consistency:** Error responses should return a consistent JSON structure containing `code` (business error code), `message` (localized user message), and `status` (HTTP status code).

## 2. Backend Coding Standards (Java/Spring Boot)
* **Architecture Layers:** Strict layering must be followed:
  ```text
  Controller ➡️ Service ➡️ Repository ➡️ Database
  ```
  * *Controllers:* Perform input validation and routing only. No database calls or business logic.
  * *Services:* Contain business rules, coordinate transactional workflows, and map entities to/from DTOs.
  * *Repositories:* Access the database. No business logic.
* **Transactions:** Service methods mutating database state (writes, updates, deletes) must be annotated with `@Transactional`. Only-read operations must use `@Transactional(readOnly = true)`.
* **Resource Management:** Connections, streams, and file handles must be handled using try-with-resources.
* **Logging:** Use SLF4J / Logback with `@Slf4j` annotation. Never use `System.out.println()`.
* **Naming Conventions:**
  * Class names: PascalCase (e.g., `RoomBookingService`).
  * Method/Variable names: camelCase (e.g., `calculateTotalPrice`).
  * Package names: Lowercase dot-separated (e.g., `fu.se.smms.service`).

## 3. Frontend Coding Standards (React/Vite)
* **Component Layout:**
  * Use functional components with hooks.
  * Maintain clean folder structures: `src/components/` for reusable components, `src/pages/` for page/route views, `src/api/` for API requests.
* **Styling:**
  * Style elements using Tailwind CSS or vanilla CSS. Ensure responsive layout matching mobile and desktop devices.
  * Loading skeletons/spinners must be shown during asynchronous API requests.
* **State Management:**
  * Keep states localized. Avoid global states unless sharing state across multiple pages.
  * React Router should handle page navigation.
