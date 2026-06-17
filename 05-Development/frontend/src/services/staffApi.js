import { apiRequest } from "./baseApi";

export const staffApi = {
  /** UC08: GET /v1/check-in/arrivals — Danh sách khách sắp đến */
  getArrivals: () => apiRequest("/v1/check-in/arrivals"),

  /** UC08: POST /v1/check-in — Thực hiện check-in */
  performCheckIn: (dto) =>
    apiRequest("/v1/check-in", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  /** UC09: GET /v1/villas — Lấy danh sách phòng/villa */
  getVillas: () => apiRequest("/v1/villas"),

  /** UC09: PATCH /v1/villas/:id/status — Cập nhật trạng thái phòng */
  updateVillaStatus: (id, status) =>
    apiRequest(`/v1/villas/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  /** UC10: GET /v1/itineraries/:bookingId — Xem lịch trình khách */
  getItinerary: (bookingId) => apiRequest(`/v1/itineraries/${bookingId}`),
};
