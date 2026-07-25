import React, { useState, useEffect, useMemo } from "react";
import { staffApi } from "../../api";
import { 
  Search, 
  Users, 
  UserCheck, 
  Baby, 
  RefreshCw, 
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Shield,
  CreditCard,
  Phone,
  Mail,
  DoorOpen,
  X,
  Eye,
  ZoomIn,
  ExternalLink,
  Printer,
  FileText,
  FileSpreadsheet,
  CheckCircle2
} from "lucide-react";

export default function ManageGuests() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [previewImageUrl, setPreviewImageUrl] = useState(null);

  const formatImageUrl = (url) => {
    if (!url || typeof url !== "string") return null;
    const trimmed = url.trim();
    if (!trimmed || trimmed === "null" || trimmed === "undefined") return null;
    if (!trimmed.includes("/") && !trimmed.startsWith("blob:") && !trimmed.startsWith("data:")) {
      return null; // Ignore invalid dummy text labels like "CCCD (2 Mặt)"
    }
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
      return trimmed;
    }
    const cleanPath = trimmed.startsWith("/") ? trimmed : "/" + trimmed;
    return `http://localhost:8080/api${cleanPath}`;
  };

  const fetchGuests = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await staffApi.getGuests();
      setGuests(data || []);
    } catch (err) {
      setError(err.message || "Không thể tải danh sách khách lưu trú.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);

  const handleExport = () => {
    if (!guests || guests.length === 0) {
      alert("Không có dữ liệu khách lưu trú để xuất báo cáo.");
      return;
    }

    const headers = ["Mã Đơn", "Phòng", "Họ và Tên", "Mối Quan Hệ", "Loại Giấy Tờ", "Số Giấy Tờ", "Quốc Tịch", "Loại Khách"];
    const rows = guests.map((g) => [
      `#BK-${g.bookingId}`,
      g.roomNumber || "Chưa gán",
      `"${g.fullName || ""}"`,
      `"${g.relationship || "Khách lưu trú"}"`,
      g.documentType || "CCCD",
      `"${g.identityDocument || "—"}"`,
      `"${g.nationality || "Việt Nam"}"`,
      g.isChild ? "Trẻ em" : "Người lớn"
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Khai_Bao_Tru_Cu_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Group guests by bookingId
  const groupedBookings = useMemo(() => {
    const map = {};
    guests.forEach((g) => {
      if (!map[g.bookingId]) {
        map[g.bookingId] = {
          bookingId: g.bookingId,
          representativeName: g.representativeName || (g.relationship === "Người đăng ký" ? g.fullName : ""),
          representativePhone: g.representativePhone || "—",
          representativeEmail: g.representativeEmail || "—",
          roomNumber: g.roomNumber || "Chưa gán",
          createdAt: g.createdAt,
          members: []
        };
      }
      if (g.relationship === "Người đăng ký") {
        map[g.bookingId].representativeName = g.fullName;
        if (g.representativePhone) map[g.bookingId].representativePhone = g.representativePhone;
        if (g.representativeEmail) map[g.bookingId].representativeEmail = g.representativeEmail;
      }
      map[g.bookingId].members.push(g);
    });

    // Add fallback for representative name if missing
    return Object.values(map).map((b) => {
      if (!b.representativeName && b.members.length > 0) {
        const primary = b.members.find(m => m.relationship === "Người đăng ký") || b.members[0];
        b.representativeName = primary.fullName;
      }
      return b;
    });
  }, [guests]);

  // Filter grouped bookings
  const filteredBookings = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return groupedBookings.filter((b) => {
      return (
        (b.representativeName || "").toLowerCase().includes(term) ||
        b.bookingId.toString().includes(term) ||
        (b.roomNumber || "").toLowerCase().includes(term) ||
        b.members.some(m => (m.fullName || "").toLowerCase().includes(term) || (m.identityDocument || "").toLowerCase().includes(term))
      );
    });
  }, [groupedBookings, searchTerm]);

  // Find currently selected booking
  const selectedBooking = useMemo(() => {
    if (!selectedBookingId) return null;
    return groupedBookings.find(b => b.bookingId === selectedBookingId);
  }, [groupedBookings, selectedBookingId]);

  // If a booking is selected, display the detailed list of guests inside it
  if (selectedBooking) {
    const adults = selectedBooking.members.filter(m => !m.isChild);
    const children = selectedBooking.members.filter(m => m.isChild);

    return (
      <div className="space-y-6 animate-fade-in text-left">
        {/* Standalone Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 print:hidden">
          <button
            onClick={() => setSelectedBookingId(null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-sage-950 hover:bg-primary-50 text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-sm border border-primary-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh sách phòng
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
              title="In tờ khai gửi Công An phường/xã"
            >
              <Printer className="h-4 w-4" />
              In Tờ Khai Cư Trú (Bản Công An)
            </button>
          </div>
        </div>

        {/* Official Document Banner */}
        <div className="bg-white border-2 border-primary-200 p-6 rounded-xl shadow-sm space-y-4 print:border-black print:shadow-none">
          <div className="border-b border-primary-100 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <div>
              <div className="text-[11px] font-bold text-primary-750 uppercase tracking-widest flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-emerald-600" />
                NGŨ SƠN RESORT • BẢN ĐỐI SOÁT CƠ QUAN CÔNG AN
              </div>
              <h1 className="font-serif text-xl font-bold text-sage-950 mt-1">
                TỜ KHAI THÔNG TIN LƯU TRÚ CƯ TRÚ KHÁCH HÀNG
              </h1>
            </div>
            <div className="text-right text-xs space-y-1 font-mono">
              <div className="bg-primary-50 px-3 py-1 rounded border border-primary-200 inline-block">
                <span className="text-sage-500 font-normal">Mã Đơn: </span>
                <span className="font-bold text-primary-900">#{selectedBooking.bookingId}</span>
              </div>
              <div className="text-sage-600">
                Phòng Đăng Ký: <strong className="text-sage-900">Phòng {selectedBooking.roomNumber}</strong>
              </div>
            </div>
          </div>

          {/* Group General Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-primary-50/50 p-4 rounded-lg border border-primary-100 text-xs">
            <div>
              <span className="text-[10px] text-sage-500 font-bold uppercase block">Đại diện đăng ký</span>
              <span className="font-bold text-sage-900 flex items-center gap-1 mt-0.5">
                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                {selectedBooking.representativeName}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-sage-500 font-bold uppercase block">Số điện thoại</span>
              <span className="font-mono text-sage-800 mt-0.5 block">{selectedBooking.representativePhone}</span>
            </div>
            <div>
              <span className="text-[10px] text-sage-500 font-bold uppercase block">Email liên hệ</span>
              <span className="font-mono text-sage-800 mt-0.5 block">{selectedBooking.representativeEmail}</span>
            </div>
            <div>
              <span className="text-[10px] text-sage-500 font-bold uppercase block">Số lượng thành viên</span>
              <span className="font-bold text-primary-900 mt-0.5 block">
                {selectedBooking.members.length} Khách ({adults.length} NL, {children.length} TE)
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Guest Cards with Large Document Images */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-sage-950 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary-750" />
              Danh Sách Hồ Sơ Khai Báo Chi Tiết ({selectedBooking.members.length} Khách)
            </h3>
            <span className="text-xs text-sage-500 italic">
              * Ảnh chụp giấy tờ dạng phóng to rõ nét phục vụ đối soát công an cư trú
            </span>
          </div>

          {selectedBooking.members.map((m, idx) => {
            const isRep = m.relationship === "Người đăng ký";
            const isChild = m.isChild === true;

            return (
              <div
                key={m.guestId || idx}
                className="bg-white border-2 border-primary-200 rounded-xl p-6 shadow-xs space-y-4 hover:border-primary-400 transition-colors"
              >
                {/* Guest Card Title Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-primary-100 pb-3 gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 bg-primary-100 text-primary-900 font-bold text-xs rounded-full flex items-center justify-center border border-primary-300">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-base text-sage-950 flex items-center gap-2">
                        {m.fullName}
                        {isRep && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 rounded">
                            TRƯỞNG ĐOÀN / ĐẠI DIỆN
                          </span>
                        )}
                        {isChild && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-300 rounded">
                            TRẺ EM
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-sage-500 mt-0.5">
                        Mối quan hệ: <strong className="text-sage-800">{m.relationship || "Thành viên đoàn"}</strong>
                        {" • "}Ngày khai báo: <span className="font-mono">{formatDate(m.createdAt)}</span>
                      </p>
                    </div>
                  </div>

                  {/* Document Badge */}
                  <div className="bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-200 text-xs font-mono font-bold text-primary-900">
                    {m.documentType ? `${m.documentType.toUpperCase()}: ` : "GIẤY TỜ: "}
                    <span className="text-emerald-700">{m.identityDocument || "Chưa cập nhật số"}</span>
                  </div>
                </div>

                {/* Large Document Photos Section */}
                <div>
                  <span className="text-[11px] font-bold text-sage-600 uppercase tracking-wider block mb-2">
                    🖼️ Ảnh Chụp Giấy Tờ Tùy Thân (Bản Phóng To Rõ Nét):
                  </span>

                  {formatImageUrl(m.identityFrontImageUrl) || formatImageUrl(m.identityBackImageUrl) ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Front Photo Card */}
                      {formatImageUrl(m.identityFrontImageUrl) ? (
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs text-sage-700 font-semibold px-1">
                            <span>Mặt Trước {m.documentType || "CCCD"}</span>
                            <span className="text-[10px] text-emerald-600 font-normal flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Đã xác thực
                            </span>
                          </div>
                          <div
                            className="relative group cursor-pointer border-2 border-primary-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all bg-gray-100"
                            onClick={() => setPreviewImageUrl(m.identityFrontImageUrl)}
                            title="Bấm vào để xem kích thước màn hình phẳng"
                          >
                            <img
                              src={formatImageUrl(m.identityFrontImageUrl)}
                              alt="Ảnh mặt trước"
                              className="w-full h-52 sm:h-64 object-contain bg-black/5 hover:scale-102 transition-transform duration-200"
                            />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                              <ZoomIn className="w-4 h-4" /> Bấm để mở xem cực nét
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {/* Back Photo Card */}
                      {formatImageUrl(m.identityBackImageUrl) ? (
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs text-sage-700 font-semibold px-1">
                            <span>Mặt Sau {m.documentType || "CCCD"}</span>
                            <span className="text-[10px] text-emerald-600 font-normal flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Đã xác thực
                            </span>
                          </div>
                          <div
                            className="relative group cursor-pointer border-2 border-primary-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all bg-gray-100"
                            onClick={() => setPreviewImageUrl(m.identityBackImageUrl)}
                            title="Bấm vào để xem kích thước màn hình phẳng"
                          >
                            <img
                              src={formatImageUrl(m.identityBackImageUrl)}
                              alt="Ảnh mặt sau"
                              className="w-full h-52 sm:h-64 object-contain bg-black/5 hover:scale-102 transition-transform duration-200"
                            />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                              <ZoomIn className="w-4 h-4" /> Bấm để mở xem cực nét
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="bg-primary-50/50 border border-dashed border-primary-200 p-4 rounded-lg text-center text-sage-500 text-xs italic">
                      {isChild
                        ? "Trẻ em thuộc diện miễn chụp ảnh giấy tờ tùy thân riêng theo quy định lưu trú."
                        : "Chưa đính kèm tệp ảnh đính kèm trực tiếp (đăng ký số định danh thủ công)."}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Grouped Booking List view
  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="bg-white border border-primary-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-serif text-lg font-normal text-sage-950 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary-750" />
            Tra Cứu Khai Báo & Thông Tin Khách Lưu Trú
          </h2>
          <p className="text-xs text-sage-500 mt-1">
            Tra cứu theo phòng và người đại diện đặt phòng để xem danh sách chi tiết các khách cư trú đi cùng đoàn.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchGuests}
            className="p-2.5 border border-primary-100 text-xs text-sage-600 hover:text-primary-750 hover:bg-primary-50/50 flex items-center gap-2 cursor-pointer transition-colors duration-150"
            title="Tải lại danh sách"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Tải lại
          </button>
          <button
            onClick={handleExport}
            className="p-2.5 bg-primary-750 text-xs text-white hover:bg-primary-850 flex items-center gap-2 cursor-pointer transition-colors duration-150 font-medium"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Xuất Báo Cáo (Excel)
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-primary-100 p-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-sage-400" />
          <input
            type="text"
            placeholder="Tìm kiếm theo Tên đại diện, Số phòng, Mã đặt phòng hoặc số giấy tờ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-primary-100 text-xs focus:outline-primary-200"
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 p-4 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grouped bookings table */}
      <div className="bg-white border border-primary-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sage-400 text-xs flex flex-col items-center justify-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin text-primary-750" />
            Đang tải danh sách phòng lưu trú...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center text-sage-400 text-xs">
            Không tìm thấy phòng lưu trú nào khớp với từ khóa tìm kiếm.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-primary-50 border-b border-primary-100 text-sage-500 font-semibold uppercase tracking-wider">
                  <th className="p-4 font-semibold text-[10px]">Đại diện đặt phòng</th>
                  <th className="p-4 font-semibold text-[10px]">Phòng nghỉ</th>
                  <th className="p-4 font-semibold text-[10px]">Mã đặt phòng</th>
                  <th className="p-4 font-semibold text-[10px]">Số lượng khách</th>
                  <th className="p-4 font-semibold text-[10px]">Khai báo lúc</th>
                  <th className="p-4 font-semibold text-[10px] text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-50">
                {filteredBookings.map((b) => {
                  const childCount = b.members.filter(m => m.isChild).length;
                  const adultCount = b.members.length - childCount;

                  return (
                    <tr 
                      key={b.bookingId} 
                      className="hover:bg-primary-50/30 transition-colors duration-100 cursor-pointer"
                      onClick={() => setSelectedBookingId(b.bookingId)}
                    >
                      <td className="p-4">
                        <div className="font-semibold text-sage-900 flex items-center gap-1.5">
                          <UserCheck className="h-4 w-4 text-green-600 flex-shrink-0" />
                          {b.representativeName}
                        </div>
                        <div className="text-[10px] text-sage-500 font-mono mt-0.5">
                          SĐT: {b.representativePhone}
                        </div>
                      </td>
                      <td className="p-4 font-bold text-primary-900">
                        Phòng {b.roomNumber}
                      </td>
                      <td className="p-4 font-mono font-semibold text-sage-600">
                        #{b.bookingId}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary-100 text-primary-900 border border-primary-200">
                          {b.members.length} khách ({adultCount} NL {childCount > 0 && `• ${childCount} TE`})
                        </span>
                      </td>
                      <td className="p-4 text-sage-500">
                        {formatDate(b.createdAt)}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Avoid double trigger
                            setSelectedBookingId(b.bookingId);
                          }}
                          className="px-3 py-1.5 bg-primary-50 border border-primary-100 text-primary-750 hover:bg-primary-100 hover:text-primary-900 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          Xem đoàn khách
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lightbox Image Preview Modal */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewImageUrl(null)}
        >
          <div
            className="relative bg-white p-2 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col items-center justify-center shadow-2xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImageUrl(null)}
              className="absolute top-3 right-3 z-10 p-2 bg-black/60 hover:bg-black text-white rounded-full transition-transform hover:scale-110 cursor-pointer"
              title="Đóng"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={formatImageUrl(previewImageUrl)}
              alt="Ảnh giấy tờ tùy thân"
              className="w-full max-h-[82vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
