/**
 * @typedef {Object} IncludedService
 * @property {number} serviceId
 * @property {string} name
 * @property {string} category
 * @property {number} duration        - minutes
 * @property {number} totalSessions
 * @property {number} remainingSessions
 * @property {string} [description]
 */

/**
 * @typedef {Object} AvailableSlot
 * @property {number} slotId
 * @property {string} startTime  - "HH:mm"
 * @property {string} endTime    - "HH:mm"
 * @property {number} duration   - minutes
 * @property {boolean} available
 */

/**
 * @typedef {Object} BookingContext
 * @property {number} bookingId
 * @property {string} bookingName
 * @property {string} packageName
 * @property {string} [checkInDate]   - "YYYY-MM-DD"
 * @property {string} [checkOutDate]  - "YYYY-MM-DD"
 */

/**
 * @typedef {Object} AppointmentResult
 * @property {number} appointmentId
 * @property {string} serviceName
 * @property {string} date           - "YYYY-MM-DD"
 * @property {string} startTime      - "HH:mm"
 * @property {string} endTime        - "HH:mm"
 * @property {string} bookingName
 * @property {string} packageName
 */

export const SCHEDULE_STEPS = {
    SELECT_SERVICE: "SELECT_SERVICE",
    SELECT_DATE: "SELECT_DATE",
    SELECT_SLOT: "SELECT_SLOT",
    CONFIRM: "CONFIRM",
    SUCCESS: "SUCCESS",
};
