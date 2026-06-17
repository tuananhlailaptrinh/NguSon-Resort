import { apiRequest } from "./baseApi";

export const paymentApi = {
  getInvoice: (id) =>
    apiRequest(`/invoices/${id}`),

  getInvoicesByUserId: (userId) =>
    apiRequest(`/invoices/user/${userId}`),

  createInvoice: (bookingId) =>
    apiRequest(`/invoices/create?bookingId=${bookingId}`, { method: "POST" }),

  createPaymentUrl: (invoiceId, paymentType, paymentMethod = "VNPAY") =>
    apiRequest("/payments/vnpay/create", {
      method: "POST",
      body: JSON.stringify({ invoiceId, paymentType, paymentMethod }),
    }),

  markCashPayment: (invoiceId) =>
    apiRequest(`/invoices/${invoiceId}/cash-payment`, { method: "POST" }),

  addInvoiceItem: (invoiceId, itemType, description, quantity, unitPrice) =>
    apiRequest(`/invoices/${invoiceId}/items?itemType=${encodeURIComponent(itemType)}&description=${encodeURIComponent(description)}&quantity=${quantity}&unitPrice=${unitPrice}`, {
      method: "POST"
    }),

  verifyVNPayCallback: (params) => {
    const query = Object.keys(params)
      .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
      .join("&");
    return apiRequest(`/payments/vnpay/verify?${query}`);
  },

  validateCheckout: (bookingId) =>
    apiRequest(`/invoices/booking/${bookingId}/validate-checkout`),

  performCheckout: (invoiceId) =>
    apiRequest(`/invoices/${invoiceId}/checkout`, { method: "POST" }),

  submitFeedback: (bookingId, userId, rating, comment) =>
    apiRequest("/feedback/submit", {
      method: "POST",
      body: JSON.stringify({ bookingId, userId, rating, comment }),
    }),

  getFeedbackByBooking: (bookingId) =>
    apiRequest(`/feedback/booking/${bookingId}`),

  getRevenueDashboard: (year, month = null) => {
    let url = `/revenue/dashboard?year=${year}`;
    if (month) url += `&month=${month}`;
    return apiRequest(url);
  },

  getOccupancyReport: (year) =>
    apiRequest(`/revenue/occupancy-report?year=${year}`),
};
