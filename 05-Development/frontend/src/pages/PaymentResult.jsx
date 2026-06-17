import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDollarSign,
  Download,
  Home,
  Info,
  Loader2,
  Printer,
  ReceiptText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { paymentApi } from "../services/api";

const SUCCESS_STATUSES = ["PAID", "DEPOSIT_PAID"];

export default function PaymentResult() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [rawParams, setRawParams] = useState({});

  useEffect(() => {
    const params = {};
    const searchParams = new URLSearchParams(location.search);
    for (const [key, value] of searchParams.entries()) {
      params[key] = value;
    }
    setRawParams(params);

    if (Object.keys(params).length === 0) {
      setLoading(false);
      setErrorMsg("Không tìm thấy dữ liệu giao dịch từ VNPay.");
      return;
    }

    paymentApi
      .verifyVNPayCallback(params)
      .then((data) => {
        setInvoice(data);
        setLoading(false);

        const isDepositSuccess =
          data.bookingStatus === "CONFIRMED" &&
          data.status === "UNPAID" &&
          Number(data.depositAmount || 0) > 0;

        if (data.status === "PAID") {
          paymentApi.performCheckout(data.invoiceId)
            .catch((err) => {
              console.warn("Auto-checkout warning: ", err.message);
            });
        } else if (isDepositSuccess) {
          // Deposit payment: booking confirmed, no checkout yet
        }
      })
      .catch((err) => {
        setLoading(false);
        setErrorMsg(err.message || "Không thể xác thực giao dịch VNPay.");
      });
  }, [location.search]);

  const isSuccess = invoice && SUCCESS_STATUSES.includes(invoice.status);
  const paidLabel = invoice?.status === "DEPOSIT_PAID" ? "Đã thanh toán cọc" : "Đã thanh toán";
  const transactionNo = invoice?.vnpayTranId || rawParams.vnp_TransactionNo || "Đang cập nhật";
  const payDate = invoice?.paymentTime || formatVnpayDate(rawParams.vnp_PayDate);
  const responseCode = rawParams.vnp_ResponseCode || "-";

  const billRows = useMemo(() => {
    if (!invoice) return [];
    const items = Array.isArray(invoice.items) ? invoice.items : [];
    return items.map((item) => ({
      id: item.id,
      label: item.description || item.itemType,
      quantity: item.quantity || 1,
      unitPrice: Number(item.unitPrice || 0),
      totalPrice: Number(item.totalPrice || 0),
    }));
  }, [invoice]);

  const isDepositSuccess =
    invoice?.bookingStatus === "CONFIRMED" &&
    invoice?.status === "UNPAID" &&
    Number(invoice?.depositAmount || 0) > 0;
  const isFullPaymentSuccess = invoice?.status === "PAID";
  const isPaymentSuccess = isDepositSuccess || isFullPaymentSuccess;

  if (loading) {
    return (
      <ReturnShell>
        <div className="mx-auto max-w-lg border border-primary-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Loader2 className="h-10 w-10 animate-spin" />
          </div>
          <h1 className="font-serif text-3xl font-normal text-sage-950">Đang xác thực giao dịch</h1>
          <p className="mt-4 text-sm font-light leading-relaxed text-sage-600">
            Hệ thống đang kiểm tra chữ ký bảo mật từ VNPay.<br />Vui lòng giữ nguyên trang trong vài giây.
          </p>
        </div>
      </ReturnShell>
    );
  }

  if (errorMsg || (invoice && !isPaymentSuccess)) {
    return (
      <ReturnShell>
        <div className="mx-auto max-w-2xl border border-red-100 bg-white p-12 text-center shadow-lg">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-600">
            <XCircle className="h-12 w-12" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-red-500">Thông báo giao dịch</p>
          <h1 className="mt-4 font-serif text-4xl font-normal text-red-700">Thanh toán chưa hoàn tất</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm font-light leading-relaxed text-sage-600">
            {errorMsg || "Giao dịch bị hủy hoặc chưa được VNPay xác nhận thành công. Bạn có thể quay lại trang thanh toán để thử lại."}
          </p>
          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/phong-o"
              className="inline-flex items-center justify-center bg-primary-800 px-10 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-all hover:bg-primary-900 active:translate-y-px"
            >
              Thử lại
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center border border-sage-800 px-10 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-sage-800 transition-all hover:bg-sage-50 active:translate-y-px"
            >
              <Home className="mr-2 h-4 w-4" /> Về trang chủ
            </Link>
          </div>
        </div>
      </ReturnShell>
    );
  }

  return (
    <ReturnShell>
      <div className="mx-auto max-w-6xl animate-fade-in">
        <section className="overflow-hidden border border-primary-100 bg-white shadow-xl print:border-0 print:shadow-none">
          {/* Success Header */}
          <div className="relative bg-gradient-to-br from-primary-50 via-white to-sage-50 px-6 py-12 sm:px-12 md:py-16">
            <div className="relative z-10 grid gap-12 md:grid-cols-[1.2fr_0.8fr] md:items-center">
              <div>
                <div className="inline-flex items-center border border-primary-200 bg-white/90 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-primary-800 shadow-sm backdrop-blur-sm">
                  <ShieldCheck className="mr-2 h-4 w-4 text-primary-600" /> Giao dịch đã được xác thực
                </div>
                <h1 className="mt-6 font-serif text-4xl font-normal leading-tight text-sage-955 sm:text-5xl lg:text-6xl">
                  {isDepositSuccess ? "Thanh toán cọc thành công!" : "Thanh toán thành công!"}
                </h1>
                <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-sage-600 sm:text-base">
                  {isDepositSuccess
                    ? "Cảm ơn quý khách đã thanh toán tiền đặt cọc. Đặt phòng của bạn đã được xác nhận thành công. Số dư còn lại sẽ thanh toán khi trả phòng."
                    : "Cảm ơn quý khách đã tin tưởng dịch vụ của Ngũ Sơn Resort. Hệ thống đã ghi nhận giao dịch và cập nhật hóa đơn đặt phòng của bạn."}
                </p>
              </div>

              {/* Right Column: Actions and prints */}
              <div className="space-y-6">
                {!isDepositSuccess && (
                  <div className="bg-sage-50/50 border border-primary-200/30 p-5 space-y-3 leading-relaxed text-xs font-light text-sage-600">
                    <div className="flex items-center space-x-1.5 text-primary-850 font-bold">
                      <Info className="h-4 w-4" />
                      <span className="uppercase text-[9px] tracking-wider">Thông báo dọn phòng</span>
                    </div>
                    <p>
                      Theo quy định trả phòng <strong>BR-14</strong>, phòng nghỉ của quý khách đã được chuyển sang trạng thái <strong>DIRTY (Đang dọn dẹp)</strong> để bộ phận buồng phòng tiến hành vệ sinh và khử trùng bằng thảo dược chuẩn bị cho lượt khách tiếp theo.
                    </p>
                  </div>
                )}

                {isDepositSuccess && (
                  <div className="bg-primary-50/50 border border-primary-200/30 p-5 space-y-3 leading-relaxed text-xs font-light text-sage-600">
                    <div className="flex items-center space-x-1.5 text-primary-850 font-bold">
                      <Info className="h-4 w-4" />
                      <span className="uppercase text-[9px] tracking-wider">Xác nhận đặt phòng</span>
                    </div>
                    <p>
                      Tiền cọc đã được ghi nhận. Đặt phòng của quý khách đang ở trạng thái <strong>CONFIRMED</strong>. Số dư còn lại sẽ thanh toán khi trả phòng.
                    </p>
                  </div>
                )}

              <div className="border border-primary-100 bg-white/60 p-6 shadow-sm backdrop-blur-md">
                <div className="flex items-start justify-between gap-4 border-b border-primary-50 pb-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-sage-400">Số tiền đã trả</p>
                    <p className="mt-2 font-sans text-4xl font-semibold text-primary-900">{formatCurrency(invoice.paidAmount)}</p>
                    <p className="mt-1 text-xs font-medium text-primary-600 uppercase tracking-wide">{paidLabel}</p>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-800 text-white shadow-lg shadow-primary-200">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
                  <InfoTile label="Mã hóa đơn" value={`#${invoice.invoiceId}`} />
                  <InfoTile label="Mã booking" value={`#${invoice.bookingId}`} />
                  <InfoTile label="Mã giao dịch VNPay" value={transactionNo} wide />
                  <InfoTile label="Thời gian thanh toán" value={payDate || "Đang cập nhật"} wide />
                  <InfoTile label="Ngân hàng" value={rawParams.vnp_BankCode || "VNPay"} />
                  <InfoTile label="Loại thanh toán" value={invoice.status === "DEPOSIT_PAID" ? "ĐẶT CỌC" : "TOÀN BỘ"} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details Section */}
          <div className="grid gap-12 px-6 py-12 sm:px-12 lg:grid-cols-[1fr_360px]">
            <div className="min-w-0">
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="flex items-center font-serif text-3xl font-normal text-sage-950">
                    <ReceiptText className="mr-3 h-6 w-6 text-primary-800" /> Chi tiết dịch vụ
                  </h2>
                  <p className="mt-2 text-sm font-light text-sage-500">Thông tin chi tiết các hạng mục trong hóa đơn của bạn.</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="hidden items-center bg-primary-800 px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:bg-primary-900 active:translate-y-px print:hidden sm:inline-flex"
                >
                  <Printer className="mr-2 h-4 w-4" /> In hóa đơn
                </button>
              </div>

              <div className="overflow-hidden border border-primary-50 bg-white">
                <div className="grid grid-cols-[1fr_60px_120px] gap-4 bg-primary-50/30 px-6 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-sage-500 sm:grid-cols-[1fr_80px_140px_160px]">
                  <span>Mô tả dịch vụ</span>
                  <span className="text-center">SL</span>
                  <span className="hidden text-right sm:block">Đơn giá</span>
                  <span className="text-right">Thành tiền</span>
                </div>
                <div className="divide-y divide-primary-50">
                  {billRows.map((row) => (
                    <div
                      key={row.id || row.label}
                      className="grid grid-cols-[1fr_60px_120px] gap-4 px-6 py-5 text-sm text-sage-700 transition-colors hover:bg-primary-50/20 sm:grid-cols-[1fr_80px_140px_160px]"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-sage-950">{row.label}</span>
                        <span className="text-[10px] font-medium uppercase text-sage-400 sm:hidden">
                          Đơn giá: {formatCurrency(row.unitPrice)}
                        </span>
                      </div>
                      <span className="text-center font-light">{row.quantity}</span>
                      <span className="hidden text-right font-sans font-medium text-sage-600 sm:block">{formatCurrency(row.unitPrice)}</span>
                      <span className="text-right font-sans font-bold text-sage-950">{formatCurrency(row.totalPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <SummaryCard invoice={invoice} />
              <div className="border border-primary-100 bg-primary-50/40 p-6 print:hidden">
                <p className="flex items-center text-xs font-bold uppercase tracking-widest text-sage-950">
                  <CircleDollarSign className="mr-2 h-4 w-4 text-primary-800" /> Lưu ý thanh toán
                </p>
                <p className="mt-4 text-xs font-light leading-relaxed text-sage-600">
                  Nếu đây là khoản thanh toán đặt cọc (Deposit), phần còn lại của hóa đơn sẽ được thanh toán trực tiếp tại resort khi bạn làm thủ tục trả phòng (Checkout).
                </p>
                <p className="mt-3 text-xs font-light leading-relaxed text-sage-600 italic">
                  * Mọi thắc mắc vui lòng liên hệ hotline: 1900 1234
                </p>
              </div>
            </aside>
          </div>

          {/* Actions Bar */}
          <div className="flex flex-col gap-4 border-t border-primary-50 bg-[#f9faf9] px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-12 print:hidden">
            <Link
              to="/"
              className="inline-flex items-center justify-center border border-sage-800 bg-white px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-sage-800 transition-all hover:bg-sage-50 active:translate-y-px"
            >
              <Home className="mr-2 h-4 w-4" /> Về trang chủ
            </Link>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center bg-primary-800 px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:bg-primary-900 active:translate-y-px"
              >
                <Printer className="mr-2 h-4 w-4" /> In hóa đơn
              </button>
              {invoice?.bookingId && (
                <Link
                  to={`/danh-gia?bookingId=${invoice.bookingId}`}
                  className="inline-flex items-center justify-center bg-amber-700 px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:bg-amber-800 active:translate-y-px"
                >
                  ⭐ Gửi đánh giá (UC23)
                </Link>
              )}
              <Link
                to="/tai-khoan/lich-su-thanh-toan"
                className="inline-flex items-center justify-center bg-sage-950 px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:bg-black active:translate-y-px"
              >
                <Download className="mr-2 h-4 w-4" /> Xem lịch sử
              </Link>
            </div>
          </div>
        </section>

        <Link
          to="/phong-o"
          className="mt-8 inline-flex items-center text-xs font-bold uppercase tracking-widest text-sage-500 transition-colors hover:text-primary-800 print:hidden"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Quay lại danh sách phòng
        </Link>
      </div>
    </ReturnShell>
  );
}

function ReturnShell({ children }) {
  return (
    <main className="min-h-[100dvh] bg-[#fafbfa] px-4 pb-20 pt-32 font-sans text-sage-950 sm:px-6 lg:px-8 print:bg-white print:px-0 print:py-0">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(72,111,92,0.08),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(120,113,108,0.08),transparent_40%)] print:hidden" />
      <div className="relative z-10">{children}</div>
    </main>
  );
}

function InfoTile({ label, value, wide = false }) {
  return (
    <div className={`${wide ? "col-span-2" : "col-span-1"}`}>
      <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-sage-400">{label}</p>
      <p className="mt-1 break-words text-[13px] font-semibold text-sage-900">{value}</p>
    </div>
  );
}

function SummaryCard({ invoice }) {
  const remaining = Number(invoice.remainingAmount || 0);
  return (
    <div className="border border-primary-100 bg-white p-8 shadow-sm">
      <h3 className="font-serif text-2xl font-normal text-sage-950">Tổng kết hóa đơn</h3>
      <div className="mt-6 space-y-4 text-sm">
        <SummaryLine label="Tổng giá trị hóa đơn" value={formatCurrency(invoice.totalAmount)} />
        <SummaryLine label="Số tiền đã thanh toán" value={formatCurrency(invoice.paidAmount)} strong positive />
        <div className="my-2 border-t border-primary-50 pt-2" />
        <SummaryLine label="Số tiền còn lại" value={formatCurrency(remaining)} strong />
      </div>
      <div className="mt-8 flex flex-col items-center justify-center bg-primary-50/50 p-4 text-center">
        <p className="text-[10px] font-bold uppercase tracking-widest text-sage-400">Trạng thái hiện tại</p>
        <p className="mt-2 text-sm font-semibold text-primary-900">{statusText(invoice.status)}</p>
        <p className="mt-2 text-[11px] font-light leading-relaxed text-sage-500">
          Giao dịch đã được đồng bộ với hệ thống quản lý phòng của Resort.
        </p>
      </div>
    </div>
  );
}

function SummaryLine({ label, value, strong = false, positive = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="font-light text-sage-500">{label}</span>
      <span className={`${strong ? "text-xl font-bold" : "font-semibold"} font-sans ${positive ? "text-green-700" : "text-sage-950"}`}>
        {value}
      </span>
    </div>
  );
}

function statusText(status) {
  if (status === "DEPOSIT_PAID") return "Đã thanh toán cọc (Thành công)";
  if (status === "PAID") return "Đã thanh toán toàn bộ (Thành công)";
  return status || "Đang cập nhật";
}

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatVnpayDate(value) {
  if (!value || value.length !== 14) return null;
  const year = value.slice(0, 4);
  const month = value.slice(4, 6);
  const day = value.slice(6, 8);
  const hour = value.slice(8, 10);
  const minute = value.slice(10, 12);
  return `${day}/${month}/${year} ${hour}:${minute}`;
}
