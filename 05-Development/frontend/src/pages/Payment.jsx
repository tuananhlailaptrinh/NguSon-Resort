import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link, useSearchParams } from "react-router-dom";
import {
  QrCode,
  Building,
  CheckCircle2,
  ArrowLeft,
  Copy,
  Check,
  Calendar,
  User,
  AlertCircle,
  ShieldCheck,
  Info,
  Loader2,
  DollarSign
} from "lucide-react";
import { paymentApi } from "../services/api";

export default function Payment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const invoiceIdParam = searchParams.get("invoiceId");
  const paymentTypeParam = searchParams.get("paymentType") || "DEPOSIT";

  const [invoiceId] = useState(invoiceIdParam ? parseInt(invoiceIdParam, 10) : 0);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState("vnpay"); // 'vnpay', 'cash'
  const [copiedField, setCopiedField] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    // Note: guests without an account can still reach this page after booking.
    // We only redirect to login if they try to perform an action that requires auth
    // (VNPay create-payment requires auth; cash payment is front-desk only).

    if (!invoiceId) {
      setErrorMsg("Không tìm thấy mã hóa đơn trong yêu cầu. Vui lòng tạo đặt phòng trước.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    paymentApi.getInvoice(invoiceId)
      .then((data) => {
        setInvoice(data);
        if (data && data.status === "PAID" && data.remainingAmount === 0) {
          setIsPaid(true);
        } else {
          setIsPaid(false);
        }
        setLoading(false);
      })
      .catch((err) => {
        setErrorMsg(err.message || `Không thể tải thông tin hóa đơn #${invoiceId}.`);
        setLoading(false);
      });
  }, [invoiceId]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(val || 0);
  };

  const isDepositPayment = invoice?.bookingStatus === "PENDING_DEPOSIT";
  const isDepositFlow =
    isDepositPayment ||
    (invoice?.bookingStatus === "CONFIRMED" &&
      invoice?.status === "UNPAID" &&
      Number(invoice?.depositAmount || 0) > 0);
  const depositPayable = isDepositPayment
    ? Math.ceil(Number(invoice?.finalAmount || 0) * 0.3)
    : Number(invoice?.amountDue || invoice?.finalAmount || 0);
  const displayDueAmount = isDepositPayment ? depositPayable : Number(invoice?.amountDue || 0);

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // VNPay payment handler for specific payment types (DEPOSIT or FINAL)
  const handleVNPayPayment = (type) => {
    setIsProcessing(true);

    // If paying remaining balance, validate checkout locks first
    const validationPromise = (type === "FINAL")
      ? paymentApi.validateCheckout(invoice.bookingId)
      : Promise.resolve();

    validationPromise
      .then(() => {
        return paymentApi.createPaymentUrl(invoiceId, type, "VNPAY");
      })
      .then((data) => {
        setIsProcessing(false);
        if (data && data.paymentUrl) {
          window.location.href = data.paymentUrl;
        } else {
          alert("Không tạo được liên kết thanh toán từ VNPay. Vui lòng thử lại.");
        }
      })
      .catch((err) => {
        setIsProcessing(false);
        alert(err.message || "Đã xảy ra lỗi khi tạo liên kết thanh toán VNPay.");
      });
  };

  // Cash payment handler (simulation at reception counter)
  const handleCashPayment = () => {
    setIsProcessing(true);

    paymentApi.markCashPayment(invoiceId)
      .then((data) => {
        if (data.bookingStatus === "CONFIRMED" && data.status === "UNPAID") {
          setIsProcessing(false);
          setIsPaid(true);
          setInvoice(data);
          return;
        }

        // Final check-out payment flow
        paymentApi.performCheckout(invoiceId)
          .then(() => {
            setIsProcessing(false);
            setIsPaid(true);
            setInvoice(data);
          })
          .catch((err) => {
            console.warn("Perform checkout failed after cash payment: ", err);
            setIsProcessing(false);
            setIsPaid(true);
          });
      })
      .catch((err) => {
        setIsProcessing(false);
        alert(err.message || "Không thể xác nhận thanh toán bằng tiền mặt.");
      });
  };

  if (loading) {
    return (
      <div className="bg-[#fafbfa] min-h-screen pt-36 pb-20 flex flex-col items-center justify-center font-sans text-sage-950">
        <div className="p-8 bg-white border border-primary-100 text-center shadow-md max-w-md w-full space-y-4">
          <Loader2 className="h-12 w-12 text-primary-800 animate-spin mx-auto" />
          <h3 className="font-serif text-lg font-bold text-sage-900">Đang tải hóa đơn...</h3>
          <p className="text-xs text-sage-500 font-light leading-relaxed">
            Hệ thống đang truy xuất dữ liệu Guest Folio từ cơ sở dữ liệu Resort. Vui lòng chờ trong giây lát.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">

        {/* Navigation Header */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center text-xs font-semibold tracking-wider text-sage-600 hover:text-primary-800 transition-colors uppercase"
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Quay lại trang chủ
          </Link>

          <span className="text-[10px] bg-primary-100/50 border border-primary-200 text-primary-900 px-3 py-1 font-semibold uppercase tracking-wider">
            Thanh toán hóa đơn #NS-{invoiceId}
          </span>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 text-sm mb-8 text-center space-y-3">
            <AlertCircle className="h-10 w-10 text-red-650 mx-auto" />
            <p className="font-semibold">{errorMsg}</p>
            <p className="text-xs font-light text-sage-500">
              Vui lòng quay lại trang đặt phòng để tạo hóa đơn hợp lệ.
            </p>
          </div>
        )}

        {!errorMsg && (
          isPaid ? (
            /* Payment success screen */
            <div className="bg-white border border-primary-100 max-w-2xl mx-auto p-8 sm:p-12 text-center shadow-md animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />

              <div className="inline-flex p-4 bg-primary-100 text-primary-800 rounded-full mb-6">
                <CheckCircle2 className="h-14 w-14" />
              </div>

              <h1 className="font-serif text-3xl font-normal text-sage-900 mb-2">
                {isDepositFlow ? "Thanh Toán Cọc Thành Công!" : "Thanh Toán Thành Công!"}
              </h1>
              <p className="text-xs sm:text-sm text-sage-600 max-w-md mx-auto mb-8 font-light leading-relaxed">
                {isDepositFlow
                  ? "Cảm ơn quý khách đã thanh toán tiền cọc. Đặt phòng đã được xác nhận. Số dư còn lại sẽ thanh toán khi trả phòng."
                  : "Cảm ơn quý khách đã hoàn tất thanh toán hóa đơn. Thủ tục Check-out đã được thực hiện tự động và trạng thái phòng đã đổi thành **DIRTY** để vệ sinh."}
              </p>

              {/* Receipt invoice detail box */}
              <div className="border border-primary-100 bg-primary-50/20 text-left p-6 sm:p-8 space-y-4 mb-8 text-xs sm:text-sm">
                <div className="flex justify-between pb-3 border-b border-primary-100">
                  <span className="font-bold uppercase tracking-wider text-sage-400 text-[10px]">
                    Hóa Đơn Tổng Hợp
                  </span>
                  <span className="font-mono text-primary-800 font-bold">
                    Mã Hóa Đơn: #NS-{invoice?.invoiceId}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-y-2.5">
                  <span className="text-sage-500 font-light">Mã khách hàng:</span>
                  <span className="font-semibold text-right">#USR-{invoice?.userId}</span>

                  <span className="text-sage-500 font-light">Mã đặt phòng:</span>
                  <span className="font-semibold text-right">#BK-{invoice?.bookingId}</span>

                  <span className="text-sage-500 font-light">Trạng thái Hóa đơn:</span>
                  <span className={`font-bold text-right uppercase ${isDepositFlow ? "text-amber-700" : "text-green-700"}`}>
                    {isDepositFlow ? "ĐÃ THANH TOÁN CỌC" : "ĐÃ THANH TOÁN"}
                  </span>

                  <span className="text-sage-500 font-light">Trạng thái đặt cọc:</span>
                  <span className="font-semibold text-right uppercase text-green-800">ĐÃ THANH TOÁN (PAID)</span>
                </div>

                <div className="pt-3 border-t border-primary-100 flex justify-between items-center text-sm sm:text-base font-serif">
                  <span className="font-normal text-sage-900">
                    {isDepositFlow ? "Tiền cọc đã thanh toán (30%):" : "Tổng thanh toán:"}
                  </span>
                  <span className="font-bold text-primary-900">
                    {formatCurrency(isDepositFlow ? invoice?.depositAmount || depositPayable : invoice?.amountDue || invoice?.finalAmount)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center px-8 py-3 bg-primary-800 text-white text-xs font-semibold tracking-wider hover:bg-primary-900 transition-all uppercase rounded-none cursor-pointer"
                >
                  Về trang chủ
                </Link>
                <Link
                  to={`/payment-result?vnp_ResponseCode=00&vnp_TxnRef=${invoice?.invoiceId}&vnp_TransactionNo=SUCCESS-${invoice?.invoiceId}`}
                  className="inline-flex items-center justify-center px-8 py-3 border border-sage-800 text-sage-800 text-xs font-semibold tracking-wider hover:bg-sage-50 transition-all uppercase rounded-none cursor-pointer"
                >
                  Xem Trang Feedback
                </Link>
              </div>

              <div className="mt-8 pt-6 border-t border-sage-100 flex justify-center items-center text-[10px] text-sage-400 space-x-2">
                <ShieldCheck className="h-4 w-4 text-primary-600" />
                <span>Giao dịch hoàn tất và ghi nhận nhật ký hệ thống</span>
              </div>
            </div>
          ) : (
            /* Checkout page layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

              {/* Left Column: Summary of Booking & Folio Items */}
              <div className="lg:col-span-5 bg-white border border-primary-100 p-6 sm:p-8 space-y-6 shadow-xs text-left">
                <div className="border-b border-primary-100 pb-4">
                  <span className="text-[10px] font-bold text-primary-750 uppercase tracking-widest block mb-1">
                    Ngũ Sơn Resort & Spa
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-sage-950 mb-1">
                    Chi Tiết Guest Folio
                  </h2>
                </div>

                {/* Guest & Booking metadata */}
                <div className="space-y-4 text-xs sm:text-sm">
                  <div className="flex items-center space-x-3 text-sage-700">
                    <User className="h-4.5 w-4.5 text-primary-400 flex-shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase text-sage-400 block tracking-wider leading-none mb-1">
                        Thông tin khách hàng
                      </span>
                      <span className="font-semibold text-sage-900">Mã KH: #USR-{invoice?.userId}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 text-sage-700">
                    <Calendar className="h-4.5 w-4.5 text-primary-400 flex-shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase text-sage-400 block tracking-wider leading-none mb-1">
                        Mã đặt phòng liên kết
                      </span>
                      <span className="font-semibold text-sage-900">#BK-{invoice?.bookingId}</span>
                    </div>
                  </div>
                </div>

                {/* Itemized Line Items from Database */}
                <div className="border-t border-primary-100 pt-4 text-xs">
                  <span className="text-[10px] font-bold text-sage-400 uppercase tracking-widest block mb-2.5">
                    Dịch vụ chi tiết (Folio Items):
                  </span>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {invoice?.items && invoice.items.length > 0 ? (
                      invoice.items.map((item) => (
                        <div key={item.id} className="bg-sage-50/50 p-2.5 border border-primary-50 flex justify-between items-start gap-4">
                          <div>
                            <span className="font-semibold text-sage-900 block">{item.description}</span>
                            <span className="text-[10px] text-sage-400 uppercase tracking-wider block mt-0.5">
                              Loại: {item.itemType} &times; {item.quantity}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-sage-900">{formatCurrency(item.totalPrice)}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sage-400 italic font-light">Chưa ghi nhận dòng chi phí dịch vụ nào.</p>
                    )}
                  </div>
                </div>

                {/* Price summary table */}
                <div className="border-t border-primary-100 pt-6 space-y-3.5 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-sage-500 font-light">Tiền phòng (Villa):</span>
                    <span className="font-semibold font-mono">{formatCurrency(invoice?.roomSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-500 font-light">Trị liệu Spa phát sinh:</span>
                    <span className="font-semibold font-mono">{formatCurrency(invoice?.spaSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-500 font-light">Dịch vụ ẩm thực F&B phát sinh:</span>
                    <span className="font-semibold font-mono">{formatCurrency(invoice?.foodSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-500 font-light">Thuế VAT & Phí dịch vụ (10%):</span>
                    <span className="font-semibold font-mono">{formatCurrency(invoice?.taxAndFees)}</span>
                  </div>
                  
                  <div className="border-t border-dashed border-primary-100 my-1"></div>

                  <div className="flex justify-between">
                    <span className="text-sage-900 font-medium">Tổng cộng Folio phòng:</span>
                    <span className="font-bold font-mono">{formatCurrency(invoice?.finalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-green-700 bg-green-50/50 p-1.5 px-2.5">
                    <span className="font-medium">
                      {isDepositPayment ? "Tiền cọc cần thanh toán (30%):" : "Đã khấu trừ tiền đặt cọc (30%):"}
                    </span>
                    <span className="font-bold font-mono">
                      {isDepositPayment
                        ? formatCurrency(depositPayable)
                        : `-${formatCurrency(invoice?.depositAmount)}`}
                    </span>
                  </div>
                  
                  <div className="border-t border-primary-100 pt-4 flex justify-between items-center text-base sm:text-lg font-serif">
                    <span className="font-normal text-sage-950">
                      {isDepositPayment ? "Số tiền cọc cần thanh toán:" : "Dư nợ cần thanh toán:"}
                    </span>
                    <span className="font-bold text-primary-950 font-mono">{formatCurrency(displayDueAmount)}</span>
                  </div>
                </div>

                <div className="p-4 bg-primary-50/50 border border-primary-100 flex items-start space-x-2 text-[10px] text-sage-600 leading-relaxed font-light">
                  <Info className="h-4.5 w-4.5 text-primary-600 mt-0.5 flex-shrink-0" />
                  <span>
                    Dựa vào Guest Folio, quý khách có thể thực hiện thanh toán **Deposit cọc (30% tiền phòng)** khi đặt chỗ, hoặc thanh toán **Số dư còn lại (Remaining balance)** khi làm thủ tục Check-out.
                  </span>
                </div>
              </div>

              {/* Right Column: Payment Options */}
              <div className="lg:col-span-7 bg-white border border-primary-100 shadow-xs text-left">

                {/* Payment Methods tabs selector */}
                <div className="grid grid-cols-2 border-b border-primary-100">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("vnpay")}
                    className={`py-4 px-2 text-center text-xs font-semibold tracking-wider uppercase border-b-2 flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer ${paymentMethod === "vnpay"
                      ? "border-primary-800 text-primary-900 bg-primary-50/20 font-bold"
                      : "border-transparent text-sage-400 hover:text-sage-700 bg-white"
                      }`}
                  >
                    <QrCode className="h-5 w-5 mx-auto text-primary-800" />
                    <span>Thanh toán VNPay Sandbox</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={`py-4 px-2 text-center text-xs font-semibold tracking-wider uppercase border-b-2 flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer ${paymentMethod === "cash"
                      ? "border-primary-800 text-primary-900 bg-primary-50/20 font-bold"
                      : "border-transparent text-sage-400 hover:text-sage-700 bg-white"
                      }`}
                  >
                    <Building className="h-5 w-5 mx-auto text-primary-800" />
                    <span>Tiền mặt tại quầy</span>
                  </button>
                </div>

                {/* Payment Content Panels */}
                <div className="p-6 sm:p-8">
                  {paymentMethod === "vnpay" && (
                    /* 1. VNPAY SANDBOX GATEWAY */
                    <div className="space-y-6 animate-fade-in">
                      <p className="text-xs sm:text-sm font-light text-sage-600 leading-relaxed">
                        {isDepositPayment
                          ? "Bạn sẽ được chuyển hướng an toàn sang cổng **VNPay Sandbox** để thanh toán tiền đặt cọc (30%)."
                          : "Bạn sẽ được chuyển hướng an toàn sang cổng **VNPay Sandbox** (môi trường test) để thực hiện thanh toán dư nợ hóa đơn."}
                      </p>
                      <div className="bg-[#f3f7f5] border border-primary-100 p-5 space-y-4">
                        <h4 className="font-serif text-sm font-bold text-sage-900 flex items-center space-x-1.5">
                          <ShieldCheck className="h-4.5 w-4.5 text-primary-800" />
                          <span>Thông tin thẻ test VNPay Sandbox (NCB)</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5 text-xs font-light text-sage-700">
                          <div>
                            <span className="text-[10px] text-sage-400 uppercase tracking-wider block">Ngân hàng</span>
                            <span className="font-semibold text-sage-950">NCB (Ngân hàng Quốc Dân)</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-sage-400 uppercase tracking-wider block">Số thẻ test</span>
                            <div className="flex items-center space-x-2">
                              <span className="font-semibold font-mono text-sage-950">9704198526191432198</span>
                              <button
                                type="button"
                                onClick={() => handleCopy("9704198526191432198", "card")}
                                className="text-sage-400 hover:text-primary-800 p-0.5 cursor-pointer"
                                title="Copy số thẻ"
                              >
                                {copiedField === "card" ? <Check className="h-3.5 w-3.5 text-green-700" /> : <Copy className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] text-sage-400 uppercase tracking-wider block">Tên chủ thẻ</span>
                            <span className="font-semibold text-sage-950">NGUYEN VAN A</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-sage-400 uppercase tracking-wider block">Ngày phát hành</span>
                            <span className="font-semibold text-sage-950 font-mono">07/15</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-sage-400 uppercase tracking-wider block">Mã xác thực OTP</span>
                            <span className="font-semibold text-sage-950 font-mono">123456</span>
                          </div>
                        </div>
                      </div>

                      {/* VNPay Submit Actions split by payment type */}
                      <div className="pt-4 border-t border-primary-100 space-y-6">
                        <div className="flex flex-col sm:flex-row gap-4 justify-end">
                          {invoice?.depositStatus !== "PAID" && (
                            <button
                              type="button"
                              onClick={() => handleVNPayPayment("DEPOSIT")}
                              disabled={isProcessing}
                              className="px-6 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-wider rounded-none transition-all duration-300 disabled:opacity-75 cursor-pointer text-center flex items-center justify-center gap-2"
                            >
                              {isProcessing ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : null}
                              Thanh toán cọc (DEPOSIT)
                            </button>
                          )}

                          {invoice?.remainingAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => handleVNPayPayment("FINAL")}
                              disabled={isProcessing}
                              className="px-6 py-3.5 bg-primary-950 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-none transition-all duration-300 disabled:opacity-75 cursor-pointer text-center flex items-center justify-center gap-2 border border-primary-800"
                            >
                              {isProcessing ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : null}
                              Thanh toán số dư (FINAL)
                            </button>
                          )}
                        </div>

                        <div className="flex items-start text-[11px] text-sage-500 font-light gap-1.5 leading-relaxed bg-[#f3f7f5] p-3 border border-primary-50">
                          <AlertCircle className="h-4 w-4 text-primary-600 flex-shrink-0 mt-0.5" />
                          <span>
                            **Lưu ý:** Thanh toán **Deposit** dùng để xác nhận đặt phòng sớm (CONFIRMED). Thanh toán **Final** thực hiện tại quầy lễ tân lúc check-out để thanh toán toàn bộ chi phí phòng phát sinh Spa, F&B trước khi đóng hóa đơn hoàn toàn.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "cash" && (
                    /* 2. CASH PAYMENT AT COUNTER */
                    <div className="space-y-6 animate-fade-in">
                      <p className="text-xs sm:text-sm font-light text-sage-600 leading-relaxed">
                        Phương thức thanh toán bằng tiền mặt trực tiếp tại quầy tiếp đón. Lễ tân sẽ cập nhật trạng thái đã thu tiền của hóa đơn tương ứng.
                      </p>

                      <div className="bg-sage-50 border border-primary-100 p-5 space-y-4">
                        <h4 className="font-serif text-sm font-bold text-sage-900">
                          Quy trình ghi nhận tiền mặt
                        </h4>
                        <ol className="list-decimal list-inside space-y-2 text-xs text-sage-700 font-light leading-relaxed">
                          <li>
                            Lễ tân kiểm tra dư nợ còn lại của Guest Folio là: **{formatCurrency(invoice?.remainingAmount)}**.
                          </li>
                          <li>
                            Khách hàng thanh toán {formatCurrency(displayDueAmount)} bằng tiền mặt hoặc thẻ POS tại quầy.
                          </li>
                          <li>
                            Lễ tân nhấn nút "Xác nhận đã thu tiền" bên dưới để cập nhật trạng thái hóa đơn là PAID và đặt phòng là COMPLETED (nếu là đợt thanh toán cuối cùng).
                          </li>
                        </ol>
                      </div>

                      <div className="pt-4 border-t border-primary-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
                        <span className="text-sage-500 font-light flex items-center">
                          <AlertCircle className="h-4.5 w-4.5 text-primary-600 mr-1.5 flex-shrink-0" />
                          Hệ thống sẽ cập nhật trạng thái phòng nghỉ lập tức sau khi nhấn xác nhận.
                        </span>
                        <button
                          type="button"
                          onClick={handleCashPayment}
                          disabled={isProcessing}
                          className="w-full sm:w-auto px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-wider rounded-none transition-all duration-300 disabled:opacity-75 cursor-pointer text-center flex items-center justify-center font-bold"
                        >
                          {isProcessing ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
                          Xác nhận đã thu tiền
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
