import React, { useEffect, useState } from "react";
import { Flower, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  listSpaServices,
  autoMatchSpa,
  bookExtraSpaService,
} from "../../api/spaApi";

export default function ManageSpaBooking() {
  const [spaServices, setSpaServices] = useState([]);
  const [form, setForm] = useState({
    userId: 5,
    roomBookingId: 1,
    spaId: 1,
    startDateTime: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    autoMatch: true,
    therapistId: null,
    treatmentRoomId: null,
  });
  const [autoMatched, setAutoMatched] = useState(null);
  const [loading, setLoading] = useState(false);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    listSpaServices()
      .then((res) => {
        setSpaServices(res.data);
        if (res.data.length > 0) {
          setForm((prev) => ({ ...prev, spaId: res.data[0].spaId }));
        }
      })
      .catch((err) => console.error("Load spa services error:", err));
  }, []);

  const handleAutoMatch = () => {
    setMatching(true);
    setError("");
    const startDateTime = form.startDateTime.length === 16
      ? form.startDateTime + ":00"
      : form.startDateTime;

    autoMatchSpa(form.spaId, startDateTime)
      .then((res) => {
        setAutoMatched(res.data);
        setForm((prev) => ({
          ...prev,
          therapistId: res.data.therapistId,
          treatmentRoomId: res.data.treatmentRoomId,
        }));
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Không tìm thấy slot trống.");
      })
      .finally(() => setMatching(false));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(null);

    const startDateTime = form.startDateTime.length === 16
      ? form.startDateTime + ":00"
      : form.startDateTime;

    const payload = {
      userId: Number(form.userId),
      roomBookingId: Number(form.roomBookingId),
      spaId: Number(form.spaId),
      startDateTime,
      isPackageIncluded: false,
      therapistId: form.autoMatch ? null : form.therapistId,
      treatmentRoomId: form.autoMatch ? null : form.treatmentRoomId,
    };

    localStorage.setItem("userEmail", "reception@nguson.vn");
    localStorage.setItem("userRole", "RECEPTIONIST");

    bookExtraSpaService(payload)
      .then((res) => {
        setSuccess(res.data);
        setAutoMatched(null);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Đặt dịch vụ spa thất bại.");
      })
      .finally(() => setLoading(false));
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

  return (
    <div className="bg-white border border-primary-100 p-6 space-y-5 mb-6">
      <div className="flex items-start gap-3">
        <Flower className="h-5 w-5 text-primary-800 mt-0.5" />
        <div>
          <h3 className="font-serif text-lg font-normal text-sage-950">
            UC15 — Đặt Spa Ngoài Gói (Folio)
          </h3>
          <p className="text-xs text-sage-500 mt-1">
            Lễ tân đặt dịch vụ spa trả phí thêm. Chi phí tự động cộng vào hóa đơn folio của villa khách.
          </p>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Đặt thành công SPA-{success.spaBookingId}</strong> — {success.serviceName} cho {success.guestName}.
            Đã ghi nhận {formatCurrency(success.priceAtBooking)} vào folio.
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Mã khách (User ID)</label>
          <input
            type="number"
            value={form.userId}
            onChange={(e) => setForm({ ...form, userId: e.target.value })}
            className="w-full px-3 py-2 border border-primary-100"
            required
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Mã đặt phòng (Folio)</label>
          <input
            type="number"
            value={form.roomBookingId}
            onChange={(e) => setForm({ ...form, roomBookingId: e.target.value })}
            className="w-full px-3 py-2 border border-primary-100"
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Dịch vụ spa</label>
          <select
            value={form.spaId}
            onChange={(e) => setForm({ ...form, spaId: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-primary-100"
          >
            {spaServices.map((s) => (
              <option key={s.spaId} value={s.spaId}>
                {s.serviceName} ({s.durationMinutes} phút) — {formatCurrency(s.price)}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Ngày giờ hẹn</label>
          <input
            type="datetime-local"
            value={form.startDateTime}
            onChange={(e) => setForm({ ...form, startDateTime: e.target.value })}
            className="w-full px-3 py-2 border border-primary-100"
            required
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.autoMatch}
              onChange={(e) => setForm({ ...form, autoMatch: e.target.checked })}
            />
            <span>Tự ghép KTV & phòng (UC12)</span>
          </label>
          {form.autoMatch && (
            <button
              type="button"
              onClick={handleAutoMatch}
              disabled={matching}
              className="px-3 py-1.5 bg-primary-900 text-white text-[10px] font-bold uppercase disabled:opacity-50"
            >
              {matching ? "Đang quét..." : "Quét lịch trống"}
            </button>
          )}
        </div>
        {autoMatched && (
          <div className="sm:col-span-2 p-3 bg-primary-50/30 border border-primary-100 text-xs">
            KTV: <strong>{autoMatched.therapistName}</strong> | Phòng: <strong>{autoMatched.roomName}</strong>
          </div>
        )}
        <div className="sm:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold uppercase flex items-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Xác nhận & ghi folio
          </button>
        </div>
      </form>
    </div>
  );
}
