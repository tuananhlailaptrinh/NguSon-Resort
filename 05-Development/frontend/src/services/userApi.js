import { apiRequest } from "./baseApi";

export const userApi = {
  getProfile: () => apiRequest("/users/me"),

  updateProfile: (dto) =>
    apiRequest("/users/me", {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  changePassword: (currentPassword, newPassword) =>
    apiRequest("/users/me/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getMyBookings: () => apiRequest("/users/me/bookings"),

  getMySpaBookings: () => apiRequest("/users/me/spa-bookings"),
};
