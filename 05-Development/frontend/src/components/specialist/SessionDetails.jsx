import React, { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  Tag,
  FileText,
  AlertCircle,
  CheckCircle,
  XCircle,
  Edit,
  Activity,
  Plus,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Zap,
  CheckCircle2,
  UserCheck
} from "lucide-react";

export default function SessionDetails({ session, onClose, onUpdateStatus, onUpdateNotes }) {
  const [activeTab, setActiveTab] = useState("session-info");
  const [noteInput, setNoteInput] = useState(session.note || "");
  const [savingNote, setSavingNote] = useState(false);
  const [noteMsg, setNoteMsg] = useState(null);

  const STATUS_MAP = {
    CONFIRMED: { label: "Đã xác nhận", cls: "bg-blue-50 text-blue-700 border-blue-200 ring-2 ring-blue-100/50" },
    IN_PROGRESS: { label: "Đang tiến hành", cls: "bg-amber-50 text-amber-700 border-amber-300 ring-2 ring-amber-100 animate-pulse" },
    COMPLETED: { label: "Hoàn thành", cls: "bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-100" },
    CANCELLED: { label: "Đã huỷ", cls: "bg-red-50 text-red-700 border-red-250" },
    NO_SHOW: { label: "Vắng mặt", cls: "bg-rose-50 text-rose-700 border-rose-250" },
    PENDING: { label: "Chờ xác nhận", cls: "bg-slate-50 text-slate-700 border-slate-200" }
  };

  const currentStatus = session.status?.toUpperCase() || "CONFIRMED";
  const statusInfo = STATUS_MAP[currentStatus] || STATUS_MAP.CONFIRMED;

  const formatTimeStr = (isoStr) => {
    if (!isoStr) return "";
    const parts = isoStr.split("T");
    if (parts.length < 2) return "";
    const timeParts = parts[1].split(":");
    return `${timeParts[0]}:${timeParts[1]}`;
  };

  const formatDateVN = (isoStr) => {
    if (!isoStr) return "";
    const d = new Date(isoStr.split("T")[0]);
    return d.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  const handleSaveNotes = async () => {
    setSavingNote(true);
    setNoteMsg(null);
    try {
      if (onUpdateNotes) {
        await onUpdateNotes(session.spaBookingId, noteInput);
        setNoteMsg({ type: "success", text: "Đã lưu ghi chú thành công vào hồ sơ sức khỏe!" });
        session.note = noteInput;
      } else {
        setNoteMsg({ type: "success", text: "Đã cập nhật bản nháp ghi chú!" });
      }
    } catch (err) {
      setNoteMsg({ type: "error", text: err.message || "Không thể lưu ghi chú." });
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="bg-[#faf8f5] p-6 rounded-3xl border border-amber-950/10 shadow-sm space-y-6 text-left animate-fade-in">
      {/* Breadcrumbs & Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/70 backdrop-blur-xs p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2.5 text-xs text-slate-600 font-medium">
          <button 
            onClick={onClose}
            className="hover:text-amber-700 font-bold transition-colors cursor-pointer flex items-center gap-1"
          >
            Lịch trình
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold bg-amber-100/70 text-amber-900 px-2.5 py-1 rounded-md">Chi tiết ca trị liệu</span>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 rounded-xl shadow-2xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" /> Quay lại
          </button>
          <button
            onClick={() => alert("Chức năng đặt lại lịch đang được điều phối bởi Lễ tân / Staff. Vui lòng liên hệ bộ phận hỗ trợ.")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs transition-all cursor-pointer border-none"
          >
            <Calendar className="w-4 h-4" /> Đặt lại lịch (Reschedule)
          </button>
        </div>
      </div>

      {/* Hero Session Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pt-2">
          {/* Left info */}
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm">
              <User className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  Ca học / Trị liệu với {session.guestName}
                </h2>
              </div>
              <p className="text-sm font-bold text-amber-700 mt-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {session.serviceName}
              </p>
              
              {/* Detailed Chips Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs font-medium">
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2 text-slate-700">
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Ngày</span>
                    <strong className="text-slate-900 truncate block">{formatDateVN(session.startDatetime)}</strong>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2 text-slate-700">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Khung giờ</span>
                    <strong className="text-slate-900 font-mono block">{formatTimeStr(session.startDatetime)} - {formatTimeStr(session.endDatetime)}</strong>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Phòng tập</span>
                    <strong className="text-slate-900 truncate block">{session.treatmentRoomName || "Chưa phân phòng"}</strong>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2 text-slate-700">
                  <Tag className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Session ID</span>
                    <strong className="text-slate-900 font-mono text-xs block">#S-{String(session.spaBookingId).padStart(4, "0")}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Status selector */}
          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 bg-slate-50 border border-slate-200/80 p-4 rounded-2xl">
            <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Trạng thái ca hẹn</span>
            <div className="flex items-center gap-2.5">
              <select
                value={currentStatus}
                onChange={(e) => onUpdateStatus && onUpdateStatus(session.spaBookingId, e.target.value)}
                className="px-3.5 py-2 border border-slate-300 bg-white text-xs font-bold text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer shadow-2xs"
              >
                <option value="CONFIRMED">Scheduled (Đã xác nhận)</option>
                <option value="IN_PROGRESS">In Progress (Đang tiến hành)</option>
                <option value="COMPLETED">Completed (Hoàn thành)</option>
                <option value="CANCELLED">Cancelled (Đã huỷ)</option>
                <option value="NO_SHOW">No Show (Vắng mặt)</option>
              </select>
              <span className={`px-3 py-1.5 text-xs font-bold uppercase rounded-xl border ${statusInfo.cls}`}>
                {statusInfo.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Styled Tabs Container */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
            {/* Tabs Header Navigation */}
            <div className="flex border-b border-slate-200 bg-slate-100/70 p-2 gap-2">
              {[
                { id: "session-info", label: "Thông tin ca tập", icon: Sparkles },
                { id: "client-info", label: "Thông tin học viên", icon: UserCheck },
                { id: "notes", label: "Ghi chú & Thể trạng", icon: FileText },
                { id: "history", label: "Lịch sử ca hẹn", icon: Clock }
              ].map((tab) => {
                const TabIcon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer border-none ${
                      active
                        ? "bg-amber-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Body Content */}
            <div className="p-6 text-xs text-slate-700 font-medium leading-relaxed">
              
              {activeTab === "session-info" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#faf9f6] p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Loại ca tập</span>
                      <strong className="text-slate-900 font-bold text-sm">Cá nhân (1-1)</strong>
                    </div>
                    <div className="bg-[#faf9f6] p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">HLV / KTV Phụ trách</span>
                      <strong className="text-slate-900 font-bold text-sm">{session.therapistName || "Chưa phân công"}</strong>
                    </div>
                    <div className="bg-[#faf9f6] p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Thời lượng</span>
                      <strong className="text-slate-900 font-bold text-sm">
                        {session.durationMinutes || 60} phút
                      </strong>
                    </div>
                    <div className="bg-[#faf9f6] p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Phòng chỉ định</span>
                      <strong className="text-slate-900 font-bold text-sm">
                        {session.treatmentRoomName || "Khu vực Studio / Bãi biển"}
                      </strong>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-2">Mô tả tổng quan dịch vụ</span>
                    <div className="bg-slate-50 p-4 border-l-4 border-amber-500 rounded-xl text-slate-700 leading-relaxed font-normal border border-slate-200/80">
                      Lịch tập phục hồi hoặc trị liệu chuyên sâu được sắp xếp tương ứng với thể trạng của khách nghỉ dưỡng. Mọi thay đổi trạng thái sẽ cập nhật tự động lên hệ thống Roster & Invoice.
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "client-info" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#faf9f6] p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Tên học viên / Bệnh nhân</span>
                      <strong className="text-slate-900 font-bold text-sm">{session.guestName}</strong>
                    </div>
                    <div className="bg-[#faf9f6] p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Mã số tài khoản</span>
                      <strong className="text-slate-900 font-bold text-sm font-mono">#{session.guestId}</strong>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-2">Hồ sơ lưu ý thể chất (GDPR Compliant)</span>
                    {session.note ? (
                      <div className="bg-amber-50/70 border-l-4 border-amber-500 p-4.5 text-amber-950 rounded-xl leading-relaxed font-semibold border border-amber-200/80">
                        {session.note}
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-4 border border-slate-200/80 text-slate-500 italic rounded-xl">
                        Chưa có lưu ý thể chất đặc biệt nào được cập nhật.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "notes" && (
                <div className="space-y-4">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">
                    Cập nhật lưu ý thể trạng & Ghi chú trị liệu (Sẽ lưu an toàn vào Medical Profile):
                  </span>
                  
                  {noteMsg && (
                    <div className={`p-4 rounded-xl flex items-start gap-2.5 text-xs font-bold ${
                      noteMsg.type === "success" ? "bg-emerald-50 text-emerald-900 border border-emerald-300" : "bg-red-50 text-red-900 border border-red-300"
                    }`}>
                      {noteMsg.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" /> : <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />}
                      <span>{noteMsg.text}</span>
                    </div>
                  )}

                  <textarea
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Nhập ghi chú thể trạng (VD: Đau cột sống lưng L4-L5, cứng khớp gối sau chạy bộ, cần tránh các tư thế gập sâu...)"
                    className="w-full h-40 p-4 border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none rounded-xl text-xs font-normal text-slate-800 leading-relaxed shadow-inner bg-white"
                  />

                  <div className="flex justify-end">
                    <button
                      onClick={handleSaveNotes}
                      disabled={savingNote}
                      className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-bold uppercase rounded-xl transition-all cursor-pointer border-none shadow-xs"
                    >
                      {savingNote ? "Đang lưu..." : "Lưu ghi chú vào hồ sơ"}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "history" && (
                <div className="space-y-4">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1">Nhật ký hoạt động ca hẹn</span>
                  
                  <div className="relative border-l-2 border-slate-200 pl-5 space-y-5 ml-2 mt-3">
                    <div className="relative">
                      <span className="absolute -left-[27px] top-1 bg-emerald-500 rounded-full h-3 w-3 ring-4 ring-emerald-100" />
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                        <span className="text-[10px] text-slate-400 font-mono block">
                          {formatDateVN(session.startDatetime)} · {formatTimeStr(session.startDatetime)}
                        </span>
                        <p className="text-slate-900 font-bold mt-0.5">Khởi tạo ca hẹn và đồng bộ lịch</p>
                        <p className="text-slate-500 font-normal mt-0.5">Đặt chỗ được tạo tự động qua gói retreat hoặc đặt lẻ.</p>
                      </div>
                    </div>

                    <div className="relative">
                      <span className="absolute -left-[27px] top-1 bg-amber-500 rounded-full h-3 w-3 ring-4 ring-amber-100" />
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                        <span className="text-[10px] text-slate-400 font-mono block">Hôm nay</span>
                        <p className="text-slate-900 font-bold mt-0.5">Trạng thái hiện tại: {statusInfo.label}</p>
                        <p className="text-slate-500 font-normal mt-0.5">Cập nhật lần cuối bởi chuyên viên phụ trách {session.therapistName || "Hệ thống"}.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Quick Actions Panel */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-xs font-bold text-slate-900 uppercase tracking-widest border-b border-slate-200 pb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Thao tác nhanh
            </h3>
            
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("notes");
                  setTimeout(() => {
                    const el = document.querySelector("textarea");
                    if (el) el.focus();
                  }, 100);
                }}
                className="w-full inline-flex items-center justify-between p-3.5 bg-gradient-to-r from-slate-50 to-indigo-50/40 hover:from-slate-100 hover:to-indigo-100/60 border border-indigo-200/80 rounded-xl transition-all duration-200 text-left text-xs font-bold text-indigo-950 cursor-pointer shadow-2xs hover:shadow-xs"
              >
                <span className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  Cập nhật thể trạng / Ghi chú
                </span>
                <Plus className="w-4 h-4 text-indigo-500" />
              </button>

              <button
                type="button"
                onClick={() => onUpdateStatus && onUpdateStatus(session.spaBookingId, "IN_PROGRESS")}
                disabled={currentStatus === "IN_PROGRESS"}
                className="w-full inline-flex items-center justify-between p-3.5 bg-gradient-to-r from-amber-50/50 to-amber-100/40 hover:from-amber-100/60 hover:to-amber-100 disabled:opacity-40 border border-amber-300/80 rounded-xl transition-all duration-200 text-left text-xs font-bold text-amber-950 cursor-pointer disabled:cursor-not-allowed shadow-2xs hover:shadow-xs"
              >
                <span className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4" />
                  </div>
                  Bắt đầu ca điều trị
                </span>
                <ChevronRight className="w-4 h-4 text-amber-600" />
              </button>

              <button
                type="button"
                onClick={() => onUpdateStatus && onUpdateStatus(session.spaBookingId, "COMPLETED")}
                disabled={currentStatus === "COMPLETED"}
                className="w-full inline-flex items-center justify-between p-3.5 bg-gradient-to-r from-emerald-50/50 to-emerald-100/40 hover:from-emerald-100/60 hover:to-emerald-100 disabled:opacity-40 border border-emerald-300/80 rounded-xl transition-all duration-200 text-left text-xs font-bold text-emerald-950 cursor-pointer disabled:cursor-not-allowed shadow-2xs hover:shadow-xs"
              >
                <span className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-200/70 text-emerald-800 flex items-center justify-center shrink-0">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  Hoàn thành ca tập
                </span>
                <ChevronRight className="w-4 h-4 text-emerald-600" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const reason = prompt("Vui lòng nhập lý do hủy lịch ca hẹn:");
                  if (reason !== null && onUpdateStatus) {
                    onUpdateStatus(session.spaBookingId, "CANCELLED");
                  }
                }}
                disabled={currentStatus === "CANCELLED" || currentStatus === "COMPLETED"}
                className="w-full inline-flex items-center justify-between p-3.5 bg-gradient-to-r from-rose-50/50 to-rose-100/40 hover:from-rose-100/60 hover:to-rose-100 disabled:opacity-40 border border-rose-300/80 rounded-xl transition-all duration-200 text-left text-xs font-bold text-rose-950 cursor-pointer disabled:cursor-not-allowed shadow-2xs hover:shadow-xs"
              >
                <span className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-200/70 text-rose-800 flex items-center justify-center shrink-0">
                    <XCircle className="w-4 h-4" />
                  </div>
                  Hủy bỏ ca hẹn
                </span>
                <ChevronRight className="w-4 h-4 text-rose-500" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
