import { apiRequest } from "./baseApi";

export const bookingApi = {
  /**
   * UC07/UC-13: Create a new retreat package booking with deposit payment (Authenticated).
   * Note: The legacy /bookings endpoint is still available for anonymous guests.
   */
  createBooking: (dto) =>
    apiRequest("/v1/bookings", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  /**
   * Legacy/Guest booking creation (Module 1/5 style)
   */
  createLegacyBooking: (dto) =>
    apiRequest("/bookings", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};
