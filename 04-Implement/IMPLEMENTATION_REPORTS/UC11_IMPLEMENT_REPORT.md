# UC11 — Schedule Included Spa/Therapy Session
## Implementation Report

**Date:** 2026-06-16  
**Feature:** UC11 — Guest Scheduling of Package-Included Sessions  
**Route:** `/guest/bookings/:bookingId/schedule`  
**Module:** `src/features/guest-schedule/`

---

## 1. UX Flow

```
Guest Login
  ↓
My Bookings → Booking Detail
  ↓
Click "Schedule Session" → navigates to /guest/bookings/:bookingId/schedule
  (passes bookingContext via router state)
  ↓
Step 1 — Select Included Service
  · Shows all services included in the package
  · Cards show: name, category, duration, remaining sessions
  · Disabled cards for services with 0 remaining sessions
  ↓
Step 2 — Select Date
  · Date input bounded by stay period (checkIn / checkOut)
  · Past dates disabled via min= attribute
  · Helper text confirms stay window
  ↓
Step 3 — Select Time Slot
  · Calls GET /api/spa/availability (UC12 engine)
  · Shows only backend-confirmed available slots
  · Guest cannot see unavailable slots
  · Empty state with "Choose another date" CTA if no slots
  ↓
Review & Confirm (Modal)
  · Summary: booking, package, service, date, time, duration
  · Guest must explicitly confirm
  ↓
POST /api/spa/appointments/included
  ↓
Success State
  · Appointment ID, service, date, time displayed
  · CTAs: View My Schedule | Back to Booking
```

---

## 2. Component Structure

```
src/features/guest-schedule/
├── components/
│   ├── IncludedServiceSelector.jsx   — service list renderer (loading/error/empty states)
│   ├── IncludedServiceCard.jsx       — single service card with disabled state
│   ├── ScheduleDatePicker.jsx        — bounded date input with stay period hints
│   ├── AvailableSlotSelector.jsx     — slot list renderer (loading/error/empty states)
│   ├── AvailableSlotCard.jsx         — single slot card with selection state
│   ├── ScheduleConfirmationModal.jsx — pre-submit review modal
│   ├── ScheduleSuccessState.jsx      — post-submit success display
│   └── ScheduleEmptyState.jsx        — no-slots-available empty state
│
├── hooks/
│   └── useScheduleIncludedService.js — all business logic and state
│
├── services/
│   └── guestScheduleApi.js           — all API calls (no calls in components)
│
├── utils/
│   └── scheduleValidation.js         — all validation rules
│
├── pages/
│   └── GuestIncludedSchedulePage.jsx — layout orchestrator (<200 lines)
│
└── types/
    └── schedule.types.js             — JSDoc typedefs + SCHEDULE_STEPS enum
```

Each component has exactly one responsibility. The page is under 200 lines and contains zero business logic.

---

## 3. State Management Design

All state is managed inside `useScheduleIncludedService(bookingId, bookingContext)`:

| State variable       | Type                    | Description                              |
|----------------------|-------------------------|------------------------------------------|
| `currentStep`        | SCHEDULE_STEPS enum     | Controls which UI panel is active        |
| `includedServices`   | IncludedService[]       | List from GET included-services          |
| `loadingServices`    | boolean                 | Spinner for service list fetch           |
| `servicesError`      | string \| null          | Error from service list fetch            |
| `selectedService`    | IncludedService \| null | Chosen service (step 1 selection)        |
| `selectedDate`       | string "YYYY-MM-DD"     | Chosen date (step 2 selection)           |
| `availableSlots`     | AvailableSlot[]         | Slots from UC12 availability engine      |
| `loadingSlots`       | boolean                 | Spinner for slot fetch                   |
| `slotsError`         | string \| null          | Error from slot fetch                    |
| `selectedSlot`       | AvailableSlot \| null   | Chosen slot (step 3 selection)           |
| `showConfirmModal`   | boolean                 | Confirmation modal visibility            |
| `schedulingLoading`  | boolean                 | Submit spinner                           |
| `errorMessage`       | string \| null          | Global error banner                      |
| `successAppointment` | AppointmentResult \| null | Response from successful POST           |

**Side effects:**
- `useEffect([bookingId])` — fetches included services on mount
- `useEffect([selectedService, selectedDate, bookingId])` — auto-fetches slots when both are set

**Step transitions are driven by handlers, not by direct `setCurrentStep` calls from components.**

---

## 4. API Integration Design

### File: `guestScheduleApi.js`

All API calls use `axiosClient` (shared instance with baseURL from `VITE_API_URL`).
Auth headers are read from `localStorage` (token → Bearer JWT; fallback email:role pattern matching existing spaApi.js pattern).

| Function                    | Method | Endpoint                                           |
|-----------------------------|--------|----------------------------------------------------|
| `getIncludedServices(id)`   | GET    | `/guest/bookings/{bookingId}/included-services`    |
| `getAvailableSlots(s,b,d)`  | GET    | `/spa/availability?serviceId=&bookingId=&date=`   |
| `createIncludedAppointment` | POST   | `/spa/appointments/included`                       |

