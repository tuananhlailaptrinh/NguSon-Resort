import React, { useState, useEffect } from "react";
import { CreditCard, AlertTriangle } from "lucide-react";
import { paymentApi } from "../../services/api";

const fmtDateTime = (val) => val ? new Date(val).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
const fmtCurrency = (val) => val != null ? Number(val).toLocaleString("vi-VN") + " ₫" : "—";

function getUserIdFromToken() {
  try {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return null;
    const payloadBase64 = token.split(".")[1];
    const payloadJson = atob(payloadBase64);
    const payload = JSON.parse(payloadJson);
    return payload.userId || payload.sub || null;
  } catch {
    return null;
  }
}

export default function PaymentHistoryTab({ profile }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = profile?.userId || getUserIdFromToken();
    if (!userId) {
      setLoading(false);
      setError("Không thể xác định tài khoản. Vui lòng đăng nhập lại.");
      return;
    }
    setLoading(true);
    setError("");
    paymentApi.getInvoicesByUserId(userId)
      .then((data) => {
        setInvoices(data || []);
      })
      .catch((err) => {
        console.error("Lỗi khi tải lịch sử thanh toán:", err);
        setError("Không thể tải lịch sử thanh toán. Vui lòng thử lại sau.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [profile]);

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="inline-flex p-4 rounded-md bg-primary-50 text-primary-300 mb-4">
        <CreditCard className="h-8 w-8" />
      </div>
      <p className="text-sage-500 text-sm">Bạn chưa có lịch sử thanh toán nào.</p>
    </div>
  );

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3.5 rounded-md bg-red-50 text-red-700 text-sm border border-red-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-3 border-primary-800 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : invoices.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {invoices.map((inv) => (
            <div key={inv.invoiceId} className="bg-white rounded-md border border-primary-100 p-5 shadow-sm">
              <div className="flex justify-between items-start border-b border-primary-50 pb-3 mb-3 flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-bold text-sage-900">Hóa đơn #{inv.invoiceId}</h4>
                  <p className="text-xs text-sage-400 mt-0.5">Ngày tạo: {fmtDateTime(inv.createdAt)}</p>
                </div>
                {(() => {
                  let badgeLabel = "Đang mở";
                  let badgeClass = "bg-gray-50 text-gray-600 border-gray-200";
                  if (inv.status === "OPEN") {
                    badgeLabel = "Đang mở";
                    badgeClass = "bg-gray-50 text-gray-600 border-gray-200";
                  } else if (inv.status === "PAID") {
                    badgeLabel = "Đã thanh toán";
                    badgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";
                  } else if (inv.status === "DEPOSIT_PAID") {
                    badgeLabel = "Đã cọc (30%)";
                    badgeClass = "bg-blue-50 text-blue-800 border-blue-200";
                  } else if (inv.status === "CANCELLED") {
                    badgeLabel = "Đã hủy";
                    badgeClass = "bg-red-50 text-red-800 border-red-200";
                  }
                  return (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-semibold border ${badgeClass}`}>
                      {badgeLabel}
                    </span>
                  );
                })()}
              </div>

              <div className="space-y-2 text-xs text-sage-600">
                <div className="flex justify-between">
                  <span>Đặt phòng tham chiếu:</span>
                  <span className="font-semibold text-sage-800">Booking #{inv.bookingId}</span>
                </div>
                <div className="flex justify-between pl-3 border-l-2 border-primary-100">
                  <span>Tiền phòng:</span>
                  <span>{fmtCurrency(inv.roomSubtotal)}</span>
                </div>
                <div className="flex justify-between pl-3 border-l-2 border-primary-100">
                  <span>Tiền dịch vụ Spa:</span>
                  <span>{fmtCurrency(inv.spaSubtotal)}</span>
                </div>
                <div className="flex justify-between pl-3 border-l-2 border-primary-100">
                  <span>Tiền ẩm thực dưỡng sinh:</span>
                  <span>{fmtCurrency(inv.foodSubtotal)}</span>
                </div>
                <div className="flex justify-between pl-3 border-l-2 border-primary-100">
                  <span>Thuế & Phí phục vụ (10%):</span>
                  <span>{fmtCurrency(inv.taxAndFees)}</span>
                </div>
                <div className="border-t border-primary-50 my-2" />
                <div className="flex justify-between text-sm font-bold text-sage-900">
                  <span>Tổng tiền hóa đơn:</span>
                  <span>{fmtCurrency(inv.finalAmount != null ? inv.finalAmount : inv.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-emerald-700">
                  <span>Đã thanh toán:</span>
                  <span>-{fmtCurrency(inv.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-rose-700">
                  <span>Còn lại cần trả:</span>
                  <span>{fmtCurrency(inv.remainingAmount != null ? inv.remainingAmount : inv.amountDue)}</span>
                </div>

                {inv.vnpayTranId && (
                  <div className="mt-4 pt-3 border-t border-primary-50 space-y-1 bg-emerald-50/40 p-2.5 rounded-sm">
                    <p className="font-semibold text-emerald-800 text-[11px] uppercase tracking-wider">Thông tin giao dịch VNPAY</p>
                    <div className="flex justify-between text-[11px] text-emerald-700 mt-1">
                      <span>Mã giao dịch:</span>
                      <span className="font-mono font-medium">{inv.vnpayTranId}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-emerald-700">
                      <span>Thời gian thanh toán:</span>
                      <span>{fmtDateTime(inv.paymentTime)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
