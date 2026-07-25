# Use Case Specification Document

This document outlines the detailed use case specifications for the resort wellness management system.

---

## UC-01 – Register Account / Log In

### ID and Name:
UC-01 – Register Account / Log In 

### Primary Actor:
Guest

### Description:
Allows guests to register a new account, log in to the system, and verify their email address. Secure Single Sign-On (SSO) is provided for seamless guest registration.

### Trigger:
Guest selects "Register" or "Log In" from the application interface.

### Preconditions:
- Staff is logged into the system.
- Guest account must not be locked (BR-22).

### Postconditions:
- New user accounts are created with verified email addresses.
- Guest is securely authenticated and granted access to customer functions.

### Normal Flow:
1. Guest selects the Register or Log In option.
2. System prompts for account credentials or SSO selection.
3. Guest inputs information or selects an SSO provider (Google Identity / Facebook Login).
4. System validates that each email address is registered to only one account (BR-01).
5. System sends a verification email for new standard registrations.
6. Guest verifies their email before accessing customer functions (BR-02).
7. System authenticates the user and grants access.

### Alternative Flows:
- System retrieves authenticated data from the Authentication API and creates the account automatically.
- Email verification step is bypassed as it is handled by the SSO provider.

### Exceptions:
- **E1. Email already exists:**
  - System displays a warning message preventing duplicate registration.
- **E2. Account is locked:**
  - System prevents login and displays a locked account error (BR-22).

### Priority:
High

### Frequency of Use:
High

### Business Rules:
- **BR-01 – Unique Email:** Each email address must map to at most one account in the system.
- **BR-02 – Email Verification:** Standard email registrations must verify identity before accessing customer features.
- **BR-22 – Account Lock Restriction:** Block login/authentication attempts on accounts marked as locked.

### Other Information:
Integrates with external Authentication API.

### Assumptions:
Guests have access to their email inbox to complete the verification process.

---

## UC-49 – Login to System

### ID and Name:
UC-49 – Login to System

### Primary Actor:
Admin / Staff

### Description:
Allows administrators and resort staff members to securely log into the NSRMS management system and gain access to the back-office dashboards.

### Trigger:
Admin/Staff opens the staff portal and clicks "Log In".

### Preconditions:
- Staff account must exist in the system database.
- Account status must be active (not suspended/locked) (BR-22).

### Postconditions:
- Staff user is securely authenticated.
- A secure JWT session token is generated.
- User is redirected to their role-specific dashboard.

### Normal Flow:
1. User enters their registered email and password credentials.
2. User submits the login form.
3. System validates the input structure.
4. System verifies credentials against the secure user database hashes.
5. System checks the account status flag to ensure it is active.
6. System generates a secure JWT token containing the user's role claims.
7. System directs the user to their corresponding admin/staff dashboard.

### Alternative Flows:
None.

### Exceptions:
- **E1. Invalid credentials:**
  - System displays an authentication failure warning.
- **E2. Account locked or suspended:**
  - System blocks authentication and displays a locked account message (BR-22).

### Priority:
High

### Frequency of Use:
High

### Business Rules:
- **BR-22 – Account Lock Restriction:** Prevents access for any account set to locked/suspended status.

### Other Information:
Integrates with Spring Security filter chain.

### Assumptions:
Staff members possess credentials assigned by the system administrator.

---

## UC-50 – Manage Staff Accounts & Roles

### ID and Name:
UC-50 – Manage Staff Accounts & Roles

### Primary Actor:
Admin

### Description:
Allows the administrator to manage staff account profiles, search user roles, and adjust assigned roles and medical/service specialties.

### Trigger:
Admin selects "Nhân viên" / "Staff Management" from the admin panel.

### Preconditions:
- Admin is authenticated and logged into the system.

### Postconditions:
- Selected staff account roles and specialties are updated.

### Normal Flow:
1. Admin requests the list of all staff accounts.
2. System retrieves and displays staff metadata (excluding guest profiles).
3. Admin searches for a specific staff member by name or role.
4. Admin selects the profile and updates their role assignment (e.g., from staff to specialist) or service specialty.
5. System validates the assignment rules.
6. System updates the staff record in the database.
7. System sends a success confirmation to the Admin.

### Alternative Flows:
None.

### Exceptions:
- **E1. Invalid role transition:**
  - System rejects changes that violate system integrity (e.g., revoking the last administrator role).

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
None.

