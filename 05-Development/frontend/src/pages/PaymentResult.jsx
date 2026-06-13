import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDollarSign,
  Download,
  Home,
  Loader2,
  Printer,
  ReceiptText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { paymentApi } from "../api";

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
      setErrorMsg("Kh?ng t?m th?y d? li?u giao d?ch t? VNPay.");
      return;
    }

    paymentApi
      .verifyVNPayCallback(params)
      .then((data) => {
        setInvoice(data);
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
        setErrorMsg(err.message || "Kh?ng th? x?c th?c giao d?ch VNPay.");
      });
  }, [location.search]);

  const isSuccess = invoice && SUCCESS_STATUSES.includes(invoice.status);
  const paidLabel = invoice?.status === "DEPOSIT_PAID" ? "?? thanh to?n c?c" : "?? thanh to?n";
  const transactionNo = invoice?.vnpayTranId || rawParams.vnp_TransactionNo || "?ang c?p nh?t";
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

  if (loading) {
    return (
      <ReturnShell>
        <div className="mx-auto max-w-lg border border-primary-100 bg-white p-8 text-center shadow-md">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-850">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
          <h1 className="font-serif text-2xl font-normal text-sage-900">?ang x?c th?c giao d?ch</h1>
          <p className="mt-3 text-sm font-light leading-6 text-sage-600">
            H? th?ng ?ang ki?m tra ch? k? b?o m?t t? VNPay. Vui l?ng gi? nguy?n trang trong v?i gi?y.
          </p>
        </div>
      </ReturnShell>
    );
  }

  if (errorMsg || !isSuccess) {
    return (
      <ReturnShell>
        <div className="mx-auto max-w-2xl border border-red-100 bg-white p-8 text-center shadow-md">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-700">
            <XCircle className="h-9 w-9" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-red-600">VNPay return</p>
          <h1 className="mt-3 font-serif text-3xl font-normal text-red-700">Thanh to?n ch?a ho?n t?t</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm font-light leading-6 text-sage-600">
            {errorMsg || "Giao d?ch b? h?y ho?c ch?a ???c VNPay x?c nh?n th?nh c?ng. B?n c? th? quay l?i trang thanh to?n ?? th? l?i."}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/phong-o"
              className="inline-flex items-center justify-center bg-primary-800 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-primary-900 active:translate-y-px"
            >
              Th? l?i
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center border border-sage-800 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-sage-800 transition hover:bg-sage-50 active:translate-y-px"
            >
              <Home className="mr-2 h-4 w-4" /> V? trang ch?
            </Link>
          </div>
        </div>
      </ReturnShell>
    );
  }

  return (
    <ReturnShell>
      <div className="mx-auto max-w-6xl">
        <section className="overflow-hidden border border-primary-100 bg-white shadow-md print:border-0 print:shadow-none">
          <div className="relative bg-[radial-gradient(circle_at_15%_10%,rgba(72,111,92,0.16),transparent_34%),linear-gradient(135deg,#fbfdfb,#f3f8f5_46%,#ffffff)] px-6 py-8 sm:px-10">
            <div className="absolute right-8 top-8 hidden h-28 w-28 rounded-full border border-primary-100 bg-white/40 blur-sm md:block" />
            <div className="relative grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-end">
              <div>
                <div className="inline-flex items-center border border-primary-200 bg-white/80 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-primary-850 shadow-sm">
                  <ShieldCheck className="mr-2 h-4 w-4" /> Giao d?ch ?? ???c x?c th?c
                </div>
                <h1 className="mt-5 max-w-2xl font-serif text-4xl font-normal text-sage-950 sm:text-5xl">
                  Thanh to?n VNPay th?nh c?ng
                </h1>
                <p className="mt-4 max-w-xl text-sm font-light leading-6 text-sage-600 sm:text-base">
                  C?m ?n qu? kh?ch. H? th?ng ?? ghi nh?n giao d?ch v? c?p nh?t h?a ??n ??t ph?ng.
                </p>
              </div>

              <div className="border border-primary-100 bg-white/85 p-5 shadow-sm backdrop-blur">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-sage-400">S? ti?n ?? tr?</p>
                    <p className="mt-2 font-mono text-3xl font-bold text-primary-900">{formatCurrency(invoice.paidAmount)}</p>
                    <p className="mt-1 text-sm font-light text-sage-500">{paidLabel}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-800 text-white">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <InfoTile label="M? h?a ??n" value={`#${invoice.invoiceId}`} />
                  <InfoTile label="M? booking" value={`#${invoice.bookingId}`} />
                  <InfoTile label="M? VNPay" value={transactionNo} wide />
                  <InfoTile label="M? ph?n h?i" value={responseCode} />
                  <InfoTile label="Th?i gian" value={payDate || "?ang c?p nh?t"} />
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-8 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_360px]">
            <div className="min-w-0">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="flex items-center font-serif text-2xl font-normal text-sage-950">
                    <ReceiptText className="mr-2 h-5 w-5 text-primary-800" /> Chi ti?t h?a ??n
                  </h2>
                  <p className="mt-1 text-sm font-light text-sage-500">B?n c? th? ki?m tra l?i bill tr??c khi in h?a ??n.</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="hidden items-center bg-primary-800 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-primary-900 active:translate-y-px print:hidden sm:inline-flex"
                >
                  <Printer className="mr-2 h-4 w-4" /> In h?a ??n
                </button>
              </div>

              <div className="overflow-hidden border border-primary-100 bg-white print:rounded-none">
                <div className="grid grid-cols-[1fr_80px_130px] gap-4 bg-primary-50/40 px-5 py-4 text-[10px] font-bold uppercase tracking-widest text-sage-500 sm:grid-cols-[1fr_90px_140px_150px]">
                  <span>D?ch v?</span>
                  <span className="text-right">SL</span>
                  <span className="hidden text-right sm:block">??n gi?</span>
                  <span className="text-right">Th?nh ti?n</span>
                </div>
                {billRows.map((row) => (
                  <div
                    key={row.id || row.label}
                    className="grid grid-cols-[1fr_80px_130px] gap-4 border-t border-primary-50 px-5 py-4 text-sm text-sage-700 sm:grid-cols-[1fr_90px_140px_150px]"
                  >
                    <span className="font-semibold text-sage-900">{row.label}</span>
                    <span className="text-right font-light">{row.quantity}</span>
                    <span className="hidden text-right font-mono font-semibold sm:block">{formatCurrency(row.unitPrice)}</span>
                    <span className="text-right font-mono font-bold text-sage-950">{formatCurrency(row.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </div>

            <aside className="space-y-4">
              <SummaryCard invoice={invoice} />
              <div className="border border-primary-100 bg-primary-50/30 p-5 print:hidden">
                <p className="flex items-center text-sm font-semibold text-sage-950">
                  <CircleDollarSign className="mr-2 h-5 w-5 text-primary-800" /> B??c ti?p theo
                </p>
                <p className="mt-2 text-sm font-light leading-6 text-sage-600">
                  N?u ??y l? thanh to?n c?c, ph?n c?n l?i s? ???c thanh to?n khi ho?n t?t k? l?u tr? ho?c checkout.
                </p>
              </div>
            </aside>
          </div>

          <div className="flex flex-col gap-3 border-t border-primary-50 bg-[#f3f7f5] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10 print:hidden">
            <Link
              to="/"
              className="inline-flex items-center justify-center border border-sage-800 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider text-sage-800 transition hover:bg-sage-50 active:translate-y-px"
            >
              <Home className="mr-2 h-4 w-4" /> V? trang ch?
            </Link>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center bg-primary-800 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-primary-900 active:translate-y-px"
              >
                <Printer className="mr-2 h-4 w-4" /> In h?a ??n
              </button>
              <Link
                to="/tai-khoan/lich-su-thanh-toan"
                className="inline-flex items-center justify-center bg-primary-950 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-black active:translate-y-px"
              >
                <Download className="mr-2 h-4 w-4" /> Xem l?ch s?
              </Link>
            </div>
          </div>
        </section>

        <Link
          to="/phong-o"
          className="mt-6 inline-flex items-center text-sm font-semibold text-sage-600 transition hover:text-primary-800 print:hidden"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Quay l?i danh s?ch ph?ng
        </Link>
      </div>
    </ReturnShell>
  );
}

function ReturnShell({ children }) {
  return (
    <main className="min-h-[100dvh] bg-[#fafbfa] px-4 pb-16 pt-28 font-sans text-sage-950 sm:px-6 lg:px-8 print:bg-white print:px-0 print:py-0">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(72,111,92,0.10),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(120,113,108,0.10),transparent_30%)] print:hidden" />
      <div className="relative">{children}</div>
    </main>
  );
}

function InfoTile({ label, value, wide = false }) {
  return (
    <div className={`${wide ? "col-span-2" : ""} border border-primary-50 bg-white px-4 py-3`}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-sage-400">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-sage-900">{value}</p>
    </div>
  );
}

function SummaryCard({ invoice }) {
  const remaining = Number(invoice.remainingAmount || 0);
  return (
    <div className="border border-primary-100 bg-white p-5 shadow-sm">
      <h3 className="font-serif text-xl font-normal text-sage-950">T?ng k?t thanh to?n</h3>
      <div className="mt-5 space-y-3 text-sm">
        <SummaryLine label="T?ng h?a ??n" value={formatCurrency(invoice.totalAmount)} />
        <SummaryLine label="?? thanh to?n" value={formatCurrency(invoice.paidAmount)} strong positive />
        <SummaryLine label="C?n l?i" value={formatCurrency(remaining)} strong />
      </div>
      <div className="mt-5 bg-primary-50/60 p-4 text-sm text-primary-950">
        <p className="font-semibold">Tr?ng th?i: {statusText(invoice.status)}</p>
        <p className="mt-1 font-light text-primary-850">H?a ??n ?? ???c ??ng b? v?i h? th?ng resort.</p>
      </div>
    </div>
  );
}

function SummaryLine({ label, value, strong = false, positive = false }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-primary-50 pb-3 last:border-0 last:pb-0">
      <span className="font-light text-sage-500">{label}</span>
      <span className={`${strong ? "text-lg font-bold" : "font-semibold"} font-mono ${positive ? "text-green-700" : "text-sage-950"}`}>
        {value}
      </span>
    </div>
  );
}

function statusText(status) {
  if (status === "DEPOSIT_PAID") return "?? thanh to?n c?c";
  if (status === "PAID") return "?? thanh to?n ??";
  return status || "?ang c?p nh?t";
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
