import { apiRequest } from "./baseApi";

export const masterDataApi = {
  // Spa Services
  getSpaServices: (adminMode = false) =>
    apiRequest(adminMode ? "/admin/spa-services" : "/spa-services"),

  createSpaService: (dto) =>
    apiRequest("/admin/spa-services", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  updateSpaService: (id, dto) =>
    apiRequest(`/admin/spa-services/${id}`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  deleteSpaService: (id) =>
    apiRequest(`/admin/spa-services/${id}`, { method: "DELETE" }),

  // Retreat Packages
  getRetreatPackages: (adminMode = false) =>
    apiRequest(adminMode ? "/admin/retreat-packages" : "/retreat-packages"),

  filterRetreatPackages: (params) => {
    const query = Object.keys(params || {})
      .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
      .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
      .join("&");
    return apiRequest(`/retreat-packages/filter?${query}`, { method: "POST" });
  },

  createRetreatPackage: (dto) =>
    apiRequest("/admin/retreat-packages", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  updateRetreatPackage: (id, dto) =>
    apiRequest(`/admin/retreat-packages/${id}`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  deleteRetreatPackage: (id) =>
    apiRequest(`/admin/retreat-packages/${id}`, { method: "DELETE" }),

  // Room Types
  getRoomTypes: () => apiRequest("/room-types"),

  createRoomType: (dto) =>
    apiRequest("/admin/room-types", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  updateRoomType: (id, dto) =>
    apiRequest(`/admin/room-types/${id}`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),

  deleteRoomType: (id) =>
    apiRequest(`/admin/room-types/${id}`, { method: "DELETE" }),
};
