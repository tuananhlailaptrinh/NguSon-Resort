/**
 * UC11 - Schedule Validation Rules
 * All validation logic lives here, not in UI components.
 */

/**
 * Rule 4: Service must have remaining sessions.
 * @param {import("../types/schedule.types").IncludedService} service
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateServiceSelection(service) {
    if (!service) return { valid: false, message: "Please select a service." };
    if (service.remainingSessions <= 0) {
        return { valid: false, message: "This service has no remaining sessions." };
    }
    return { valid: true };
}

/**
 * Rule 5: Selected date must not be in the past.
 * Optionally validates that date falls within booking stay period.
 *
 * @param {string} date - "YYYY-MM-DD"
 * @param {string} [checkInDate]  - "YYYY-MM-DD"
 * @param {string} [checkOutDate] - "YYYY-MM-DD"
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateDateSelection(date, checkInDate, checkOutDate) {
    if (!date) return { valid: false, message: "Please select a date." };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(date);

    if (selected < today) {
        return { valid: false, message: "Past dates cannot be selected." };
    }

    if (checkInDate && checkOutDate) {
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        if (selected < checkIn || selected > checkOut) {
            return {
                valid: false,
                message: `Please choose a date during your stay (${checkInDate} – ${checkOutDate}).`,
            };
        }
    }

    return { valid: true };
}

/**
 * Rule 3: A slot must be selected before confirmation.
 * @param {import("../types/schedule.types").AvailableSlot | null} slot
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateSlotSelection(slot) {
    if (!slot) return { valid: false, message: "Please select an available time slot." };
    return { valid: true };
}

/**
 * Combined pre-submit validation.
 * Rules 1, 2, 3, 4.
 *
 * @param {object} params
 * @param {import("../types/schedule.types").IncludedService | null} params.service
 * @param {string | null} params.date
 * @param {import("../types/schedule.types").AvailableSlot | null} params.slot
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateScheduleSubmit({ service, date, slot }) {
    const serviceCheck = validateServiceSelection(service);
    if (!serviceCheck.valid) return serviceCheck;

    const dateCheck = validateDateSelection(date);
    if (!dateCheck.valid) return dateCheck;

    const slotCheck = validateSlotSelection(slot);
    if (!slotCheck.valid) return slotCheck;

    return { valid: true };
}

/**
 * Returns the minimum selectable date string for an <input type="date">.
 * Optionally bounded to stay check-in date.
 *
 * @param {string} [checkInDate]
 * @returns {string} "YYYY-MM-DD"
 */
export function getMinSelectableDate(checkInDate) {
    const today = new Date().toISOString().split("T")[0];
    if (!checkInDate) return today;
    return checkInDate > today ? checkInDate : today;
}

/**
 * Returns the maximum selectable date string for an <input type="date">.
 *
 * @param {string} [checkOutDate]
 * @returns {string | undefined}
 */
export function getMaxSelectableDate(checkOutDate) {
    return checkOutDate || undefined;
}
