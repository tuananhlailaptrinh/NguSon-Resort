import axiosClient from "../../../services/axiosClient";

function authHeaders() {
    const token = localStorage.getItem("token");
    const userEmail = localStorage.getItem("userEmail") || "";
    const userRole = localStorage.getItem("userRole") || "CUSTOMER";
    if (token) return { Authorization: `Bearer ${token}` };
    return { Authorization: `Bearer ${userEmail}:${userRole}` };
}

/**
 * Fetch services included in a guest booking package.
 * GET /api/guest/bookings/{bookingId}/included-services
 *
 * @param {number} bookingId
 * @returns {Promise<import("axios").AxiosResponse>}
 */
export function getIncludedServices(bookingId) {
    return axiosClient.get(`/guest/bookings/${bookingId}/included-services`, {
        headers: authHeaders(),
    });
}

/**
 * Fetch available time slots from the availability engine (UC12).
 * GET /api/spa/availability?serviceId=&bookingId=&date=
 *
 * @param {number} serviceId
 * @param {number} bookingId
 * @param {string} date  - "YYYY-MM-DD"
 * @returns {Promise<import("axios").AxiosResponse>}
 */
export function getAvailableSlots(serviceId, bookingId, date) {
    return axiosClient.get("/spa/availability", {
        params: { serviceId, bookingId, date },
        headers: authHeaders(),
    });
}

/**
 * Create a new appointment for a package-included session.
 * POST /api/spa/appointments/included
 *
 * @param {{bookingId: number, serviceId: number, date: string, slotId: number, startTime: string, endTime: string}} payload
 * @returns {Promise<import("axios").AxiosResponse>}
 */
export function createIncludedAppointment(payload) {
    return axiosClient.post("/spa/appointments/included", payload, {
        headers: authHeaders(),
    });
}
