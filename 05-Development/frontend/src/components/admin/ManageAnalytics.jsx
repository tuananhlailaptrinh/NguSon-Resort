import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Calendar,
  Download,
  Users,
  BedDouble,
  Flower,
  UtensilsCrossed,
  ShieldCheck,
  Percent,
  FileSpreadsheet,
  Loader2,
} from "lucide-react";
import { paymentApi } from "../../services/api";

export default function ManageAnalytics() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(""); // empty string means "Cả năm"
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const loadDashboardData = () => {
    setLoading(true);
    paymentApi.getRevenueDashboard(year, month ? parseInt(month, 10) : null)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi tải dữ liệu báo cáo:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadDashboardData();
  }, [year, month]);

  const formatVND = (value) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value || 0);
  };

  // UC25: Export to Excel / CSV with UTF-8 BOM encoding for Microsoft Excel
  const handleExportCSV = () => {
    if (!data) return;
    setIsExporting(true);

    try {
      let csvContent = "";
      // 1. Title Block
      csvContent += `BÁO CÁO CÔNG SUẤT PHÒNG VÀ HIỆU SUẤT TRỊ LIỆU - NĂM ${year}${month ? ` THÁNG ${month}` : ""}\n`;
      csvContent += `Ngay xuat bao cao: ${new Date().toLocaleDateString("vi-VN")} ${new Date().toLocaleTimeString("vi-VN")}\n\n`;

      // 2. High-level KPIs
      csvContent += "CHỈ SỐ VẬN HÀNH CHÍNH\n";
      csvContent += `Cong suat su dung phong (Occupancy Rate);${data.occupancyRatePercent || 0}%\n`;
      csvContent += `Tong so phong hien tai;${data.totalRooms || 0}\n`;
      csvContent += `So phong dang su dung;${data.occupiedRooms || 0}\n`;
      csvContent += `Tong so luot dat phong da check-out;${data.totalBookingsCheckedOut || 0}\n\n`;

      // 3. Therapist Utilization Header
      csvContent += "BÁO CÁO HIỆU SUẤT TRỊ LIỆU NHÂN VIÊN (THERAPIST UTILIZATION)\n";
      csvContent += "Ma NV;Ten chuyen gia;So buoi tri lieu da lam;Thoi gian lam thuc te (Phut);Thoi gian ca lam viec (Phut);Hieu suat cong viec (%)\n";

      // 4. Therapist Utilization Rows
      if (Array.isArray(data.therapistUtilization) && data.therapistUtilization.length > 0) {
        data.therapistUtilization.forEach((item) => {
          csvContent += `${item.therapistId};${item.therapistName};${item.totalSessionsCompleted};${item.totalMinutesWorked};${item.scheduledMinutes};${item.utilizationPercent}%\n`;
        });
      } else {
        csvContent += "Chua ghi nhan du lieu hieu suat cua chuyen gia tri lieu nao.\n";
      }

      // Add UTF-8 BOM (Byte Order Mark) for Microsoft Excel compatibility
      const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `Bao_cao_van_hanh_Nguson_${year}${month ? `_T${month}` : ""}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      alert("Xuất báo cáo Excel thành công!");
    } catch (err) {
      alert("Lỗi khi tạo file báo cáo: " + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  const getUtilizationColor = (percent) => {
    if (percent >= 75) return "bg-green-500";
    if (percent >= 40) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* Upper Filter Panel */}
      <div className="bg-white border border-primary-100 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-serif text-lg font-normal text-sage-950">
            Báo Cáo Tài Chính & Hiệu Suất Vận Hành
          </h3>
          <p className="text-xs text-sage-500 mt-1 font-light">
            Xem biểu đồ doanh thu theo phòng, trị liệu Spa, ẩm thực dưỡng sinh và hiệu suất kỹ thuật viên.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* Year */}
          <div className="w-28">
            <select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value, 10))}
              className="w-full p-2 border border-primary-100 text-xs focus:outline-primary-200 bg-white"
            >
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
          </div>

          {/* Month Selection */}
          <div className="w-32">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full p-2 border border-primary-100 text-xs focus:outline-primary-200 bg-white"
            >
              <option value="">Cả Năm</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                <option key={m} value={m}>
                  Tháng {m < 10 ? `0${m}` : m}
                </option>
              ))}
            </select>
          </div>

          {/* Excel Export Button */}
          <button
            onClick={handleExportCSV}
            disabled={loading || isExporting}
            className="px-4 py-2 bg-primary-850 hover:bg-primary-950 text-white rounded-none text-xs font-semibold uppercase tracking-wider cursor-pointer flex items-center space-x-1.5 disabled:opacity-50"
            title="Tải báo cáo chi tiết Excel/CSV"
          >
            {isExporting ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4.5 w-4.5" />
            )}
            <span className="hidden md:inline">Xuất báo cáo</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white border border-primary-100">
          <Loader2 className="h-10 w-10 text-primary-800 animate-spin" />
          <p className="text-xs text-sage-500 font-light mt-4">
            Đang tổng hợp dữ liệu kế toán từ máy chủ...
          </p>
        </div>
      ) : (
        <>
          {/* Stats Summary Cards (UC24) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-primary-100 p-5 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 bottom-0 w-1 bg-primary-800" />
              <div className="flex justify-between items-center text-sage-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Tổng thu doanh thu</span>
                <TrendingUp className="h-4.5 w-4.5 text-primary-850" />
              </div>
              <p className="font-sans text-2xl font-semibold text-primary-950">
                {formatVND(data?.grandTotalRevenue)}
              </p>
              <p className="text-[9px] text-sage-500 font-light">
                Thuế VAT đóng góp: {formatVND(data?.totalTaxRevenue)}
              </p>
            </div>

            <div className="bg-white border border-primary-100 p-5 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 bottom-0 w-1 bg-blue-700" />
              <div className="flex justify-between items-center text-sage-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Phòng & Gói dưỡng sinh</span>
                <BedDouble className="h-4.5 w-4.5 text-blue-700" />
              </div>
              <p className="font-sans text-2xl font-semibold text-sage-950">
                {formatVND(data?.totalRoomRevenue)}
              </p>
              <p className="text-[9px] text-sage-500 font-light">
                Doanh thu từ lưu trú nghỉ dưỡng
              </p>
            </div>

            <div className="bg-white border border-primary-100 p-5 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 bottom-0 w-1 bg-green-700" />
              <div className="flex justify-between items-center text-sage-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Dịch vụ liệu trình Spa</span>
                <Flower className="h-4.5 w-4.5 text-green-700" />
              </div>
              <p className="font-sans text-2xl font-semibold text-sage-950">
                {formatVND(data?.totalSpaRevenue)}
              </p>
              <p className="text-[9px] text-sage-500 font-light">
                Doanh thu Spa trị liệu gọi thêm
              </p>
            </div>

            <div className="bg-white border border-primary-100 p-5 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 bottom-0 w-1 bg-amber-700" />
              <div className="flex justify-between items-center text-sage-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Ăn uống ẩm thực F&B</span>
                <UtensilsCrossed className="h-4.5 w-4.5 text-amber-700" />
              </div>
              <p className="font-sans text-2xl font-semibold text-sage-950">
                {formatVND(data?.totalFoodRevenue)}
              </p>
              <p className="text-[9px] text-sage-500 font-light">
                Doanh thu bếp ăn dinh dưỡng
              </p>
            </div>
          </div>

          {/* Operational Metrics (UC25 Summary Card) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#fcfdfc] border border-primary-100 p-5 flex items-center space-x-4">
              <div className="p-3 bg-primary-100/50 text-primary-900">
                <Percent className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-sage-400 tracking-wider">Hiệu suất lấp đầy phòng</span>
                <p className="font-sans text-xl font-bold text-sage-900 mt-0.5">{data?.occupancyRatePercent}%</p>
                <span className="text-[9px] text-sage-500 font-light">
                  Phòng đang ở: {data?.occupiedRooms}/{data?.totalRooms} phòng
                </span>
              </div>
            </div>

            <div className="bg-[#fcfdfc] border border-primary-100 p-5 flex items-center space-x-4">
              <div className="p-3 bg-primary-100/50 text-primary-900">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-sage-400 tracking-wider">Số hóa đơn đã tất toán</span>
                <p className="font-sans text-xl font-bold text-sage-900 mt-0.5">{data?.totalInvoicesPaid} Hóa đơn</p>
                <span className="text-[9px] text-sage-500 font-light">
                  Ghi nhận lịch sử giao dịch thành công
                </span>
              </div>
            </div>

            <div className="bg-[#fcfdfc] border border-primary-100 p-5 flex items-center space-x-4">
              <div className="p-3 bg-primary-100/50 text-primary-900">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-sage-400 tracking-wider">Tổng số lượt trả phòng</span>
                <p className="font-sans text-xl font-bold text-sage-900 mt-0.5">{data?.totalBookingsCheckedOut} lượt</p>
                <span className="text-[9px] text-sage-500 font-light">
                  Lịch trình nghỉ dưỡng đã hoàn tất
                </span>
              </div>
            </div>
          </div>

          {/* Visualization Graph: Monthly Revenue Trends (UC24) */}
          {(!month && Array.isArray(data?.monthlyBreakdown) && data.monthlyBreakdown.length > 0) && (
            <div className="bg-white border border-primary-100 p-6 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-primary-50">
                <h4 className="font-serif text-sm font-bold text-sage-950 uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 className="h-4.5 w-4.5 text-primary-850" />
                  Biểu đồ doanh thu từng tháng năm {year}
                </h4>
                {/* Legend */}
                <div className="flex items-center space-x-4 text-[9px] font-bold uppercase tracking-wider">
                  <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 bg-blue-700" />
                    <span className="text-sage-500">Phòng</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 bg-green-700" />
                    <span className="text-sage-500">Spa</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 bg-amber-700" />
                    <span className="text-sage-500">F&B</span>
                  </div>
                </div>
              </div>

              {/* Pure CSS/SVG Visual Column Chart */}
              <div className="h-72 w-full flex items-end justify-between px-2 pt-6 border-b border-primary-100 pb-2 relative">
                {(() => {
                  // Find max total monthly revenue to scale column heights properly
                  const maxMonthlyRev = data.monthlyBreakdown.reduce((max, item) => {
                    const total = Number(item.roomRevenue || 0) + Number(item.spaRevenue || 0) + Number(item.foodRevenue || 0);
                    return total > max ? total : max;
                  }, 10000000); // fallback minimum threshold to prevent division by zero

                  return data.monthlyBreakdown.map((item, idx) => {
                    const rH = Math.max(2, Math.round((Number(item.roomRevenue || 0) / maxMonthlyRev) * 200));
                    const sH = Math.max(2, Math.round((Number(item.spaRevenue || 0) / maxMonthlyRev) * 200));
                    const fH = Math.max(2, Math.round((Number(item.foodRevenue || 0) / maxMonthlyRev) * 200));
                    const totalVal = Number(item.roomRevenue || 0) + Number(item.spaRevenue || 0) + Number(item.foodRevenue || 0);

                    return (
                      <div key={idx} className="flex flex-col items-center z-10 flex-1 group relative">
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full mb-2 bg-sage-950 text-white p-2.5 space-y-1 text-[9px] font-semibold tracking-wide shadow-md hidden group-hover:block z-35 min-w-[150px] border border-primary-900 rounded-none pointer-events-none">
                          <p className="text-primary-200 border-b border-sage-800 pb-1 mb-1 font-bold">{item.label}</p>
                          <p className="flex justify-between"><span>Lưu trú:</span> <span className="font-mono text-right">{formatVND(item.roomRevenue)}</span></p>
                          <p className="flex justify-between"><span>Dịch vụ Spa:</span> <span className="font-mono text-right">{formatVND(item.spaRevenue)}</span></p>
                          <p className="flex justify-between"><span>Dịch vụ F&B:</span> <span className="font-mono text-right">{formatVND(item.foodRevenue)}</span></p>
                          <div className="border-t border-sage-850 my-1" />
                          <p className="flex justify-between font-bold text-white"><span>Tổng cộng:</span> <span className="font-mono text-right">{formatVND(totalVal)}</span></p>
                        </div>

                        {/* Stacked Columns bar */}
                        <div className="w-5 sm:w-8 flex flex-col justify-end items-center space-y-[1px]">
                          {/* F&B */}
                          <div
                            style={{ height: `${fH}px` }}
                            className="w-full bg-amber-700 hover:brightness-110 transition-all cursor-pointer"
                          />
                          {/* Spa */}
                          <div
                            style={{ height: `${sH}px` }}
                            className="w-full bg-green-700 hover:brightness-110 transition-all cursor-pointer"
                          />
                          {/* Room */}
                          <div
                            style={{ height: `${rH}px` }}
                            className="w-full bg-blue-700 hover:brightness-110 transition-all cursor-pointer"
                          />
                        </div>

                        <span className="text-[9px] text-sage-400 mt-2 uppercase font-mono leading-none">
                          T{idx + 1}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* Therapist Utilization Rates Table (UC25) */}
          <div className="bg-white border border-primary-100 p-6 space-y-5">
            <div className="pb-3 border-b border-primary-50">
              <h4 className="font-serif text-sm font-bold text-sage-950 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-4.5 w-4.5 text-primary-855" />
                Hiệu suất chuyên gia trị liệu Spa (Therapist Utilization)
              </h4>
              <p className="text-[11px] text-sage-500 font-light mt-0.5">
                BR-27 / AHLEI Standard: Phân tích số giờ trị liệu thực tế so với ca trực được lên lịch của kỹ thuật viên Spa.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-primary-50/50 text-sage-600 font-bold border-b border-primary-100">
                    <th className="p-3">Mã NV</th>
                    <th className="p-3">Chuyên gia trị liệu</th>
                    <th className="p-3 text-center">Số ca hoàn tất</th>
                    <th className="p-3 text-right">Phút thực tế làm</th>
                    <th className="p-3 text-right">Phút ca được gán</th>
                    <th className="p-3 text-center">Hiệu suất vận hành</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-50/50">
                  {Array.isArray(data?.therapistUtilization) && data.therapistUtilization.length > 0 ? (
                    data.therapistUtilization.map((item) => (
                      <tr key={item.therapistId} className="hover:bg-primary-50/10">
                        <td className="p-3 font-mono text-primary-900 font-bold">#{item.therapistId}</td>
                        <td className="p-3 font-semibold text-sage-950">{item.therapistName}</td>
                        <td className="p-3 text-center font-bold text-sage-700">{item.totalSessionsCompleted} ca</td>
                        <td className="p-3 text-right text-sage-700 font-mono">{item.totalMinutesWorked} phút</td>
                        <td className="p-3 text-right text-sage-700 font-mono">{item.scheduledMinutes} phút</td>
                        <td className="p-3">
                          <div className="flex items-center justify-center space-x-2">
                            {/* Visual Progress Bar */}
                            <div className="w-24 bg-primary-100/50 h-2 rounded-full overflow-hidden hidden sm:block">
                              <div
                                style={{ width: `${Math.min(100, item.utilizationPercent)}%` }}
                                className={`h-full ${getUtilizationColor(item.utilizationPercent)}`}
                              />
                            </div>
                            <span className="font-bold text-sage-950 font-mono">{item.utilizationPercent}%</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="p-6 text-center text-sage-400 italic">
                        Chưa ghi nhận số liệu ca trị liệu hoặc lịch làm việc nào trong giai đoạn này.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