### Other Information:
Linked to `/admin/users` PUT REST endpoints.

### Assumptions:
Changes to roles take effect upon the user's next login or token refresh.

---

## UC-51 – Manage Permission

### ID and Name:
UC-51 – Manage Permission

### Primary Actor:
Admin

### Description:
Allows the Admin to configure feature access permissions and mapping restrictions for each staff role.

### Trigger:
Admin opens the "Cấu hình quyền" / "Role Permissions" page in the admin console.

### Preconditions:
- Admin is authenticated and logged in.

### Postconditions:
- Permission matrices are saved and active across REST controllers.

### Normal Flow:
1. Admin selects a role profile (e.g., MANAGER, RECEPTIONIST, THERAPIST).
2. System loads current permission listings for the role.
3. Admin toggles checkbox permissions for system functions.
4. System validates configuration rules.
5. System updates security context mappings.
6. System displays success notification.

### Alternative Flows:
None.

### Exceptions:
- **E1. Critical permission revocation:**
  - System blocks de-selection of essential administrative permissions.

### Priority:
Medium

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Enforces method-level checks like `@PreAuthorize("hasRole('ADMIN')")`.

### Assumptions:
The system has pre-defined default roles.

---

## UC-52 – Manage Staff Account

### ID and Name:
UC-52 – Manage Staff Account

### Primary Actor:
Admin

### Description:
Allows the Admin to register new staff accounts, modify account profiles, or deactivate/suspend staff accounts.

### Trigger:
Admin selects "Create Account" or "Suspend Account" under Staff Settings.

### Preconditions:
- Admin is logged in.

### Postconditions:
- A new staff account is created or an existing staff account status is modified.

### Normal Flow:
1. Admin inputs staff details: Email, password, full name, phone number, and ID passport.
2. Admin selects a role and submits the registration form.
3. System verifies email uniqueness (BR-01).
4. System hashes the password and writes the staff profile to the database.
5. System displays success confirmation.

### Alternative Flows:
- **Deactivating Staff Account:**
  1. Admin clicks "Deactivate" on an active staff account row.
  2. System changes status to `INACTIVE`.
  3. Active sessions for this account are invalidated immediately.

### Exceptions:
- **E1. Email already exists:**
  - System rejects account creation and warns Admin (BR-01).

### Priority:
High

### Frequency of Use:
Low

### Business Rules:
- **BR-01 – Unique Email:** Restricts registration of multiple accounts using a duplicate email address.

### Other Information:
Utilizes Spring validation on inputs.

### Assumptions:
The input fields conform to required validation constraints.

---

## UC-53 – Manage Villa & Room Master Data

### ID and Name:
UC-53 – Manage Villa & Room Master Data

### Primary Actor:
Admin

### Description:
Allows the Admin to manage the core master data for villas and room types, including capacity, room numbers, and base rates.

### Trigger:
Admin selects "Villas & Rooms" tab on the master data settings.

### Preconditions:
- Admin is logged in.

### Postconditions:
- Room properties or pricing configurations are updated in the system database.

### Normal Flow:
1. Admin views the room inventory list.
2. Admin selects a room or clicks "Thêm phòng" (Add Room).
3. Admin inputs the room number, room category (type), status, and maximum occupancy.
4. System validates the room number does not conflict.
5. System updates or inserts the room data.
6. System displays success notification.

### Alternative Flows:
- **Deletions:** Admin selects a room and clicks delete; system removes the room if no historical or active bookings reference it.

### Exceptions:
- **E1. Duplicate room number:**
  - System rejects the creation and shows a duplication warning.

### Priority:
High

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Links to the `v1/villas` controller.

### Assumptions:
Room numbers are unique alphanumeric codes.

---

## UC-54 – Manage Resort & Yoga Services Master Data

### ID and Name:
UC-54 – Manage Resort & Yoga Services Master Data

### Primary Actor:
Admin

### Description:
Allows the Admin to add, update, or remove spa, wellness, and yoga services from the master catalog.

### Trigger:
Admin clicks "Manage Services" from the catalog console.

### Preconditions:
- Admin is logged in.

### Postconditions:
- Master services database table is updated.

### Normal Flow:
1. Admin requests the catalog list of wellness services.
2. System loads active and inactive services.
3. Admin clicks "Add Service" or selects an existing service to edit.
4. Admin enters service details: Name, category (SPA, YOGA, PHYSIO), duration, description, and base price.
5. System validates duration and price parameters.
6. System saves changes.
7. System triggers a catalog refresh.

