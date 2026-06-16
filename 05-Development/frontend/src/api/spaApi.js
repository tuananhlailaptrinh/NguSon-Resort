import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

function authHeaders() {
  const userEmail = localStorage.getItem("userEmail") || "guest1@gmail.com";
  const userRole = localStorage.getItem("userRole") || "CUSTOMER";
  return { Authorization: `Bearer ${userEmail}:${userRole}` };
}

export function listSpaServices() {
  return axios.get(`${API_BASE}/spa-services`);
}

export function autoMatchSpa(spaId, startDateTime) {
  return axios.get(`${API_BASE}/spa-bookings/auto-match`, {
    params: { spaId, startDateTime },
  });
}

export function bookSpaSession(payload) {
  return axios.post(`${API_BASE}/spa-bookings/book`, payload, {
    headers: authHeaders(),
  });
}

export function bookExtraSpaService(payload) {
  return axios.post(`${API_BASE}/spa-bookings/book/extra`, payload, {
    headers: authHeaders(),
  });
}

export function getTherapistSchedule() {
  return axios.get(`${API_BASE}/spa-bookings/therapist/schedule`, {
    headers: authHeaders(),
  });
}

export function updateSpaBookingStatus(bookingId, status) {
  return axios.put(
    `${API_BASE}/spa-bookings/${bookingId}/status?status=${status}`,
    null,
    { headers: authHeaders() }
  );
}

export function getMySpaBookings() {
  return axios.get(`${API_BASE}/spa-bookings/my-bookings`, {
    headers: authHeaders(),
  });
}
