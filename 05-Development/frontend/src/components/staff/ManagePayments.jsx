import React, { useState, useEffect } from "react";
import { CreditCard, Printer, X, Loader2, AlertCircle, CheckCircle2, LogOut, ShieldAlert, Search, Filter, Users, Clock, CheckCircle, RefreshCw } from "lucide-react";
import { paymentApi, bookingLookupApi } from "../../api";
import axiosClient from "../../api/axiosClient";

export default function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleConfirmRefund = async (invoiceItem) => {
    const guestInfo = invoiceItem.customerName ? `${invoiceItem.customerName}` : "khách hàng";
    if (!window.confirm(`Xác nhận ĐÃ CHUYỂN KHOẢN HOÀN TIỀN cho ${guestInfo}?\n\nHệ thống sẽ cập nhật trạng thái đơn hủy và TỰ ĐỘNG GỬI EMAIL cảm ơn & nhắc nhở kiểm tra tài khoản tới email của khách.`)) {
      return;
    }

    try {
      await axiosClient.post("/admin/confirm-refund", {
        invoiceId: invoiceItem.invoiceId,
        bookingId: invoiceItem.bookingId,
        itemType: "Dịch vụ đặt phòng nghỉ dưỡng"
      });
      alert(`Thành công! Đã xác nhận hoàn tiền cho ${guestInfo} và tự động gửi email thông báo.`);
      fetchInvoices();
    } catch (err) {
      alert("Lỗi xác nhận hoàn tiền: " + (err.response?.data?.message || err.message));
    }
  };
  const [error, setError] = useState(null);
  const [showInvoicePrintModal, setShowInvoicePrintModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  // Status classification tab & search bar states
  const [statusTab, setStatusTab] = useState("UNPAID"); // "ALL" | "UNPAID" (Chờ Check-out) | "PAID" (Đã Check-out) | "PENDING_DEPOSIT" (Chờ cọc)
  const [searchTerm, setSearchTerm] = useState("");

  // Payment & Checkout Detailed Modal States
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentInvoice, setPaymentInvoice] = useState(null);
  const [detailedInvoice, setDetailedInvoice] = useState(null);
  const [detailedItinerary, setDetailedItinerary] = useState(null);
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash"); // "cash" | "vnpay"
  const [amountGiven, setAmountGiven] = useState("");

  // Voucher & Cancellation confirmation states
  const [checkoutVoucherCode, setCheckoutVoucherCode] = useState("");
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);
  const [confirmStep, setConfirmStep] = useState(0); // 0: None, 1: Step 1 confirm, 2: Step 2 final confirm
  const [modalError, setModalError] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await paymentApi.getAllInvoices();
      // Sort invoices so unpaid/newest appear first
      const sortedData = (data || []).sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === "UNPAID" ? -1 : 1;
        }
        return b.invoiceId - a.invoiceId;
      });
      setPayments(sortedData);
    } catch (err) {
      console.error("Error loading invoices:", err);
      setError(err.message || "Không thể tải danh sách hóa đơn từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  // Open Payment & Checkout Detailed Modal
  const openPaymentModal = async (invoice) => {
    setPaymentInvoice(invoice);
    setPaymentMethod("cash");
    setAmountGiven("");
    setConfirmStep(0);
    setModalError(null);
    setCheckoutVoucherCode("");
    setDetailedInvoice(null);
    setDetailedItinerary(null);
    setShowPaymentModal(true);
    setFetchingDetails(true);

    try {
      const [invData, itinData] = await Promise.all([
        paymentApi.createInvoice(invoice.bookingId || invoice.invoiceId).catch(() => invoice),
        invoice.bookingId ? bookingLookupApi.getItinerary(invoice.bookingId).catch(() => null) : null
      ]);
      setDetailedInvoice(invData || invoice);
      setDetailedItinerary(itinData);
    } catch (err) {
      console.error("Lỗi khi tải chi tiết hóa đơn:", err);
      setDetailedInvoice(invoice);
    } finally {
      setFetchingDetails(false);
    }
  };

  // Apply Voucher inside Modal
  const handleApplyModalVoucher = async () => {
    const inv = detailedInvoice || paymentInvoice;
    if (!inv || !checkoutVoucherCode.trim()) return;
    setIsApplyingVoucher(true);
    setModalError(null);
    try {
      const updated = await paymentApi.applyVoucher(inv.invoiceId, checkoutVoucherCode.trim());
      setDetailedInvoice(updated);
      alert("Áp dụng mã giảm giá thành công!");
    } catch (err) {
      setModalError(err.message || "Không thể áp dụng mã giảm giá.");
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  // Remove Voucher inside Modal
  const handleRemoveModalVoucher = async () => {
    const inv = detailedInvoice || paymentInvoice;
    if (!inv) return;
    setIsApplyingVoucher(true);
    setModalError(null);
    try {
      const updated = await paymentApi.removeVoucher(inv.invoiceId);
      setDetailedInvoice(updated);
      setCheckoutVoucherCode("");
      alert("Đã gỡ bỏ mã giảm giá.");
    } catch (err) {
      setModalError(err.message || "Không thể gỡ bỏ mã giảm giá.");
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  // Execute Normal Cash Payment & Checkout
  const handleExecutePayment = async () => {
    const inv = detailedInvoice || paymentInvoice;
    if (!inv) return;
    const { invoiceId, bookingId, bookingStatus } = paymentInvoice;
    const isDeposit = bookingStatus === "PENDING_DEPOSIT";

    setActionLoading(invoiceId);
    setModalError(null);
    try {
      if (paymentMethod === "cash") {
        if (!isDeposit) {
          // Validate if there are pending orders
          if (bookingId) {
            try {
              await paymentApi.validateCheckout(bookingId);
            } catch (err) {
              setModalError(`Không thể checkout: Khách hàng vẫn còn dịch vụ hoặc đơn ăn uống chưa hoàn thành/hủy bỏ! Chi tiết: ${err.message}`);
              setActionLoading(null);
              return;
            }
          }
        }

        // 1. Mark cash payment
        await paymentApi.markCashPayment(invoiceId);

        // 2. Perform checkout
        if (!isDeposit) {
          await paymentApi.performCheckout(invoiceId);
          alert(`Đã xác nhận thanh toán tiền mặt và hoàn tất check-out cho hóa đơn #NS-${invoiceId}. Phòng đã chuyển sang trạng thái Cần vệ sinh (DIRTY).`);
        } else {
          alert(`Đã xác nhận thu tiền mặt ĐẶT CỌC thành công cho hóa đơn #NS-${invoiceId}. Đơn đặt phòng đã được chuyển sang trạng thái XÁC NHẬN (CONFIRMED).`);
        }
      } else {
        // VNPay Flow
        const data = await paymentApi.getPaymentUrl(invoiceId);
        window.open(data.paymentUrl, "_blank");
        alert(`Đã tạo link thanh toán VNPAY thành công cho hóa đơn #NS-${invoiceId}. Một tab thanh toán mới đã được mở.`);
      }

      setShowPaymentModal(false);
      setPaymentInvoice(null);
      setDetailedInvoice(null);
      fetchInvoices(); // Refresh list
    } catch (err) {
      setModalError(err.message || "Gặp lỗi khi xử lý thanh toán.");
    } finally {
      setActionLoading(null);
    }
  };

  // Execute Forced Service Cancellation & Checkout (Requires 2-step confirmation)
  const handleExecuteForceCheckout = async () => {
    const inv = detailedInvoice || paymentInvoice;
    if (!inv) return;
    const { invoiceId } = paymentInvoice;

    setActionLoading(invoiceId);
    setModalError(null);
    try {
      // 1. Mark cash payment
      await paymentApi.markCashPayment(invoiceId);

      // 2. Execute early/force checkout (cancels pending food/services)
      await paymentApi.earlyCheckout(invoiceId);

      alert(`Đã hoàn tất HỦY TẤT CẢ DỊCH VỤ DỞ DANG và Check-out thành công cho khách ${paymentInvoice.customerName || ""} (Hóa đơn #NS-${invoiceId}). Phòng đã được chuyển sang trạng thái Cần vệ sinh (DIRTY).`);
      setShowPaymentModal(false);
      setPaymentInvoice(null);
      setDetailedInvoice(null);
      setConfirmStep(0);
      fetchInvoices();
    } catch (err) {
      setModalError(err.message || "Không thể thực hiện hủy dịch vụ và check-out.");
    } finally {
      setActionLoading(null);
    }
  };

  const handlePrintInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoicePrintModal(true);
  };

  const handleEditPaymentBlocked = () => {
    alert(
      "Cảnh báo bảo mật: Bạn KHÔNG CÓ QUYỀN sửa đổi thông tin số liệu hóa đơn trực tiếp! Mọi điều chỉnh phải được thực hiện thông qua nghiệp vụ thêm/bớt dịch vụ phát sinh hoặc do Admin/Kế toán trưởng phê duyệt.",
    );
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  const formatStayDates = (inDate, outDate) => {
    if (!inDate || !outDate) return "—";
    const d1 = new Date(inDate).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
    const d2 = new Date(outDate).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
    return `${d1} - ${d2}`;
  };

  // Compute Statistics for Overview Cards
  const pendingCheckoutInvoices = payments.filter(p => p.status?.toUpperCase() !== "PAID" && p.bookingStatus !== "PENDING_DEPOSIT");
  const pendingCheckoutCount = pendingCheckoutInvoices.length;
  const pendingCheckoutAmount = pendingCheckoutInvoices.reduce((acc, p) => acc + (p.amountDue || 0), 0);

  const paidInvoices = payments.filter(p => p.status?.toUpperCase() === "PAID");
  const paidCount = paidInvoices.length;
  const paidAmount = paidInvoices.reduce((acc, p) => acc + (p.finalAmount || 0), 0);

  const pendingDepositCount = payments.filter(p => p.bookingStatus === "PENDING_DEPOSIT").length;

  // Filter payments by Tab and Search Term
  const filteredPayments = payments.filter((p) => {
    const isPaid = p.status?.toUpperCase() === "PAID";
    const isPendingDeposit = p.bookingStatus === "PENDING_DEPOSIT";

    // Status Tab Filter
    let matchesTab = true;
    if (statusTab === "UNPAID") {
      matchesTab = !isPaid && !isPendingDeposit;
    } else if (statusTab === "PAID") {
      matchesTab = isPaid;
    } else if (statusTab === "PENDING_DEPOSIT") {
      matchesTab = isPendingDeposit;
    }

    // Search Term Filter
    let matchesSearch = true;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      const customer = (p.customerName || "").toLowerCase();
      const invoiceId = String(p.invoiceId || "");
      const bookingId = String(p.bookingId || "");
      const room = (p.roomNumber || "").toLowerCase();
      matchesSearch =
        customer.includes(term) ||
        invoiceId.includes(term) ||
        bookingId.includes(term) ||
        room.includes(term);
    }

    return matchesTab && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-sage-500 bg-white border border-primary-100 rounded-xl shadow-xs">
        <Loader2 className="h-8 w-8 animate-spin text-primary-800 mb-3" />
        <span className="text-xs font-semibold">Đang tải danh sách hóa đơn từ cơ sở dữ liệu...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-6 text-left text-red-700 text-xs sm:text-sm space-y-3 rounded-xl">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="font-bold">Lỗi tải dữ liệu hóa đơn</span>
        </div>
        <p>{error}</p>
        <button
          onClick={fetchInvoices}
          className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-semibold text-xs transition-colors cursor-pointer rounded-lg"
        >
          Tải lại danh sách
        </button>
      </div>
    );
  }

  const activeInvoiceData = detailedInvoice || paymentInvoice;

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header & Refresh */}
      <div className="bg-white border border-primary-100 p-5 rounded-xl shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-sage-950">
              Quản Lý Hóa Đơn & Check-out Khách Hàng
            </h3>
            <p className="text-xs text-sage-500 mt-1">
              Phân loại rõ ràng khách hàng đang lưu trú chờ check-out (thu nợ) và khách hàng đã trả phòng thành công.
            </p>
          </div>
          <button
            onClick={fetchInvoices}
            className="self-start sm:self-center px-4 py-2 border border-primary-200 text-xs font-bold text-sage-700 hover:bg-primary-50 cursor-pointer flex items-center gap-1.5 rounded-lg shadow-xs transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5 text-primary-800" />
            Làm mới dữ liệu
          </button>
        </div>
      </div>

      {/* KPI CLASSIFICATION CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card 1: Chờ Check-Out (Thu nợ) */}
        <div
          onClick={() => setStatusTab("UNPAID")}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-xs flex items-center justify-between ${statusTab === "UNPAID"
              ? "bg-red-50/70 border-red-400 ring-2 ring-red-400/30"
              : "bg-white border-primary-100 hover:border-red-300"
            }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
              <span className="text-[11px] font-black uppercase tracking-wider text-red-700">CHỜ CHECK-OUT (CÒN NỢ)</span>
            </div>
            <p className="text-2xl font-black text-gray-900">{pendingCheckoutCount} <span className="text-xs font-normal text-gray-500">lượt lưu trú</span></p>
            <p className="text-[11px] text-red-650 font-bold font-mono">Dư nợ: {formatCurrency(pendingCheckoutAmount)}</p>
          </div>
          <div className="p-3 bg-red-100 text-red-700 rounded-xl">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Đã Check-Out (Thanh toán xong) */}
        <div
          onClick={() => setStatusTab("PAID")}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-xs flex items-center justify-between ${statusTab === "PAID"
              ? "bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-400/30"
              : "bg-white border-primary-100 hover:border-emerald-300"
            }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800">ĐÃ CHECK-OUT (ĐÃ THU)</span>
            </div>
            <p className="text-2xl font-black text-gray-900">{paidCount} <span className="text-xs font-normal text-gray-500">hóa đơn</span></p>
            <p className="text-[11px] text-emerald-700 font-bold font-mono">Đã thu: {formatCurrency(paidAmount)}</p>
          </div>
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* CLASSIFICATION TABS & SEARCH CONTROLS */}
      <div className="bg-white border border-primary-100 p-4 rounded-xl shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">

          {/* Status Filter Tab Buttons */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 rounded-lg w-full md:w-auto">
            <button
              onClick={() => setStatusTab("ALL")}
              className={`px-4 py-2 text-xs font-extrabold rounded-md transition-all cursor-pointer uppercase ${statusTab === "ALL"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
                }`}
            >
              Tất cả ({payments.length})
            </button>

            <button
              onClick={() => setStatusTab("UNPAID")}
              className={`px-4 py-2 text-xs font-black rounded-md transition-all cursor-pointer uppercase flex items-center gap-1.5 ${statusTab === "UNPAID"
                  ? "bg-red-600 text-white shadow-md"
                  : "text-red-700 hover:bg-red-50"
                }`}
            >
              Chờ Check-out ({pendingCheckoutCount})
            </button>

            <button
              onClick={() => setStatusTab("PAID")}
              className={`px-4 py-2 text-xs font-black rounded-md transition-all cursor-pointer uppercase flex items-center gap-1.5 ${statusTab === "PAID"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-emerald-800 hover:bg-emerald-50"
                }`}
            >
              Đã Check-out ({paidCount})
            </button>
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên khách, phòng, mã HĐ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-600 shadow-xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Invoice Table */}
      <div className="bg-white border border-primary-100 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-primary-50/50 text-sage-600 font-bold border-b border-primary-100">
                <th className="p-4">Mã HĐ</th>
                <th className="p-4">Khách Hàng</th>
                <th className="p-4">Phòng</th>
                <th className="p-4">Thời Gian Lưu Trú</th>
                <th className="p-4 text-right">Tổng HĐ (100%)</th>
                <th className="p-4 text-right">Đã Cọc (30%)</th>
                <th className="p-4 text-right">Còn Nợ (Cọc/70%+DV)</th>
                <th className="p-4 text-center">Trạng Thái Check-out</th>
                <th className="p-4 text-center">Tác vụ thu ngân</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-50/50">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="9" className="p-12 text-center text-sage-400 italic">
                    Không tìm thấy dữ liệu hóa đơn nào phù hợp bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => {
                  const isCancelled = p.status?.toUpperCase() === "CANCELLED" || p.bookingStatus?.toUpperCase() === "CANCELLED" || (p.refundAmount && p.refundAmount > 0);
                  const isRefunded = p.cancellationReason?.includes("[ĐÃ HOÀN TIỀN CHUYỂN KHOẢN]");
                  const isPaid = p.status?.toUpperCase() === "PAID";
                  const methodText = p.vnpayTranId ? "VNPAY" : "Tiền mặt tại quầy";
                  const isPendingDeposit = p.bookingStatus === "PENDING_DEPOSIT";

                  return (
                    <tr
                      key={p.invoiceId}
                      className={`hover:bg-primary-50/20 transition-all ${isPaid ? "bg-emerald-50/10" : "bg-white"
                        }`}
                    >
                      <td className="p-4 font-bold text-primary-950 font-mono">#NS-{p.invoiceId}</td>
                      <td className="p-4 font-bold text-sage-950">
                        {p.customerName || "Khách vãng lai"}
                      </td>
                      <td className="p-4 text-sage-700">
                        <span className="px-2 py-0.5 bg-primary-100 text-primary-900 font-bold font-mono rounded">
                          {p.roomNumber || "Chưa gán"}
                        </span>
                      </td>
                      <td className="p-4 text-sage-700 font-medium">
                        {formatStayDates(p.checkInDate, p.checkOutDate)}
                      </td>
                      <td className="p-4 text-right font-semibold text-sage-950">
                        {formatCurrency(p.finalAmount)}
                      </td>
                      <td className="p-4 text-right text-sage-600">
                        {formatCurrency(p.depositAmount)}
                      </td>
                      <td className={`p-4 text-right font-black text-sm ${isCancelled ? "text-sage-400" : isPaid ? "text-emerald-700" : "text-red-700"}`}>
                        {isCancelled
                          ? "—"
                          : isPaid
                            ? "0 ₫"
                            : isPendingDeposit
                              ? `${formatCurrency(p.finalAmount * 0.3)} (Cọc)`
                              : formatCurrency(p.amountDue)}
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isCancelled
                              ? isRefunded
                                ? "bg-teal-100 text-teal-800 border border-teal-300"
                                : "bg-red-100 text-red-800 border border-red-300"
                              : isPaid
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : isPendingDeposit
                                  ? "bg-amber-100 text-amber-800 border border-amber-300"
                                  : "bg-red-100 text-red-800 border border-red-300 animate-pulse"
                            }`}
                        >
                          {isCancelled
                            ? isRefunded
                              ? "✓ ĐÃ HỦY & ĐÃ HOÀN TIỀN"
                              : "🔴 ĐÃ HỦY (CHỜ HOÀN)"
                            : isPaid
                              ? "✓ ĐÃ CHECK-OUT"
                              : isPendingDeposit
                                ? "CHỜ THU CỌC"
                                : "🔴 CHỜ CHECK-OUT"}
                        </span>
                        {isPaid && !isCancelled && (
                          <span className="block text-[9px] text-sage-500 mt-1 italic">
                            ({methodText})
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          {isCancelled && !isRefunded && (
                            <button
                              onClick={() => handleConfirmRefund(p)}
                              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-black uppercase tracking-wide cursor-pointer inline-flex items-center gap-1 shadow-md hover:shadow-lg transition-all"
                              title="Xác nhận đã chuyển khoản hoàn tiền cho khách"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              <span>Xác Nhận Đã Chuyển Khoản</span>
                            </button>
                          )}
                          {!isPaid && !isCancelled ? (
                            <button
                              onClick={() => openPaymentModal(p)}
                              disabled={actionLoading === p.invoiceId}
                              className={`px-3.5 py-2 text-white rounded-lg text-xs font-black uppercase tracking-wide cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all active:scale-95 border ${isPendingDeposit
                                  ? "bg-amber-600 hover:bg-amber-700 border-amber-700"
                                  : "bg-emerald-600 hover:bg-emerald-700 border-emerald-700"
                                }`}
                            >
                              {actionLoading === p.invoiceId ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : isPendingDeposit ? (
                                "Thu tiền cọc"
                              ) : (
                                "Thanh toán & Check-out"
                              )}
                            </button>
                          ) : (
                            <button
                              onClick={handleEditPaymentBlocked}
                              className="px-3 py-1.5 bg-gray-100 text-gray-400 rounded-lg text-[10px] font-bold uppercase cursor-not-allowed border border-gray-200"
                            >
                              Khóa
                            </button>
                          )}
                          <button
                            onClick={() => handlePrintInvoice(p)}
                            className="p-2 bg-primary-100 hover:bg-primary-200 text-primary-950 rounded-lg cursor-pointer transition-colors"
                            title="Xem hóa đơn thanh toán"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Print Modal */}
      {showInvoicePrintModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto print:p-0 print:shadow-none border border-primary-200 rounded-xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-primary-50 pb-3 print:hidden">
              <h3 className="font-serif text-lg font-normal text-sage-950">
                Chi Tiết Hóa Đơn Thanh Toán
              </h3>
              <button
                onClick={() => setShowInvoicePrintModal(false)}
                className="text-sage-400 hover:text-sage-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Print Area */}
            <div className="space-y-6 text-left" id="staff-print-area">
              {/* Branding */}
              <div className="flex justify-between items-start border-b border-primary-100 pb-4">
                <div>
                  <h2 className="font-serif text-xl font-normal text-primary-900 uppercase tracking-wide">
                    NGŨ SƠN RESORT & SPA
                  </h2>
                  <p className="text-[10px] text-sage-500 mt-1">
                    Hòa Sơn, Hòa Vang, Đà Nẵng, Việt Nam
                  </p>
                  <p className="text-[10px] text-sage-500">
                    Hotline: +84 236 3888 999 | Email: billing@ngusonresort.com
                  </p>
                </div>
                <div className="text-right">
                  <h4 className="font-bold text-sm text-sage-950 uppercase tracking-wider">
                    HÓA ĐƠN KHÁCH SẠN
                  </h4>
                  <p className="text-[10px] text-red-800 mt-1 font-bold">
                    Mã hóa đơn: #NS-{selectedInvoice.invoiceId}
                  </p>
                  <p className="text-[10px] text-sage-500">
                    Mã đặt phòng: #BK-{selectedInvoice.bookingId}
                  </p>
                  <p className="text-[10px] text-sage-500">
                    Ngày xuất: {formatDate(selectedInvoice.paymentTime || new Date())}
                  </p>
                </div>
              </div>

              {/* Guest & Room Info */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-primary-50/20 p-4 border border-primary-50 rounded-lg">
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Khách Hàng
                  </span>
                  <span className="font-bold text-sage-950 block text-sm mt-0.5">
                    {selectedInvoice.customerName || "Khách vãng lai"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Phòng Đã Gán
                  </span>
                  <span className="font-bold text-primary-950 block text-sm mt-0.5 font-mono">
                    {selectedInvoice.roomNumber || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Ngày Nhận Phòng (Check-in)
                  </span>
                  <span className="font-medium text-sage-900 block mt-0.5">
                    {formatDate(selectedInvoice.checkInDate)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Ngày Trả Phòng (Check-out)
                  </span>
                  <span className="font-medium text-sage-900 block mt-0.5">
                    {formatDate(selectedInvoice.checkOutDate)}
                  </span>
                </div>
              </div>

              {/* Items Breakdown Table */}
              <div className="border-t border-primary-100 pt-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-primary-100 text-sage-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-2 text-left">Nội Dung Hạng Mục</th>
                      <th className="py-2 text-right">Chi Phí (VND)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary-50">
                    <tr>
                      <td className="py-3 font-semibold text-sage-900">
                        Chi phí phòng nghỉ & Gói trị liệu
                      </td>
                      <td className="py-3 text-right font-bold text-sage-950">
                        {formatCurrency(selectedInvoice.roomSubtotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-sage-900">
                        Chi phí Dịch vụ Spa trị liệu phát sinh
                      </td>
                      <td className="py-3 text-right font-bold text-sage-950">
                        {formatCurrency(selectedInvoice.spaSubtotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-sage-900">
                        Chi phí Ẩm thực tại nhà hàng & Room Service
                      </td>
                      <td className="py-3 text-right font-bold text-sage-950">
                        {formatCurrency(selectedInvoice.foodSubtotal)}
                      </td>
                    </tr>
                    {selectedInvoice.serviceSubtotal > 0 && (
                      <tr>
                        <td className="py-3 font-semibold text-sage-900">
                          Chi phí Dịch vụ phát sinh khác (Giặt là, Tour,...)
                        </td>
                        <td className="py-3 text-right font-bold text-sage-950">
                          {formatCurrency(selectedInvoice.serviceSubtotal)}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-3 text-sage-500 italic">
                        Thuế GTGT & Phí dịch vụ (10%)
                      </td>
                      <td className="py-3 text-right text-sage-600">
                        {formatCurrency(selectedInvoice.taxAndFees)}
                      </td>
                    </tr>
                    {selectedInvoice.discountAmount > 0 && (
                      <tr>
                        <td className="py-3 px-2 text-sage-500 italic">
                          Tổng tiền tạm tính (trước giảm)
                        </td>
                        <td className="py-3 px-2 text-right text-sage-600">
                          {formatCurrency(
                            (selectedInvoice.roomSubtotal || 0) +
                            (selectedInvoice.spaSubtotal || 0) +
                            (selectedInvoice.foodSubtotal || 0) +
                            (selectedInvoice.serviceSubtotal || 0) +
                            (selectedInvoice.taxAndFees || 0)
                          )}
                        </td>
                      </tr>
                    )}
                    {selectedInvoice.discountAmount > 0 && (
                      <tr className="text-primary-850 font-semibold bg-primary-50/10">
                        <td className="py-3 px-2">
                          Mã giảm giá đã áp dụng ({selectedInvoice.voucherCode})
                        </td>
                        <td className="py-3 px-2 text-right text-primary-900">
                          - {formatCurrency(selectedInvoice.discountAmount)}
                        </td>
                      </tr>
                    )}
                    <tr className="bg-primary-50/20 font-bold text-primary-950 border-t border-primary-200">
                      <td className="py-3 px-2 text-primary-900">
                        TỔNG HÓA ĐƠN TỔNG CỘNG (100%)
                      </td>
                      <td className="py-3 px-2 text-right text-primary-950 text-sm">
                        {formatCurrency(selectedInvoice.finalAmount)}
                      </td>
                    </tr>
                    <tr className="text-green-700 font-semibold bg-green-50/20">
                      <td className="py-3 px-2">
                        Đã thanh toán tiền đặt cọc trước (30%)
                      </td>
                      <td className="py-3 px-2 text-right">
                        - {formatCurrency(selectedInvoice.depositAmount)}
                      </td>
                    </tr>
                    <tr className="bg-red-50/20 font-bold text-red-950 border-t-2 border-red-100">
                      <td className="py-3 px-2 text-red-900">
                        SỐ TIỀN CÒN NỢ CẦN THU (70% + DV)
                      </td>
                      <td className="py-3 px-2 text-right text-red-700 text-base">
                        {selectedInvoice.status?.toUpperCase() === "PAID"
                          ? "0 ₫ (Đã thanh toán)"
                          : formatCurrency(selectedInvoice.amountDue)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Payment Details */}
              <div className="grid grid-cols-2 gap-4 text-xs pt-4 border-t border-primary-100 bg-primary-50/10 p-4 rounded-lg">
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Phương Thức Thanh Toán
                  </span>
                  <span className="font-semibold text-sage-800 text-sm mt-0.5">
                    {selectedInvoice.status?.toUpperCase() === "PAID"
                      ? (selectedInvoice.vnpayTranId ? "Chuyển khoản VNPAY" : "Tiền mặt tại quầy")
                      : "Chưa thanh toán"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Trạng Thái Giao Dịch
                  </span>
                  <span
                    className={`font-bold text-sm mt-0.5 block uppercase ${selectedInvoice.status?.toUpperCase() === "PAID"
                        ? "text-green-700"
                        : "text-red-700"
                      }`}
                  >
                    {selectedInvoice.status?.toUpperCase() === "PAID"
                      ? "ĐÃ THANH TOÁN XONG"
                      : "CHƯA THANH TOÁN (CÒN NỢ)"}
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-center text-sage-400 italic pt-6">
                Cảm ơn Quý khách đã lựa chọn dịch vụ nghỉ dưỡng trị liệu tại Ngũ Sơn Resort & Spa!
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end space-x-2 pt-4 border-t border-primary-50 print:hidden">
              <button
                type="button"
                onClick={() => setShowInvoicePrintModal(false)}
                className="px-4 py-2 border border-primary-100 text-xs font-semibold uppercase tracking-wider hover:bg-primary-50 cursor-pointer rounded-lg"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-primary-800 text-white text-xs font-semibold uppercase tracking-wider hover:bg-primary-900 cursor-pointer flex items-center space-x-1.5 rounded-lg"
              >
                <Printer className="h-4 w-4" />
                <span>In hóa đơn (Ctrl+P)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Detailed Payment & Checkout Modal */}
      {showPaymentModal && paymentInvoice && (() => {
        const isPendingDeposit = paymentInvoice.bookingStatus === "PENDING_DEPOSIT";
        const inv = activeInvoiceData || paymentInvoice;
        const payableAmount = isPendingDeposit ? (inv.depositAmount || inv.finalAmount * 0.3) : inv.amountDue;
        const changeAmount = amountGiven ? Math.max(0, Number(amountGiven) - payableAmount) : 0;
        const canConfirm = paymentMethod !== "cash" || (Number(amountGiven) >= payableAmount);

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white max-w-2xl w-full p-6 sm:p-8 space-y-6 rounded-xl border border-primary-200 shadow-2xl overflow-y-auto max-h-[90vh] text-left relative">
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setPaymentInvoice(null);
                  setDetailedInvoice(null);
                  setConfirmStep(0);
                }}
                className="absolute top-4 right-4 text-sage-400 hover:text-sage-950 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Modal Header */}
              <div className="border-b border-primary-100 pb-3">
                <h3 className="font-serif text-lg font-bold text-sage-950 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary-800" />
                  Xác Nhận Thanh Toán & Bóc Tách Hóa Đơn #NS-{paymentInvoice.invoiceId}
                </h3>
                <p className="text-xs text-sage-500 mt-1">
                  Kiểm tra bóc tách chi phí thực tế, áp dụng mã giảm giá và xác nhận thu tiền dư nợ khi trả phòng.
                </p>
              </div>

              {fetchingDetails ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3 text-sage-500">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Đang tải chi tiết các dịch vụ đã sử dụng...</span>
                </div>
              ) : (
                <div className="space-y-5 text-xs">
                  {/* Modal Warning / Error Box & Double Confirmation System */}
                  {modalError && (
                    <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg text-xs space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-red-650 flex-shrink-0" />
                        <span className="font-bold">{modalError}</span>
                      </div>

                      {/* DOUBLE CONFIRMATION CONTAINER */}
                      {confirmStep === 0 && (
                        <div className="pt-2 border-t border-red-200/60 flex justify-end">
                          <button
                            type="button"
                            onClick={() => setConfirmStep(1)}
                            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-wide text-xs cursor-pointer border border-red-700 flex items-center gap-2 shadow-md hover:shadow-lg transition-all rounded-lg active:scale-95"
                          >
                            <LogOut className="h-4 w-4" />
                            Hủy tất cả dịch vụ và check out
                          </button>
                        </div>
                      )}

                      {/* STEP 1 CONFIRMATION BOX */}
                      {confirmStep === 1 && (
                        <div className="p-4 bg-amber-50 border-2 border-amber-400 rounded-lg space-y-3 text-amber-950 animate-fade-in shadow-sm">
                          <div className="flex items-center gap-2 font-bold text-amber-900 text-xs uppercase tracking-wide">
                            <ShieldAlert className="h-4 w-4 text-amber-600" />
                            <span>XÁC NHẬN LẦN 1 / 2: Bạn có chắc chắn muốn HỦY TẤT CẢ các dịch vụ dở dang?</span>
                          </div>
                          <p className="text-xs leading-relaxed text-amber-900 font-medium">
                            Lễ tân đang chuẩn bị HỦY toàn bộ các đơn dịch vụ F&B / Spa chưa hoàn tất để trả phòng ngay. Vui lòng bấm tiếp tục bên dưới để sang bước xác nhận cuối cùng.
                          </p>
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setConfirmStep(0)}
                              className="px-4 py-2 border border-amber-400 bg-white hover:bg-amber-100 text-amber-950 font-bold uppercase tracking-wider text-xs rounded-lg cursor-pointer"
                            >
                              Hủy bỏ
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmStep(2)}
                              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-black uppercase tracking-wider text-xs border border-amber-700 shadow-md cursor-pointer rounded-lg active:scale-95"
                            >
                              Xác nhận lần 1 (Tiếp tục) →
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 2 FINAL CONFIRMATION BOX */}
                      {confirmStep === 2 && (
                        <div className="p-4 bg-red-100 border-2 border-red-600 rounded-lg space-y-3 text-red-950 animate-fade-in shadow-md">
                          <div className="flex items-center gap-2 font-black text-red-700 uppercase tracking-wide text-xs">
                            <ShieldAlert className="h-5 w-5 text-red-700 animate-pulse" />
                            <span>🚨 XÁC NHẬN LẦN 2 (CUỐI CÙNG): Thao tác không thể hoàn tác!</span>
                          </div>
                          <p className="text-xs leading-relaxed font-bold text-red-900">
                            Tất cả các đơn món ăn chưa ra đồ sẽ bị HỦY VĨNH VIỄN, hóa đơn được chốt dư nợ và phòng chuyển sang trạng thái Trả phòng/Cần vệ sinh (DIRTY).
                          </p>
                          <div className="flex justify-end gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => setConfirmStep(1)}
                              className="px-4 py-2 border border-red-400 bg-white hover:bg-red-50 text-red-950 font-bold uppercase tracking-wider text-xs rounded-lg cursor-pointer"
                            >
                              Quay lại
                            </button>
                            <button
                              type="button"
                              onClick={handleExecuteForceCheckout}
                              disabled={actionLoading === paymentInvoice.invoiceId}
                              className="px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white font-black uppercase tracking-wider text-xs cursor-pointer border-2 border-red-950 flex items-center gap-2 shadow-xl active:scale-95 rounded-lg text-white"
                            >
                              {actionLoading === paymentInvoice.invoiceId ? (
                                <Loader2 className="h-4 w-4 animate-spin text-white" />
                              ) : (
                                "🔥 ĐỒNG Ý HỦY DỊCH VỤ & CHECK-OUT"
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Guest & Stay Summary Header */}
                  <div className="grid grid-cols-2 gap-4 bg-primary-50/20 p-4 border border-primary-100 text-xs rounded-lg">
                    <div>
                      <span className="text-sage-400 block uppercase tracking-wider text-[9px] mb-1 font-bold">Khách Hàng</span>
                      <strong className="text-sage-950 text-sm block">{paymentInvoice.customerName || "Khách vãng lai"}</strong>
                    </div>
                    <div>
                      <span className="text-sage-400 block uppercase tracking-wider text-[9px] mb-1 font-bold">Phòng / Biệt thự</span>
                      <strong className="text-primary-950 font-mono text-sm block">#{paymentInvoice.roomNumber || "Chưa gán"}</strong>
                    </div>
                    <div>
                      <span className="text-sage-400 block uppercase tracking-wider text-[9px] mb-1 font-bold">Thời Gian Lưu Trú</span>
                      <span className="font-medium text-sage-900 block">{formatStayDates(paymentInvoice.checkInDate, paymentInvoice.checkOutDate)}</span>
                    </div>
                    <div>
                      <span className="text-sage-400 block uppercase tracking-wider text-[9px] mb-1 font-bold">Mã Đặt Phòng</span>
                      <span className="font-mono text-sage-900 block font-bold">#BK-{paymentInvoice.bookingId}</span>
                    </div>
                  </div>

                  {/* ITEMIZATION BREAKDOWN SECTION */}
                  <div className="border border-primary-100 bg-[#fafbfa] p-4 text-xs space-y-4 rounded-lg">
                    <h4 className="font-serif font-bold text-sage-900 uppercase tracking-wider border-b border-primary-100 pb-2">
                      Bóc Tách Chi Tiết Chi Phí Dịch Vụ
                    </h4>

                    {/* 🛏️ Room / Villa Charges */}
                    <div className="flex justify-between border-b border-dashed border-primary-100 pb-2">
                      <div>
                        <span className="font-semibold text-sage-900 block">🛏️ Tiền phòng / Villa nghỉ dưỡng</span>
                        <span className="text-[10px] text-sage-400 mt-0.5 block">
                          Check-in: {formatDate(paymentInvoice.checkInDate)} — Check-out: {formatDate(paymentInvoice.checkOutDate)}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-sage-950 text-sm">{formatCurrency(inv.roomSubtotal)}</span>
                    </div>

                    {/* 🍲 Food & Combo Itemization */}
                    {detailedItinerary?.timeline?.some(e => e.type === "FOOD") && (
                      <div className="border-b border-dashed border-primary-100 pb-2 space-y-1.5">
                        <span className="font-semibold text-sage-900 block">🍲 Combo ẩm thực & Các món gọi thêm (F&B):</span>
                        <div className="pl-3 space-y-1 text-sage-700">
                          {detailedItinerary.timeline
                            .filter(e => e.type === "FOOD")
                            .map((event, idx) => (
                              <div key={`food-${idx}`} className="flex justify-between">
                                <span>• {event.title} ({event.description || "SL: 1"})</span>
                                <span className="font-mono">{formatCurrency(event.price)}</span>
                              </div>
                            ))}
                          {inv.foodChildDiscount > 0 && (
                            <div className="flex justify-between text-emerald-700 font-semibold pl-2">
                              <span>👶 Giảm giá ẩm thực Trẻ em:</span>
                              <span className="font-mono">-{formatCurrency(inv.foodChildDiscount)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 💆‍♀️ Spa & Extra Services Itemization */}
                    {detailedItinerary?.timeline?.some(e => e.type === "SPA") && (
                      <div className="border-b border-dashed border-primary-100 pb-2 space-y-1.5">
                        <span className="font-semibold text-sage-900 block">💆‍♀️ Trị liệu Spa & Gói dịch vụ đặt thêm:</span>
                        <div className="pl-3 space-y-1 text-sage-700">
                          {detailedItinerary.timeline
                            .filter(e => e.type === "SPA")
                            .map((event, idx) => (
                              <div key={`spa-${idx}`} className="flex justify-between">
                                <span>• {event.title}</span>
                                <span className="font-mono">{formatCurrency(event.price)}</span>
                              </div>
                            ))}
                          {inv.spaChildDiscount > 0 && (
                            <div className="flex justify-between text-emerald-700 font-semibold pl-2">
                              <span>👶 Giảm giá dịch vụ Trẻ em (Spa):</span>
                              <span className="font-mono">-{formatCurrency(inv.spaChildDiscount)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* VOUCHER APPLICATION SECTION */}
                  <div className="border border-primary-100 p-3.5 bg-white space-y-2 rounded-lg">
                    <h4 className="font-serif font-bold text-sage-900 uppercase tracking-wider text-[11px]">
                      Mã Giảm Giá / Voucher Ưu Đãi
                    </h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={checkoutVoucherCode}
                        onChange={(e) => setCheckoutVoucherCode(e.target.value)}
                        placeholder="Ví dụ: WELCOME10, NGUSON50..."
                        disabled={inv.discountAmount > 0 || isApplyingVoucher}
                        className="flex-1 px-3 py-2 text-xs border border-primary-300 focus:outline-primary-800 uppercase bg-white disabled:bg-sage-50 disabled:text-sage-400 font-mono font-bold rounded-md"
                      />
                      {inv.discountAmount > 0 ? (
                        <button
                          type="button"
                          onClick={handleRemoveModalVoucher}
                          disabled={isApplyingVoucher}
                          className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-bold uppercase tracking-wider cursor-pointer border border-red-200 text-[10px] rounded-md"
                        >
                          Gỡ bỏ
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyModalVoucher}
                          disabled={isApplyingVoucher || !checkoutVoucherCode.trim()}
                          className="px-5 py-2 bg-primary-800 hover:bg-primary-900 text-white font-bold uppercase tracking-wider disabled:opacity-50 transition-all cursor-pointer border-none text-[10px] rounded-md"
                        >
                          {isApplyingVoucher ? "Đang áp dụng..." : "Áp dụng"}
                        </button>
                      )}
                    </div>
                    {inv.discountAmount > 0 && (
                      <p className="text-[10px] text-emerald-700 font-bold">
                        ✓ Đã áp dụng mã Voucher ({inv.voucherCode}) - Giảm thành công {formatCurrency(inv.discountAmount)}
                      </p>
                    )}
                  </div>

                  {/* PAYMENT METHOD SELECTOR */}
                  <div className="space-y-2 pt-1">
                    <span className="block text-xs font-bold text-sage-800">Phương thức thanh toán dư nợ:</span>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === "cash" ? "border-emerald-600 bg-emerald-50/20 font-bold text-sage-950 shadow-xs" : "border-sage-200 text-sage-600"
                        }`}>
                        <input
                          type="radio"
                          name="paymentMethodModal"
                          value="cash"
                          checked={paymentMethod === "cash"}
                          onChange={() => setPaymentMethod("cash")}
                          className="text-emerald-700 focus:ring-emerald-700 cursor-pointer h-4 w-4"
                        />
                        <span className="text-xs font-bold">Tiền mặt tại quầy (POS)</span>
                      </label>

                      <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === "vnpay" ? "border-amber-600 bg-amber-50/20 font-bold text-sage-950 shadow-xs" : "border-sage-200 text-sage-600"
                        }`}>
                        <input
                          type="radio"
                          name="paymentMethodModal"
                          value="vnpay"
                          checked={paymentMethod === "vnpay"}
                          onChange={() => setPaymentMethod("vnpay")}
                          className="text-amber-700 focus:ring-amber-700 cursor-pointer h-4 w-4"
                        />
                        <span className="text-xs font-bold">Chuyển khoản VNPAY</span>
                      </label>
                    </div>
                  </div>

                  {/* CASH INPUT DETAILS */}
                  {paymentMethod === "cash" && (
                    <div className="space-y-2 border-t border-primary-100 pt-3">
                      <div className="flex justify-between items-center gap-4">
                        <label className="block text-xs font-bold text-sage-800">Số tiền khách đưa (VND):</label>
                        <input
                          type="number"
                          placeholder="Nhập số tiền..."
                          value={amountGiven}
                          onChange={(e) => setAmountGiven(e.target.value)}
                          className="w-1/2 px-3 py-2 border-2 border-emerald-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-700 text-xs font-black font-mono text-sage-950"
                        />
                      </div>
                      <div className="flex justify-between items-center text-xs bg-emerald-50/50 p-3 border border-emerald-200 rounded-md">
                        <span className="text-sage-700 font-bold">Tiền thừa thối lại khách:</span>
                        <span className={`font-mono font-black text-base ${changeAmount > 0 ? "text-emerald-700" : "text-sage-500"}`}>
                          {formatCurrency(changeAmount)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* SUMMARY TOTALS BREAKDOWN */}
                  <div className="border-t border-primary-200 pt-3.5 space-y-2 text-xs bg-primary-50/30 p-4 rounded-lg">
                    <div className="flex justify-between">
                      <span className="text-sage-600 font-medium">Tiền phòng (Villa):</span>
                      <span className="font-semibold font-mono">{formatCurrency(inv.roomSubtotal)}</span>
                    </div>

                    {((inv.spaSubtotal || 0) + (inv.foodSubtotal || 0)) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-sage-600 font-medium">Dịch vụ phát sinh thêm (Spa & F&B):</span>
                        <span className="font-semibold font-mono">{formatCurrency((inv.spaSubtotal || 0) + (inv.foodSubtotal || 0))}</span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span className="text-sage-600 font-medium">Thuế VAT & Phí dịch vụ (10%):</span>
                      <span className="font-semibold font-mono">{formatCurrency(inv.taxAndFees)}</span>
                    </div>

                    {inv.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Giảm giá Voucher ({inv.voucherCode}):</span>
                        <span className="font-mono">-{formatCurrency(inv.discountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-emerald-800 font-bold bg-emerald-100/70 p-2.5 rounded-md">
                      <span>Đã thanh toán tiền đặt cọc (30% / đã thu):</span>
                      <span className="font-mono">-{formatCurrency(inv.depositAmount)}</span>
                    </div>

                    <div className="flex justify-between items-center text-sm bg-emerald-950 text-white p-3 font-serif rounded-md shadow-sm mt-2">
                      <span className="font-bold uppercase tracking-wide">SỐ TIỀN CÒN LẠI CẦN THU:</span>
                      <span className="font-black font-mono text-xl text-emerald-300">{formatCurrency(payableAmount)}</span>
                    </div>
                  </div>

                  {/* MODAL ACTION BUTTONS */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-primary-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPaymentModal(false);
                        setPaymentInvoice(null);
                        setDetailedInvoice(null);
                        setConfirmStep(0);
                      }}
                      className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-800 font-bold text-xs uppercase tracking-wider rounded-lg cursor-pointer transition-colors"
                      disabled={actionLoading === paymentInvoice.invoiceId}
                    >
                      Đóng
                    </button>

                    <button
                      type="button"
                      onClick={handleExecutePayment}
                      disabled={!canConfirm || actionLoading === paymentInvoice.invoiceId}
                      className={`px-6 py-2.5 text-white font-black text-xs uppercase tracking-wider cursor-pointer disabled:bg-gray-300 disabled:text-gray-500 disabled:border-gray-300 disabled:cursor-not-allowed disabled:shadow-none flex items-center gap-2 rounded-lg shadow-md transition-all active:scale-95 ${paymentMethod === "vnpay" ? "bg-amber-600 hover:bg-amber-700 border border-amber-700" : "bg-emerald-600 hover:bg-emerald-700 border border-emerald-700"
                        }`}
                    >
                      {actionLoading === paymentInvoice.invoiceId ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang xử lý...
                        </>
                      ) : paymentMethod === "vnpay" ? (
                        "Tạo Link Thanh Toán VNPAY"
                      ) : (
                        "Xác Nhận Thu Tiền & Check-out"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