### Alternative Flows:
None.

### Exceptions:
- **E1. Service name conflict:**
  - System alerts admin of an existing service with the same name.

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
None.

### Other Information:
Uses `/admin/spa-services` endpoints.

### Assumptions:
Pricing is defined in the local currency.

---

## UC-55 – Deactivate/Suspend Active Services

### ID and Name:
UC-55 – Deactivate/Suspend Active Services

### Primary Actor:
Admin

### Description:
Allows the Admin to temporarily suspend or deactivate a service, making it unavailable for future customer bookings without deleting the service history.

### Trigger:
Admin toggles "Suspend" on an active service.

### Preconditions:
- Admin is logged in.
- Selected service must be active.

### Postconditions:
- Service booking availability flag is set to false.

### Normal Flow:
1. Admin searches for the target active service in the catalog.
2. Admin clicks "Tạm ngưng" (Suspend / Deactivate).
3. System prompts for confirmation.
4. System sets status to inactive.
5. Service is removed from public search/booking APIs.

### Alternative Flows:
None.

### Exceptions:
None.

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
None.

### Other Information:
Historical invoices or bookings referencing the suspended service remain unaffected.

### Assumptions:
Ongoing bookings are not automatically cancelled.

---

## UC-56 – Add New Service

### ID and Name:
UC-56 – Add New Service

### Primary Actor:
Admin

### Description:
Allows the Admin to register a new spa, yoga, or physical therapy service in the resort master catalog.

### Trigger:
Admin clicks "Add New Service" in the service catalog table.

### Preconditions:
- Admin is logged in.

### Postconditions:
- A new active service record is created in the database.

### Normal Flow:
1. Admin clicks "Add New Service".
2. System displays the new service form.
3. Admin enters service properties: name, category (SPA/YOGA/PHYSIO), duration, base price, and description.
4. System validates that the name is unique and duration/price values are valid positive numbers.
5. System saves the service to the database.
6. System displays a success message and refreshes the catalog table.

### Alternative Flows:
None.

### Exceptions:
- **E1. Validation failures:**
  - System flags invalid input values (e.g., negative duration or empty name) and prompts the Admin to correct them.
- **E2. Service name duplicate:**
  - System alerts that the service name already exists in the catalog.

### Priority:
High

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Links to POST `/admin/spa-services`.

### Assumptions:
The service details are input in Vietnamese/English.

---

## UC-57 – Update Service

### ID and Name:
UC-57 – Update Service

### Primary Actor:
Admin

### Description:
Allows the Admin to edit the name, description, duration, pricing, or availability status of an existing catalog service.

### Trigger:
Admin clicks "Edit" on a service catalog row.

### Preconditions:
- Admin is logged in.
- The service record exists in the database.

### Postconditions:
- The service attributes are modified and saved.

### Normal Flow:
1. Admin selects a service from the catalog table.
2. System displays the service details in an editable form.
3. Admin modifies duration, pricing, description, name, or active status.
4. Admin submits the changes.
5. System validates the updated fields.
6. System saves the changes to the database.
7. System triggers a success notification.

### Alternative Flows:
None.

### Exceptions:
- **E1. Invalid inputs:**
  - System rejects negative values or blank required fields.

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
None.

### Other Information:
Links to PUT `/admin/spa-services/{id}`.

### Assumptions:
Service updates apply immediately to new bookings; existing bookings keep their scheduled duration.

---

## UC-58 – Add Room Category

### ID and Name:
UC-58 – Add Room Category

### Primary Actor:
Admin

### Description:
Allows the Admin to create a new room or villa category type (RoomType) specifying occupancy capacity, dimensions, and base rate.

### Trigger:
Admin clicks "Add Room Category" under Room Settings.

### Preconditions:
- Admin is logged in.

### Postconditions:
- A new RoomType record is saved in the database.

### Normal Flow:
1. Admin opens the Room Category creation form.
2. Admin enters category properties: Name (e.g., Deluxe Villa), base price per night, maximum occupancy, and room area size (sqm).
3. System validates that the name is unique and base price is valid.
4. System saves the new RoomType category.
5. System displays success confirmation.

### Alternative Flows:
None.

### Exceptions:
- **E1. Duplicate Category Name:**
  - System rejects creation if a category with the same name exists.

### Priority:
High

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Links to POST `/admin/room-types`.

### Assumptions:
A category must exist before rooms can be assigned to it.

