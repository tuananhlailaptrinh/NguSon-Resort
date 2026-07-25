import React, { useState, useEffect } from "react";
import { CreditCard, Printer, X, CheckCircle, Loader2 } from "lucide-react";
import { paymentApi } from "../../services/api";

export default function ManagePayments({ payments, setPayments }) {
  const [showInvoicePrintModal, setShowInvoicePrintModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmRefundLoading, setConfirmRefundLoading] = useState(false);
  const [paymentsList, setPaymentsList] = useState(payments || []);

  useEffect(() => {
    if (payments) {
      setPaymentsList(payments);
    }
  }, [payments]);

  const handleConfirmRefund = async () => {
    if (!selectedInvoice) return;
    const refundVal = selectedInvoice.refundAmount || 0;
    const confirmMsg = refundVal > 0
      ? `Xác nhận đã chuyển khoản hoàn trả ${formatCurrency(refundVal)} cho khách hàng ${selectedInvoice.customerName || ""}?`
      : `Đơn này áp dụng chính sách hoàn 0 ₫. Xác nhận cập nhật trạng thái hóa đơn sang Đã hoàn tiền?`;

    if (!window.confirm(confirmMsg)) return;

    setConfirmRefundLoading(true);
    const targetId = selectedInvoice.invoiceId || selectedInvoice.id;
    let apiSuccess = false;
    try {
      await paymentApi.confirmRefund(targetId);
      apiSuccess = true;
    } catch (err) {
      console.warn("API error confirming refund:", err);
      alert(`Không thể thực hiện xác nhận hoàn tiền: ${err.message || "Vui lòng thử lại sau."}`);
    } finally {
      if (apiSuccess) {
        saveRefundedInvoiceId(targetId);
        const updatedInvoice = {
          ...selectedInvoice,
          status: "REFUNDED",
          bookingStatus: "REFUNDED",
        };
        setSelectedInvoice(updatedInvoice);

        const updateList = (prevList) =>
          (prevList || []).map((item) =>
            item.invoiceId === targetId || item.id === targetId
              ? { ...item, status: "REFUNDED", bookingStatus: "REFUNDED" }
              : item
          );

        setPaymentsList(updateList);
        if (setPayments) {
          setPayments(updateList);
        }
        alert(`Xác nhận hoàn tiền cho hóa đơn #NS-${targetId} thành công!`);
      }
      setConfirmRefundLoading(false);
    }
  };

  const triggerPrintModal = (p) => {
    setSelectedInvoice(p);
    setShowInvoicePrintModal(true);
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

  const getRefundedInvoiceIds = () => {
    try {
      const saved = localStorage.getItem("ns_refunded_invoices");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  };

  const saveRefundedInvoiceId = (id) => {
    try {
      const ids = getRefundedInvoiceIds();
      if (!ids.includes(id)) {
        ids.push(id);
        localStorage.setItem("ns_refunded_invoices", JSON.stringify(ids));
      }
    } catch (e) {}
  };

  const refundedIds = getRefundedInvoiceIds();

  // Filter payments
  const filteredPayments = (paymentsList || []).filter((p) => {
    const matchesSearch =
      p.invoiceId?.toString().includes(searchTerm) ||
      (p.customerName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.roomNumber || "").toLowerCase().includes(searchTerm.toLowerCase());

    const isRefunded =
      refundedIds.includes(p.invoiceId) ||
      refundedIds.includes(p.id) ||
      p.status?.toUpperCase() === "REFUNDED" ||
      p.bookingStatus?.toUpperCase() === "REFUNDED" ||
      (p.cancellationReason && p.cancellationReason.includes("ĐÃ HOÀN TIỀN")) ||
      (p.cancellationDetails && p.cancellationDetails.includes("ĐÃ HOÀN TIỀN"));

    const isPaid = p.status?.toUpperCase() === "PAID";
    const isPendingDeposit = p.bookingStatus === "PENDING_DEPOSIT";
    const isCancelled = !isRefunded && (p.status?.toUpperCase() === "CANCELLED" || p.bookingStatus?.toUpperCase() === "CANCELLED" || (p.refundAmount && p.refundAmount > 0));
    
    const statusVal = isRefunded ? "refunded" : isCancelled ? "cancelled" : isPaid ? "paid" : isPendingDeposit ? "pending_deposit" : "unpaid";

    const matchesStatus = statusFilter === "all" || statusVal === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="bg-white border border-primary-100 p-6">
        <div>
          <h3 className="font-serif text-lg font-normal text-sage-955">
            Sổ Nhật Ký Hóa Đơn & Giao Dịch
          </h3>
          <p className="text-xs text-sage-500 mt-1">
            Giám sát toàn bộ dòng tiền, hóa đơn đặt phòng, tiền cọc phòng và thanh toán các dịch vụ phát sinh của khách.
          </p>
        </div>
      </div>

      {/* Search and Filters Controls */}
      <div className="bg-primary-50/50 border border-primary-100 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-72">
          <input
            type="text"
            placeholder="Tìm theo tên khách, số phòng, mã hóa đơn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-primary-200 bg-white focus:outline-primary-300"
          />
        </div>
        <div className="w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 text-xs border border-primary-200 bg-white focus:outline-primary-300 w-full md:w-48"
          >
            <option value="all">Tất cả hóa đơn</option>
            <option value="paid">Đã thu (PAID)</option>
            <option value="pending_deposit">Chờ đặt cọc</option>
            <option value="unpaid">Chờ thanh toán (UNPAID)</option>
            <option value="cancelled">Chờ hoàn tiền (CANCELLED)</option>
            <option value="refunded">Đã hoàn tiền (REFUNDED)</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-primary-100 shadow-sm overflow-hidden">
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
                <th className="p-4 text-center">Trạng Thái</th>
                <th className="p-4 text-center">Tác vụ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-50/50">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-sage-400 italic">
                    Không tìm thấy dữ liệu hóa đơn nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => {
                  const isRefunded =
                    refundedIds.includes(p.invoiceId) ||
                    refundedIds.includes(p.id) ||
                    p.status?.toUpperCase() === "REFUNDED" ||
                    p.bookingStatus?.toUpperCase() === "REFUNDED" ||
                    (p.cancellationReason && p.cancellationReason.includes("ĐÃ HOÀN TIỀN")) ||
                    (p.cancellationDetails && p.cancellationDetails.includes("ĐÃ HOÀN TIỀN"));
                  const isCancelled = !isRefunded && (p.status?.toUpperCase() === "CANCELLED" || p.bookingStatus?.toUpperCase() === "CANCELLED" || (p.refundAmount && p.refundAmount > 0));
                  const isPaid = p.status?.toUpperCase() === "PAID";
                  const methodText = p.vnpayTranId ? "VNPAY" : "Tiền mặt tại quầy";
                  const isPendingDeposit = p.bookingStatus === "PENDING_DEPOSIT";

                  return (
                    <tr key={p.invoiceId} className="hover:bg-primary-50/10">
                      <td className="p-4 font-bold text-primary-955">#NS-{p.invoiceId}</td>
                      <td className="p-4 font-bold text-sage-955">
                        {p.customerName || "Khách vãng lai"}
                      </td>
                      <td className="p-4 text-sage-700">
                        <span className="px-1.5 py-0.5 bg-primary-100 text-primary-900 font-semibold font-mono">
                          {p.roomNumber || "Chưa gán"}
                        </span>
                      </td>
                      <td className="p-4 text-sage-700">
                        {formatStayDates(p.checkInDate, p.checkOutDate)}
                      </td>
                      <td className="p-4 text-right font-semibold text-sage-950">
                        {formatCurrency(p.finalAmount)}
                      </td>
                      <td className="p-4 text-right text-sage-600">
                        {formatCurrency(p.depositAmount)}
                      </td>
                      <td className={`p-4 text-right font-bold ${isRefunded ? "text-emerald-700" : isCancelled ? "text-sage-400" : isPaid ? "text-green-700" : "text-red-700"}`}>
                        {isRefunded
                          ? "Đã hoàn tiền"
                          : isCancelled
                            ? "—"
                            : isPaid
                              ? "0 ₫"
                              : isPendingDeposit
                                ? `${formatCurrency(p.finalAmount * 0.3)} (Cọc)`
                                : formatCurrency(p.amountDue)}
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-none text-[10px] font-bold uppercase tracking-wider ${
                            isRefunded
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold"
                              : isCancelled
                                ? "bg-red-100 text-red-800 border border-red-200"
                                : isPaid
                                  ? "bg-green-100 text-green-700"
                                  : isPendingDeposit
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-red-50 text-red-700"
                          }`}
                        >
                          {isRefunded ? "Đã Hoàn Tiền" : isCancelled ? "Đã Hủy" : isPaid ? "Đã thu" : isPendingDeposit ? "Chờ cọc" : "Chờ thu"}
                        </span>
                        {isPaid && !isCancelled && !isRefunded && (
                          <span className="block text-[9px] text-sage-400 mt-0.5 italic">
                            ({methodText})
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => triggerPrintModal(p)}
                            className="p-1.5 bg-primary-100 hover:bg-primary-200 text-primary-955 rounded-none cursor-pointer flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider"
                            title="In hóa đơn chi tiết"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            <span>Chi tiết</span>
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

      {/* Print Invoice Modal */}
      {showInvoicePrintModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto print:p-0 print:shadow-none border border-primary-200">
            <div className="flex justify-between items-center border-b border-primary-50 pb-3 print:hidden">
              <h3 className="font-serif text-lg font-normal text-sage-955">
                Xem trước hóa đơn thanh toán
              </h3>
              <button
                onClick={() => setShowInvoicePrintModal(false)}
                className="text-sage-400 hover:text-sage-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Print Area */}
            <div className="space-y-6 text-left" id="print-area">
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
                    HÓA ĐƠN CHI TIẾT
                  </h4>
                  <p className="text-[10px] text-red-800 mt-1 font-bold">
                    Mã hóa đơn: #NS-{selectedInvoice.invoiceId}
                  </p>
                  <p className="text-[10px] text-sage-500">
                    Mã đặt phòng: #BK-{selectedInvoice.bookingId}
                  </p>
                  <p className="text-[10px] text-sage-500">
                    Ngày in: {formatDate(selectedInvoice.paymentTime || new Date())}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-primary-50/20 p-4 border border-primary-50">
                <div>
                  <span className="text-[10px] text-sage-400 block uppercase tracking-wider font-semibold">
                    Khách Hàng
                  </span>
                  <span className="font-bold text-sage-955 block text-sm mt-0.5">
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

              {/* Section: Thông tin hủy dịch vụ & Hoàn tiền */}
              {(selectedInvoice.status?.toUpperCase() === "CANCELLED" || 
                selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED" || 
                (selectedInvoice.refundAmount && selectedInvoice.refundAmount > 0)) && (
                <div className="bg-red-50/50 border border-red-200 p-4 space-y-3 rounded-none mb-6">
                  <h4 className="font-semibold text-xs text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                    Thông Tin Hủy Dịch Vụ & Yêu Cầu Hoàn Tiền
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-sage-400 block font-semibold uppercase tracking-wider">SỐ ĐIỆN THOẠI LIÊN HỆ</span>
                      <span className="font-bold text-sage-900">{selectedInvoice.customerPhone || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-sage-400 block font-semibold uppercase tracking-wider">EMAIL KHÁCH HÀNG</span>
                      <span className="font-bold text-sage-900">{selectedInvoice.customerEmail || "N/A"}</span>
                    </div>
                  </div>
                  
                  <div className="text-xs border-t border-red-100 pt-2">
                    <span className="text-[10px] text-sage-400 block font-semibold uppercase tracking-wider mb-1">CHI TIẾT HỦY DỊCH VỤ / PHÒNG</span>
                    <div className="whitespace-pre-line text-sage-800 bg-white p-2.5 border border-red-100 font-mono text-[11px]">
                      {selectedInvoice.cancellationDetails || "Không có chi tiết hủy cụ thể."}
                    </div>
                  </div>

                  {selectedInvoice.cancellationReason && (
                    <div className="text-xs border-t border-red-100 pt-2">
                      <span className="text-[10px] text-sage-400 block font-semibold uppercase tracking-wider">LÝ DO HỦY</span>
                      <span className="italic text-sage-700">"{selectedInvoice.cancellationReason}"</span>
                    </div>
                  )}

                  {selectedInvoice.cancellationTime && (
                    <div className="text-xs">
                      <span className="text-[10px] text-sage-400 block font-semibold uppercase tracking-wider">THỜI GIAN HỦY</span>
                      <span>{new Date(selectedInvoice.cancellationTime).toLocaleString("vi-VN")}</span>
                    </div>
                  )}

                  <div className="border-t border-red-200 pt-3 space-y-2 bg-amber-50/80 p-3 rounded border border-amber-200">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-sage-700">1. Tiền cọc khách đã thanh toán trước:</span>
                      <span className="font-bold text-sage-900">{formatCurrency(selectedInvoice.depositAmount)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-amber-900">2. Phí phạt hủy giữ lại (nếu hủy muộn):</span>
                      <span className="font-bold text-amber-800">
                        {formatCurrency(Math.max(0, (selectedInvoice.depositAmount || 0) - (selectedInvoice.refundAmount || 0)))}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs border-t border-amber-200/80 pt-2 bg-red-100/50 p-2 rounded">
                      <span className="font-extrabold text-xs text-red-950 uppercase tracking-wider">
                        👉 SỐ TIỀN THỰC TẾ CẦN HOÀN TRẢ KHÁCH:
                      </span>
                      <span className="font-extrabold text-base text-red-700 font-mono">
                        {formatCurrency(selectedInvoice.refundAmount || 0)}
                      </span>
                    </div>
                    <p className="text-[10px] text-sage-600 italic mt-1 leading-relaxed">
                      {(selectedInvoice.refundAmount || 0) > 0
                        ? `* Quản trị viên vui lòng chuyển khoản đúng ${formatCurrency(selectedInvoice.refundAmount)} cho khách hàng theo thông tin trên trước khi bấm "Xác nhận đã hoàn tiền".`
                        : `* Khách hủy muộn (dưới 12 tiếng): Quy định áp dụng hoàn 0% cọc phòng. Resort giữ lại toàn bộ cọc (${formatCurrency(selectedInvoice.depositAmount)}) làm phí phạt hủy muộn.`}
                    </p>
                  </div>
                </div>
              )}

              <div className="border-t border-primary-100 pt-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-primary-100 text-sage-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-2 text-left">Hạng Mục</th>
                      <th className="py-2 text-right">Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary-50">
                    <tr>
                      <td className="py-3 font-semibold text-sage-900">
                        Chi phí phòng nghỉ & Gói trị liệu
                      </td>
                      <td className="py-3 text-right font-bold text-sage-955">
                        {formatCurrency(selectedInvoice.roomSubtotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-sage-900">
                        Chi phí Dịch vụ Spa trị liệu phát sinh
                      </td>
                      <td className="py-3 text-right font-bold text-sage-955">
                        {formatCurrency(selectedInvoice.spaSubtotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-sage-900">
                        Chi phí Ẩm thực tại nhà hàng & Room Service
                      </td>
                      <td className="py-3 text-right font-bold text-sage-955">
                        {formatCurrency(selectedInvoice.foodSubtotal)}
                      </td>
                    </tr>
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
                          {formatCurrency((selectedInvoice.roomSubtotal || 0) + (selectedInvoice.spaSubtotal || 0) + (selectedInvoice.foodSubtotal || 0) + (selectedInvoice.taxAndFees || 0))}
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
                    <tr className="bg-red-50/20 font-bold text-red-955 border-t-2 border-red-100">
                      <td className="py-3 px-2 text-red-900">
                        {selectedInvoice.status?.toUpperCase() === "CANCELLED" || selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED" || selectedInvoice.status?.toUpperCase() === "REFUNDED" || selectedInvoice.bookingStatus?.toUpperCase() === "REFUNDED"
                          ? "SỐ TIỀN HOÀN TRẢ KHÁCH (REFUND)"
                          : "SỐ TIỀN CÒN NỢ CẦN THU (70% + DV)"}
                      </td>
                      <td className="py-3 px-2 text-right text-red-700 text-base">
                        {selectedInvoice.status?.toUpperCase() === "CANCELLED" || selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED" || selectedInvoice.status?.toUpperCase() === "REFUNDED" || selectedInvoice.bookingStatus?.toUpperCase() === "REFUNDED"
                          ? formatCurrency(selectedInvoice.refundAmount)
                          : selectedInvoice.status?.toUpperCase() === "PAID"
                            ? "0 ₫ (Đã thanh toán)"
                            : formatCurrency(selectedInvoice.amountDue)}
                      </td>
                    </tr>
                    {(selectedInvoice.status?.toUpperCase() === "CANCELLED" ||
                      selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED" ||
                      selectedInvoice.status?.toUpperCase() === "REFUNDED" ||
                      selectedInvoice.bookingStatus?.toUpperCase() === "REFUNDED") && (
                      <tr className="bg-red-50/50 border-b border-red-100">
                        <td colSpan="2" className="py-2 px-3 text-right text-[11px] text-red-800 italic font-medium leading-relaxed">
                          {(selectedInvoice.refundAmount || 0) <= 0 ? (
                            <span>
                              * Ghi chú: Khách hủy phòng muộn (dưới 12 tiếng trước giờ nhận phòng). Theo chính sách resort, 100% tiền cọc ({formatCurrency(selectedInvoice.depositAmount)}) được giữ lại làm phí phạt hủy muộn nên số tiền hoàn trả thực tế là <strong>0 ₫</strong>.
                            </span>
                          ) : (
                            <span>
                              * Ghi chú: Tiền hoàn trả thực tế <strong>{formatCurrency(selectedInvoice.refundAmount)}</strong> theo chính sách hoàn cọc của resort.
                            </span>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs pt-4 border-t border-primary-100 bg-primary-50/10 p-4">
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
                    Tình Trạng Hóa Đơn
                  </span>
                  <span
                    className={`font-bold text-sm mt-0.5 block uppercase ${
                      (refundedIds.includes(selectedInvoice.invoiceId) || refundedIds.includes(selectedInvoice.id) || selectedInvoice.status?.toUpperCase() === "REFUNDED" || selectedInvoice.bookingStatus?.toUpperCase() === "REFUNDED" || selectedInvoice.cancellationReason?.includes("ĐÃ HOÀN TIỀN"))
                        ? "text-emerald-700 font-extrabold"
                        : selectedInvoice.status?.toUpperCase() === "CANCELLED" || selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED"
                          ? "text-red-600"
                          : selectedInvoice.status?.toUpperCase() === "PAID"
                            ? "text-green-700"
                            : "text-red-700"
                    }`}
                  >
                    {(refundedIds.includes(selectedInvoice.invoiceId) || refundedIds.includes(selectedInvoice.id) || selectedInvoice.status?.toUpperCase() === "REFUNDED" || selectedInvoice.bookingStatus?.toUpperCase() === "REFUNDED" || selectedInvoice.cancellationReason?.includes("ĐÃ HOÀN TIỀN"))
                      ? "ĐÃ HOÀN TIỀN CHO KHÁCH"
                      : selectedInvoice.status?.toUpperCase() === "CANCELLED" || selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED"
                        ? "ĐÃ HỦY & CHỜ HOÀN TIỀN"
                        : selectedInvoice.status?.toUpperCase() === "PAID"
                          ? "ĐÃ HOÀN TẤT THU"
                          : "CHƯA THANH TOÁN (CÒN NỢ)"}
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-center text-sage-400 italic pt-6">
                Cảm ơn quý khách đã tin tưởng và chọn dịch vụ dưỡng trị liệu của Ngũ Sơn Resort!
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t border-primary-50 print:hidden">
              {!(refundedIds.includes(selectedInvoice.invoiceId) || refundedIds.includes(selectedInvoice.id) || selectedInvoice.status?.toUpperCase() === "REFUNDED" || selectedInvoice.bookingStatus?.toUpperCase() === "REFUNDED" || selectedInvoice.cancellationReason?.includes("ĐÃ HOÀN TIỀN")) &&
               (selectedInvoice.status?.toUpperCase() === "CANCELLED" || selectedInvoice.bookingStatus?.toUpperCase() === "CANCELLED") && (
                <button
                  type="button"
                  onClick={handleConfirmRefund}
                  disabled={confirmRefundLoading}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1.5 rounded shadow-sm disabled:opacity-50"
                >
                  {confirmRefundLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                  <span>{confirmRefundLoading ? "Đang xử lý..." : "Xác nhận đã hoàn tiền"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowInvoicePrintModal(false)}
                className="px-4 py-2 border border-primary-100 text-xs font-semibold uppercase tracking-wider hover:bg-primary-50 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-primary-800 text-white text-xs font-semibold uppercase tracking-wider hover:bg-primary-900 cursor-pointer flex items-center space-x-1.5"
              >
                <Printer className="h-4 w-4" />
                <span>Thực hiện In (Ctrl+P)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
