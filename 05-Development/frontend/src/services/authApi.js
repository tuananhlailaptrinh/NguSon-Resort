import { apiRequest } from "./baseApi";

export const authApi = {
  login: (email, password) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (fullName, email, phone, password) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, phone, password, idPassport: "" }),
    }),

  forgotPassword: (email) =>
    apiRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  verifyOtp: (email, otpCode) =>
    apiRequest("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, otpCode }),
    }),

  resetPassword: (email, otpCode, newPassword) =>
    apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, otpCode, newPassword }),
    }),

  verifyRegistration: (email, otpCode) =>
    apiRequest("/auth/verify-registration", {
      method: "POST",
      body: JSON.stringify({ email, otpCode }),
    }),

  resendVerification: (email) =>
    apiRequest(`/auth/resend-verification?email=${encodeURIComponent(email)}`, {
      method: "POST",
    }),
};