---

## UC-59 – Delete Room Category

### ID and Name:
UC-59 – Delete Room Category

### Primary Actor:
Admin

### Description:
Allows the Admin to remove an existing room/villa category (RoomType) from the master data.

### Trigger:
Admin clicks "Xoá" (Delete) next to a room category row.

### Preconditions:
- Admin is logged in.
- Category must exist.
- No existing rooms/villas are currently assigned to this category.

### Postconditions:
- The RoomType record is deleted.

### Normal Flow:
1. Admin selects a category to delete.
2. System checks if there are rooms/villas associated with this category.
3. System verifies no active bookings exist.
4. System deletes the RoomType record.
5. System displays a success message.

### Alternative Flows:
None.

### Exceptions:
- **E1. Category has active rooms:**
  - System blocks deletion and warns the Admin that rooms are still mapped to this category.

### Priority:
High

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Links to DELETE `/admin/room-types/{id}`.

### Assumptions:
All associated rooms must be deleted or reassigned before deleting a category.

---

## UC-60 – Manage Retreat Packages Master Data

### ID and Name:
UC-60 – Manage Retreat Packages Master Data

### Primary Actor:
Admin

### Description:
Allows the Admin to create, update, or suspend wellness retreat packages which group accommodation, meals, and spa/yoga sessions.

### Trigger:
Admin clicks "Manage Retreat Packages" under settings.

### Preconditions:
- Admin is logged in.

### Postconditions:
- Retreat package definitions are updated in the database.

### Normal Flow:
1. Admin views the retreat package registry.
2. Admin selects a package or clicks "Add Retreat Package".
3. Admin enters package details: name, description, duration days, package price, associated services, and active status.
4. System validates inputs.
5. System saves the retreat package configurations.
6. System displays success confirmation.

### Alternative Flows:
None.

### Exceptions:
- **E1. Validation failures:**
  - System flags negative prices or durations.

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
- **BR-04 – Active Packages Only:** Only retreat packages set to active are purchasable by guests.

### Other Information:
Links to `/admin/retreat-packages` REST controllers.

### Assumptions:
Services in the package must already exist in the services catalog.

---

## UC-61 – View Revenue Dashboard

### ID and Name:
UC-61 – View Revenue Dashboard

### Primary Actor:
Admin / Manager

### Description:
Allows administrators and managers to view comprehensive financial performance dashboards, including room revenue, spa/treatment service revenue, food/meal revenue, tax aggregates, and key operational metrics such as occupancy rate and therapist utilization.

### Trigger:
User selects "Revenue Dashboard" from the management menu.

### Preconditions:
- User is authenticated and possesses ADMIN or MANAGER role privileges.

### Postconditions:
- Resort financial and performance metrics are visualised dynamically.

### Normal Flow:
1. User requests the Revenue Dashboard page.
2. System fetches current date/year parameters.
3. System queries the billing database to calculate:
   - Accommodation room revenue.
   - Spa and Yoga session revenue.
   - Incurred food/beverage order revenue.
   - Total VAT collected.
4. System computes occupancy rate (booked rooms vs. total rooms).
5. System computes therapist utilization rates (hours worked vs. shift hours).
6. System displays the data with interactive monthly breakdown bar charts.

### Alternative Flows:
- **Monthly Filter:**
  - User filters dashboard data by specifying a particular month; system updates the metrics and chart views accordingly.

### Exceptions:
None.

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
None.

### Other Information:
Links to GET `/revenue/dashboard`.

### Assumptions:
Data is compiled in real-time from settled invoice transactions.

---

## UC-62 – Export Reports

### ID and Name:
UC-62 – Export Reports

### Primary Actor:
Admin / Manager

### Description:
Allows administrators and managers to download operating and financial revenue performance reports as PDF or Microsoft Excel (.xlsx) files.

### Trigger:
User clicks "Export PDF" or "Export Excel" buttons on the Revenue screen.

### Preconditions:
- User is authenticated as ADMIN or MANAGER.
- Financial statistics are loaded.

### Postconditions:
- A downloadable PDF/Excel report is generated and sent to the client browser.

### Normal Flow:
1. User clicks the "Export Excel" or "Export PDF" button.
2. System retrieves dashboard parameters (selected year and optional month).
3. System queries database aggregates for the selected time range.
4. System invokes report layout builders to compile financial tables.
5. System writes raw bytes and outputs the file with appropriate MIME headers (`application/pdf` or `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`).
6. Browser triggers save-as/download dialog.