**POST payload:**
```json
{
  "bookingId": 1,
  "serviceId": 5,
  "date": "2026-07-20",
  "slotId": 3,
  "startTime": "09:00",
  "endTime": "10:00"
}
```

Error messages are extracted from `err.response?.data?.message || err.response?.data` with user-friendly fallback strings.

---

## 5. Validation Rules

All rules in `scheduleValidation.js` — zero validation logic in components.

| Rule | Implementation | Location |
|------|---------------|----------|
| R1: Service must be selected first | Step gating via `currentStep` | `useScheduleIncludedService` |
| R2: Date must be selected before viewing slots | Slots only fetched when both service+date set | hook `useEffect` |
| R3: Slot must be selected before confirmation | `handleOpenConfirmModal` guards on `selectedSlot` | hook |
| R4: Services with 0 remaining sessions cannot be selected | `validateServiceSelection()` + `isDisabled` in card | `scheduleValidation.js` + `IncludedServiceCard` |
| R5: Past dates cannot be selected | `min={minDate}` on input + `validateDateSelection()` | `scheduleValidation.js` + `ScheduleDatePicker` |
| R6: Stay period enforcement | `max={maxDate}` + `validateDateSelection(date, checkIn, checkOut)` | `scheduleValidation.js` + `ScheduleDatePicker` |
| R7: Backend errors surfaced gracefully | Error extracted from response, shown in global banner | hook catch blocks |

---

## 6. Business Rules

- **Guests NEVER select therapists or treatment rooms.** UC12 (Availability Engine) handles matching entirely on the backend.
- **Guests NEVER see unavailable slots.** The backend returns only available slots; there is no client-side filtering.
- **Only package-included sessions are schedulable via this flow.** Extra/paid sessions use a different flow (existing BookingPage spa mode).
- **Remaining session count is enforced.** Services with `remainingSessions <= 0` are visually disabled and cannot be interacted with.
- **The page is self-contained.** It does not mutate or interfere with the existing villa booking flow (`BookingPage.jsx`).

---

## 7. Assumptions

1. **`bookingContext`** (bookingName, packageName, checkInDate, checkOutDate) is passed via `useLocation().state.bookingContext` when navigating from My Bookings. The page also works without it (graceful degradation — no date range restriction if context is absent).

2. **Auth** uses the same pattern as `spaApi.js`: reads `token` from localStorage (JWT Bearer), falling back to the `email:role` pattern used in the existing codebase.

3. **`serviceId`** in the included services response is the same ID used for the availability query. The `spaId` field in the existing spa booking API may need to be aliased or mapped if the backend uses a different field name.

4. **Available slots** returned by `GET /api/spa/availability` include `slotId`, `startTime`, `endTime`, and `duration`. If the backend returns a different shape, only `guestScheduleApi.js` and the type definitions need updating — no component changes required.

5. **Success response** from `POST /api/spa/appointments/included` includes `appointmentId`, `serviceName`, `date`, `startTime`, `endTime`, and optionally `bookingName` / `packageName`.

6. **Route protection** (auth guard, role check) is not implemented in this PR. A higher-level auth wrapper should be applied to `/guest/*` routes.

---

## 8. Future Improvements

| Area | Suggestion |
|------|-----------|
| Auth guard | Wrap `/guest/*` routes in an `<AuthGuard role="CUSTOMER">` HOC |
| My Bookings page | Build a `GuestBookingListPage` that navigates to the schedule page with full `bookingContext` |
| Calendar UI | Replace the native `<input type="date">` with a custom calendar component for a more premium feel |
| Slot grouping | Group slots by time-of-day (Morning / Afternoon / Evening) for faster scanning |
| Optimistic UI | Show an optimistic appointment in the success state before server confirmation |
| Session countdown | Show a "X sessions remaining after this booking" preview in the confirmation modal |
| Cancellation flow | UC-adjacent: allow guests to cancel a scheduled session and restore remaining count |
| i18n | All UI strings are English; add Vietnamese translations consistent with the rest of the app |
| Error retry | Add a retry button to the service list and slot list error states |
| Accessibility | Confirm keyboard navigation and screen reader labels with assistive technology testing |

---

## Files Created / Modified

### Created (13 new files)
```
src/features/guest-schedule/types/schedule.types.js
src/features/guest-schedule/services/guestScheduleApi.js
src/features/guest-schedule/utils/scheduleValidation.js
src/features/guest-schedule/hooks/useScheduleIncludedService.js
src/features/guest-schedule/components/IncludedServiceCard.jsx
src/features/guest-schedule/components/IncludedServiceSelector.jsx
src/features/guest-schedule/components/ScheduleDatePicker.jsx
src/features/guest-schedule/components/AvailableSlotCard.jsx
src/features/guest-schedule/components/AvailableSlotSelector.jsx
src/features/guest-schedule/components/ScheduleEmptyState.jsx
src/features/guest-schedule/components/ScheduleConfirmationModal.jsx
src/features/guest-schedule/components/ScheduleSuccessState.jsx
src/features/guest-schedule/pages/GuestIncludedSchedulePage.jsx
```

### Modified (1 existing file)
```
src/App.jsx  — added import + route /guest/bookings/:bookingId/schedule
```

No existing files were deleted. No existing booking functionality was broken.
