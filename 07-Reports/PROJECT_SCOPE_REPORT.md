# 🌿 PROJECT SCOPE REPORT
## Ngũ Sơn Resort & Spa Management System (SMMS)
> **Project:** SWP391 - Group SE2023-G3 (SU2026)  
> **Primary Reference Documents:** [PROJECT_INDEX.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/PROJECT_INDEX.md) | [README.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/README.md) | [SUMMARY.md](file:///c:/Users/Administrator/Videos/FontendFor_SWP391/01-Planning/SUMMARY.md)

---

## I. Project Overview
The **Ngũ Sơn Resort & Spa Management System (SMMS)** (also known as *Xoai Aura Retreat*) is a dedicated management platform designed for wellness resorts that integrate accommodation and holistic therapy. The system digitizes reception, booking, spa scheduling, culinary dietary management, consolidated billing, and analytics into a unified environment.

The system serves 5 distinct user roles:
1. **Guest:** Searches and books packages/villas, declares health profiles, reserves spa/yoga sessions, and pre-orders meals.
2. **Receptionist:** Manages guest arrivals, executes check-in/check-out processes, submits residency declarations, and handles auxiliary billing inquiries.
3. **Chef:** Manages the menu, tracks food allergies, and monitors real-time safety warnings on the kitchen dashboard.
4. **Wellness Specialist / Therapist:** Tracks personal therapy appointments and updates spa/yoga session statuses.
5. **Administrator:** Manages staff accounts, configures master data settings, monitors revenue, and reviews therapist utilization reports.

---

## II. Use Case Matrix (5 Modules & 25 Use Cases)

Below is the complete Use Case matrix detailing the scope of the project, including descriptive summaries and core business/technical constraints for each Use Case.

| UC ID | Phân hệ (Module) | Use Case Name | Primary Actor | Description | Key Business Rules & Technical Constraints |
| :---: | :---| :---| :---| :---| :---|
| **UC01** | Module 1: Auth & Health | Register & Login | Guest | Provides user registration, credentials validation, and login capabilities. | Supports Firebase Single Sign-On (SSO) and JWT authentication with secure roles configuration. |
| **UC02** | Module 1: Auth & Health | Health Profile Declaration | Guest | Guests declare their health profiles, including physical conditions, allergies, and medical histories prior to therapy sessions. | Must include a default-unchecked Consent Checkbox on UI to comply with Vietnam's Decree 13/2023/NĐ-CP on sensitive personal data protection. |
| **UC03** | Module 1: Auth & Health | Staff Account Management | Admin | Admins create, update, and manage resort staff credentials and access levels. | Enforces Role-Based Access Control (RBAC) at both API endpoints and frontend views. |
| **UC04** | Module 1: Auth & Health | Master Data Management | Admin | Handles configuration of global static catalogs such as room categories, treatment types, and standard allergens. | Changes must cascade properly without violating database foreign key constraints. |
| **UC05** | Module 1: Auth & Health | Right to Deletion | System / Admin | Automatically or manually purges sensitive health/allergy records of checked-out guests. | Complies with privacy laws. Executed by an automated weekly background job scanning completed bookings. |
| **UC06** | Module 2: Booking | Room & Package Booking | Guest | Allows searching for packages/villas, selecting dates, and completing reservation checkout. | Requires a 50% deposit processed via VNPay payment gateway sandbox integration. |
| **UC07** | Module 2: Booking | Check-In & Temporary Residence | Receptionist | Processes physical check-in of arriving guests and submits temporary residency declarations. | Passport numbers and other sensitive identification details must be encrypted (AES-256) in the DB (complying with Residence Law 2020). |
| **UC08** | Module 2: Booking | Room Status Management | Receptionist | Tracks and updates the physical state of villas (e.g., Vacant clean, Out of service, Occupied). | State transitions must update instantly to prevent double-allocation during walk-in bookings. |
| **UC09** | Module 2: Booking | Search Available Rooms | Guest / Receptionist | Filters room inventory to find vacant rooms matching user-specified dates and categories. | Excludes rooms currently booked, blocked for maintenance, or occupied by checked-in guests. |
| **UC10** | Module 2: Booking | Cancel Booking | Guest | Cancels an upcoming reservation and calculates eligible refund amounts. | Refund percentage (e.g., 100%, 50%, or 0%) is determined dynamically based on the cancellation policy rules. |
| **UC11** | Module 3: Spa Scheduling | Book Spa/Yoga Sessions | Guest | Books specific spa treatments or yoga sessions associated with the purchased retreat package. | Employs Double-Booking Prevention using row-level database locks (`SELECT ... FOR UPDATE` on Therapist and Treatment Room resources). |
| **UC12** | Module 3: Spa Scheduling | Auto-Assign Therapist | System | Automatically matches and assigns a qualified therapist to a booked session. | Uses an available-first heuristic matching the therapist's specialty and shift. |
| **UC13** | Module 3: Spa Scheduling | Sync Google Calendar | Therapist | Synchronizes treatment schedules with the designated therapist's personal Google Calendar. | Requires Google Calendar API integration handling rate limits and sync tokens. |
| **UC14** | Module 3: Spa Scheduling | Update Session Status | Therapist | Specialists access their dashboards to update status (e.g., Scheduled, In-progress, Completed, Cancelled). | Restricts access to other guests' sensitive health profile details using RBAC. |
| **UC15** | Module 3: Spa Scheduling | Reschedule Appointment | Guest / Therapist | Modifies the date/time of a previously booked session due to schedule adjustments. | Subject to therapist availability constraints and booking change deadlines. |
| **UC16** | Module 4: F&B | Meal Booking & Allergy Filter | Guest | Pre-selects nutritious meals for the retreat duration, dynamically filtering out items that cause guest allergies. | Cross-references the menu database with the guest's health profile (UC02) to hide or flag allergen-containing dishes. |
| **UC17** | Module 4: F&B | Menu Management | Chef | Creates, updates, and manages menu items, specifying their ingredients and allergen tags. | Enforces a strict schema mapping ingredients to standard allergen categories. |
| **UC18** | Module 4: F&B | Real-time Allergy Alerts | Chef | Displays highlighted safety alerts on the kitchen monitor regarding guest-specific allergies. | Updates real-time to alert the kitchen crew when preparing dishes for allergic guests. |
| **UC19** | Module 4: F&B | Add-on Meal Ordering | Guest | Orders additional dishes or drinks outside the pre-paid retreat package. | Generates separate sub-invoices linked to the room folio for unified checkout. |
| **UC20** | Module 4: F&B | Kitchen Shift Management | Chef | Schedules kitchen staff duties, tracking attendance and kitchen role coverage. | Ensures adequate culinary coverage for dietary prep requirements. |
| **UC21** | Module 5: Checkout | Consolidated Billing | Receptionist | Aggregates all expenses (room, spa treatments, F&B add-ons) into a single master invoice. | Structured using standard hotel folios under the AHLEI guidelines, referencing the parent `Room_Booking_ID`. |
| **UC22** | Module 5: Checkout | Block Checkout on Debt | Receptionist | Prevents the receptionist from checking out a guest if unpaid auxiliary charges exist. | The checkout action is programmatically blocked until all sub-invoices are marked as `Paid` or `Post_to_Folio`. |
| **UC23** | Module 5: Checkout | VNPay Payment | Guest / Receptionist | Settles outstanding folio balances online using VNPay QR or bank transfer. | Integrates VNPay payment API sandbox to process digital transactions securely. |
| **UC24** | Module 5: Checkout | Export Invoice PDF | Receptionist | Generates a printable, formal PDF invoice containing itemized charges. | Must support Vietnamese character encoding without font rendering issues. |
| **UC25** | Module 5: Checkout | Revenue Analytics & Reports | Admin | Displays revenue charts, package sales distributions, and specialist utilization rates. | Calculates therapist utilization as `Total Treatment Hours / Total Shift Hours` monthly. |

---

## III. Technical Architecture & Tech Stack

The system follows a decoupling architecture between frontend client and backend server:

* **Frontend:**
  * **Framework:** ReactJS 19 + Vite.
  * **Router:** React Router.
  * **Styling:** Tailwind CSS (Vanilla CSS).
  * **Icons:** Lucide React.
  * **HTTP Client:** Axios.
* **Backend:**
  * **Framework:** Java Spring Boot 3.4.2 + Java 21.
  * **Security & Auth:** Spring Security + JWT Authentication (jjwt 0.12.5) with Role-Based Access Control (RBAC).
  * **PDF Generation:** OpenPDF.
  * **Mail Service:** Spring Mail SMTP + SendGrid integration.
* **Database:**
  * **DBMS:** SQL Server 2019.
  * **Schema Design:** 28 normalized tables.
* **Third-Party Integrations:**
  * **Google Calendar API (v3):** Therapist calendar synchronization.
  * **VNPay API:** Online booking deposit & final bill payment processing.
  * **Firebase Auth:** Single Sign-On (SSO) for guest registration and verification.

---

## IV. Core Business Challenges & Technical Solutions

> [!IMPORTANT]
> **Key constraints implemented to meet complex business requirements:**
>
> 1. **Data Privacy Compliance (Vietnam Decree 13/2023/NĐ-CP):**
>    * *Business Logic:* Personal medical profiles are sensitive. The system must obtain explicit user consent before storing and must automatically delete records after the reservation ends.
>    * *Implementation:* Added an unchecked-by-default Consent Checkbox in UC02. Implemented a **weekly cron-based Scheduler Job** in Spring Boot to automatically purge clinical and allergy profiles of guests whose bookings have checked out.
> 2. **Double-Booking Prevention:**
>    * *Business Logic:* Enforce strict resource allocation constraints where a therapist or treatment room cannot be reserved twice during overlapping hours.
>    * *Implementation:* Used database row-level locking (`SELECT ... FOR UPDATE` in SQL Server transactions) when scheduling treatments to resolve race conditions.
> 3. **Allergy-Aware Menu Filtering Engine:**
>    * *Business Logic:* Safeguard guest health by checking dietary orders against their pre-registered allergy records.
>    * *Implementation:* Mapped menu items to standard allergens through a many-to-many lookup table. The REST API filters out unsafe dishes before delivering the catalog data to the guest app.
> 4. **Consolidated Billing Checkout Control (AHLEI Standard):**
>    * *Business Logic:* Guests must settle all F&B, spa, and accommodation expenses at checkout. Receptionists must not complete checkout if any subsidiary charge remains unpaid.
>    * *Implementation:* Designed a checkout blocker API. The receptionist checkout button is disabled unless all sub-bills linked to the main `Room_Booking_ID` are marked `Paid` or successfully consolidated into the folio.

---

## V. Development Status (Sprint 5)

The system is currently in the wrap-up phase of **Sprint 5** with an overall feature completion rate of **~89%**:
* **Backend APIs:** **96%** complete (72/75 tasks done).
* **Frontend UI:** **91%** complete (68/75 tasks done).
* **Testing:** **80%** complete (60/75 tasks done), encompassing Unit Tests (JUnit 5 + Mockito), Integration Tests, and E2E system testing (Playwright).

### Current Priorities:
1. Resolve BUG-012 (Vietnamese character encoding issues in exported PDF invoices).
2. Execute the 36 User Acceptance Testing (UAT) scenarios across all 5 roles.
3. Deploy the final build package to the staging environment.

---
*Report generated and maintained by Antigravity Agent.*