### Alternative Flows:
None.

### Exceptions:
None.

### Priority:
High

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Links to GET `/revenue/export-pdf` and GET `/revenue/export-excel`.

### Assumptions:
The client browser is capable of receiving binary downloads.

---

## UC-63 – Manage Vouchers

### ID and Name:
UC-63 – Manage Vouchers

### Primary Actor:
Admin

### Description:
Allows the Admin to configure discount vouchers (codes, expiration, discount amounts, minimal purchase constraints) and view promotional voucher registries.

### Trigger:
Admin opens the "Voucher Management" screen.

### Preconditions:
- Admin is logged in.

### Postconditions:
- Database voucher tables are modified (created, edited, or deleted).

### Normal Flow:
1. Admin clicks "Create Voucher".
2. Admin inputs voucher code, discount value (percentage or flat amount), expiration date, minimum spend, and quantity limits.
3. System validates the code is unique and parameters are positive numbers.
4. System saves the voucher to the database.
5. System displays success confirmation.

### Alternative Flows:
- **Deletions:** Admin deletes a voucher code; system removes it from the catalog so it can no longer be applied to checkouts.

### Exceptions:
- **E1. Duplicate Voucher Code:**
  - System flags duplication error and blocks creation.

### Priority:
Medium

### Frequency of Use:
Low

### Business Rules:
None.

### Other Information:
Links to `/vouchers` controller mapping.

### Assumptions:
Voucher codes are capitalised strings.

---

## UC-64 – Manage Staff Shifts

### ID and Name:
UC-64 – Manage Staff Shifts

### Primary Actor:
Admin

### Description:
Allows the Admin to design, generate, publish, and update weekly work shift rosters for spa technicians, yoga HLV, and reception staff.

### Trigger:
Admin accesses the "Work Roster" planner.

### Preconditions:
- Admin is logged in.
- Staff accounts are created and registered.

### Postconditions:
- Roster shifts are saved and published in the database.

### Normal Flow:
1. Admin selects a date range for the upcoming roster week.
2. Admin triggers automatic roster generation or manually assigns staff to shift slots.
3. System verifies conflict parameters:
   - No shift overlap for any individual staff member.
   - Total hours do not exceed limits.
4. Admin reviews the draft and clicks "Công bố" (Publish).
5. System marks shifts as published, making them visible on staff dashboards.

### Alternative Flows:
- **Shift Swapping:**
  - Staff submits swap requests; Admin reviews swap requests and clicks "Approve" or "Reject".

### Exceptions:
- **E1. Staff Availability Conflict:**
  - System highlights warnings if staff is scheduled on unavailable dates.

### Priority:
High

### Frequency of Use:
Medium

### Business Rules:
None.

### Other Information:
Links to POST `/shifts/generate` and POST `/shifts/publish`.

### Assumptions:
Staff availability preferences are submitted prior to roster generation.

---

## UC-65 – Manage Payments & Transaction Logs

### ID and Name:
UC-65 – Manage Payments & Transaction Logs

### Primary Actor:
Admin / Receptionist

### Description:
Allows administrators and front-desk receptionists to view transaction histories, manage active guest invoices, process cash payments, and confirm VNPay callback logs.

### Trigger:
User accesses "Invoice Management" or searches for a transaction.

### Preconditions:
- User is authenticated and logged in as ADMIN, MANAGER, or RECEPTIONIST.

### Postconditions:
- Selected invoice payment status is updated.

### Normal Flow:
1. User requests the list of all system invoices.
2. System loads invoices showing guest name, room number, grand total, and payment status (PAID/UNPAID).
3. User selects a pending invoice.
4. User initiates cash payment marking or requests a secure online payment URL (VNPay).
5. System processes callback updates to settle the invoice (PAID).
6. System logs the transaction detail in the audit tables.

### Alternative Flows:
- **Apply Voucher:**
  - User applies a voucher code to the invoice; system calculates discounts prior to payment.

### Exceptions:
- **E1. Consolidated billing lock:**
  - System blocks checkout if there are un-settled incurred services (e.g., F&B).

### Priority:
High

### Frequency of Use:
High

### Business Rules:
- **BR-14 – Consolidated Check-out settled:** Invoices must be fully settled before check-out is complete.

### Other Information:
Links to `/invoices` endpoints.

### Assumptions:
Online transaction verification relies on external payment gateways.



