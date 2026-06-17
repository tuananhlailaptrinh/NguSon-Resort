import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    TrendingUp,
    Building,
    Sparkles,
    UtensilsCrossed,
    Download,
    RefreshCw,
    BarChart3,
} from "lucide-react";
import { paymentApi } from "../services/api";

/**
 * UC24: Revenue Dashboard – Bar/pie breakdown of room, spa, F&B revenue.
 * UC25: Occupancy & Therapist Utilization Report (Excel export).
 * Access: Manager role (auth required, enforced by SecurityConfig + backend).
 */
export default function RevenueDashboard() {
    const currentYear = new Date().getFullYear();
    const [year, setYear] = useState(currentYear);
    const [month, setMonth] = useState("");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    const fetchDashboard = () => {
        setLoading(true);
        setErrorMsg(null);
        paymentApi.getRevenueDashboard(year, month || null)
            .then((d) => {
                setData(d);
                setLoading(false);
            })
            .catch((err) => {
                setErrorMsg(err.message || "Không thể tải dữ liệu doanh thu.");
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fmtCurrency = (v) =>
        new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v || 0);

    const fmtPct = (v) => (v != null ? `${(v * 100).toFixed(1)}%` : "—");

    // Export UC25 data as CSV (simple Excel-compatible export)
    const handleExportCSV = () => {
        if (!data) return;

        let csv = "Báo cáo hiệu suất – Ngũ Sơn Resort\n";
        csv += `Năm: ${year}${month ? ", Tháng: " + month : ""}\n\n`;

        // Revenue summary
        csv += "== DOANH THU TỔNG HỢP ==\n";
        csv += "Hạng mục,Doanh thu (VND)\n";
        csv += `Phòng nghỉ,${data.roomRevenue || 0}\n`;
        csv += `Spa & Trị liệu,${data.spaRevenue || 0}\n`;
        csv += `Ẩm thực (F&B),${data.foodRevenue || 0}\n`;
        csv += `Thuế & Phụ phí,${data.taxRevenue || 0}\n`;
        csv += `Tổng cộng,${data.grandTotal || 0}\n\n`;

        // Occupancy
        csv += "== CÔNG SUẤT PHÒNG ==\n";
        csv += `Occupancy Rate,${fmtPct(data.occupancyRate)}\n\n`;

        // Therapist utilization
        if (data.therapistUtilization && data.therapistUtilization.length > 0) {
            csv += "== HIỆU SUẤT KỸ THUẬT VIÊN ==\n";
            csv += "Tên KTV,Số buổi trị liệu,Tổng giờ làm việc,Hiệu suất sử dụng (%)\n";
            data.therapistUtilization.forEach((t) => {
                csv += `${t.therapistName},${t.sessionCount || 0},${t.totalHours || 0},${fmtPct(t.utilizationRate)}\n`;
            });
            csv += "\n";
        }

        // Monthly breakdown
        if (data.monthlyBreakdown && data.monthlyBreakdown.length > 0) {
            csv += "== PHÂN TÍCH THEO THÁNG ==\n";
            csv += "Tháng,Phòng nghỉ,Spa,F&B,Tổng\n";
            data.monthlyBreakdown.forEach((m) => {
                csv += `Tháng ${m.month},${m.roomRevenue || 0},${m.spaRevenue || 0},${m.foodRevenue || 0},${m.total || 0}\n`;
            });
        }

        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `BaoCaoDoanh_${year}${month ? "_T" + month : ""}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const grandTotal = data ? (
        (data.roomRevenue || 0) + (data.spaRevenue || 0) + (data.foodRevenue || 0) + (data.taxRevenue || 0)
    ) : 0;

    // Compute bar chart percentages
    const maxBar = data ? Math.max(data.roomRevenue || 0, data.spaRevenue || 0, data.foodRevenue || 0, 1) : 1;

    return (
        <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20 font-sans text-sage-950">
            <div className="max-w-7xl mx-auto px-6 sm:px-8">

                {/* Header */}
                <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <Link
                            to="/"
                            className="inline-flex items-center text-xs font-semibold tracking-wider text-sage-600 hover:text-primary-800 uppercase mb-2"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" /> Trang chủ
                        </Link>
                        <h1 className="font-serif text-3xl font-normal text-sage-950">Bảng Điều Khiển Doanh Thu</h1>
                        <p className="text-xs text-sage-500 font-light mt-1">UC24 – Revenue Dashboard & UC25 – Occupancy Report</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchDashboard}
                            className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary-200 text-sage-700 text-xs font-semibold uppercase tracking-wider hover:bg-primary-50 transition-all cursor-pointer"
                        >
                            <RefreshCw className="h-3.5 w-3.5" /> Làm mới
                        </button>
                        <button
                            onClick={handleExportCSV}
                            disabled={!data}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
                        >
                            <Download className="h-3.5 w-3.5" /> Xuất Excel (UC25)
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white border border-primary-100 p-5 flex flex-wrap gap-4 items-end mb-8 shadow-xs">
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-sage-500 mb-1.5">Năm</label>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="px-3 py-2 border border-primary-200 text-sm text-sage-900 bg-white focus:outline-none focus:ring-1 focus:ring-primary-400"
                        >
                            {[currentYear, currentYear - 1, currentYear - 2].map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-sage-500 mb-1.5">Tháng (tuỳ chọn)</label>
                        <select
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="px-3 py-2 border border-primary-200 text-sm text-sage-900 bg-white focus:outline-none focus:ring-1 focus:ring-primary-400"
                        >
                            <option value="">Tất cả tháng</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                                <option key={m} value={m}>Tháng {m}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={fetchDashboard}
                        className="px-6 py-2 bg-primary-800 hover:bg-primary-900 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
                    >
                        Xem báo cáo
                    </button>
                </div>

                {loading && (
                    <div className="flex items-center justify-center py-24 gap-3 text-sage-500">
                        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
                        <span className="text-sm font-light">Đang tải dữ liệu doanh thu...</span>
                    </div>
                )}

                {errorMsg && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 text-sm flex items-start gap-2 mb-8">
                        <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-semibold">Lỗi tải dữ liệu</p>
                            <p className="font-light mt-1">{errorMsg}</p>
                        </div>
                    </div>
                )}

                {data && !loading && (
                    <>
                        {/* KPI Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            {[
                                { label: "Phòng nghỉ", value: data.roomRevenue, icon: Building, color: "text-blue-700 bg-blue-50 border-blue-100" },
                                { label: "Spa & Trị liệu", value: data.spaRevenue, icon: Sparkles, color: "text-primary-700 bg-primary-50 border-primary-100" },
                                { label: "Ẩm thực (F&B)", value: data.foodRevenue, icon: UtensilsCrossed, color: "text-amber-700 bg-amber-50 border-amber-100" },
                                { label: "Tổng doanh thu", value: grandTotal, icon: TrendingUp, color: "text-sage-900 bg-sage-50 border-sage-200", highlight: true },
                            ].map((kpi) => (
                                <div key={kpi.label} className={`bg-white border p-5 shadow-xs ${kpi.highlight ? "border-primary-300 ring-1 ring-primary-200" : "border-primary-100"}`}>
                                    <div className={`inline-flex p-2 rounded-sm mb-3 ${kpi.color}`}>
                                        <kpi.icon className="h-5 w-5" />
                                    </div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-sage-400 mb-1">{kpi.label}</p>
                                    <p className={`font-serif text-lg font-bold ${kpi.highlight ? "text-primary-900" : "text-sage-950"}`}>
                                        {fmtCurrency(kpi.value)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Revenue Bar Chart (visual) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                            <div className="bg-white border border-primary-100 p-6 shadow-xs">
                                <div className="flex items-center gap-2 mb-6">
                                    <BarChart3 className="h-5 w-5 text-primary-800" />
                                    <h2 className="font-serif text-lg font-normal text-sage-950">Phân Tích Nguồn Doanh Thu</h2>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { label: "Phòng nghỉ", value: data.roomRevenue, color: "bg-blue-500" },
                                        { label: "Spa & Trị liệu", value: data.spaRevenue, color: "bg-primary-600" },
                                        { label: "Ẩm thực (F&B)", value: data.foodRevenue, color: "bg-amber-500" },
                                        { label: "Thuế & Phụ phí", value: data.taxRevenue, color: "bg-sage-400" },
                                    ].map((item) => (
                                        <div key={item.label}>
                                            <div className="flex justify-between text-xs mb-1.5">
                                                <span className="font-medium text-sage-700">{item.label}</span>
                                                <span className="font-mono font-bold text-sage-900">{fmtCurrency(item.value)}</span>
                                            </div>
                                            <div className="h-3 bg-sage-100 w-full overflow-hidden">
                                                <div
                                                    className={`h-full ${item.color} transition-all duration-700`}
                                                    style={{ width: `${Math.round(((item.value || 0) / Math.max(grandTotal, 1)) * 100)}%` }}
                                                />
                                            </div>
                                            <p className="text-[10px] text-sage-400 mt-0.5">
                                                {Math.round(((item.value || 0) / Math.max(grandTotal, 1)) * 100)}% tổng doanh thu
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Occupancy & Summary panel */}
                            <div className="bg-white border border-primary-100 p-6 shadow-xs space-y-6">
                                <h2 className="font-serif text-lg font-normal text-sage-950 border-b border-primary-50 pb-3">
                                    Hiệu Suất Hoạt Động
                                </h2>
                                <div className="space-y-4">
                                    <div className="bg-primary-50/40 border border-primary-100 p-4">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-sage-400 mb-1">Công suất phòng (Occupancy Rate)</p>
                                        <p className="font-serif text-3xl font-bold text-primary-900">{fmtPct(data.occupancyRate)}</p>
                                        <div className="mt-2 h-2 bg-sage-100 w-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary-600 transition-all duration-700"
                                                style={{ width: `${Math.round((data.occupancyRate || 0) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 text-xs">
                                        <div className="border border-primary-100 p-3">
                                            <p className="text-sage-400 text-[10px] uppercase tracking-wider mb-1">Tổng đặt phòng</p>
                                            <p className="font-bold text-sage-900 text-base">{data.totalBookings || 0}</p>
                                        </div>
                                        <div className="border border-primary-100 p-3">
                                            <p className="text-sage-400 text-[10px] uppercase tracking-wider mb-1">Đặt phòng hoàn thành</p>
                                            <p className="font-bold text-green-700 text-base">{data.completedBookings || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Monthly Breakdown Table */}
                        {data.monthlyBreakdown && data.monthlyBreakdown.length > 0 && (
                            <div className="bg-white border border-primary-100 p-6 shadow-xs mb-8">
                                <h2 className="font-serif text-lg font-normal text-sage-950 mb-4">Phân Tích Doanh Thu Theo Tháng</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs">
                                        <thead>
                                            <tr className="bg-primary-50/40 border-b border-primary-100">
                                                <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Tháng</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Phòng nghỉ</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Spa</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">F&B</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Tổng</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-primary-50">
                                            {data.monthlyBreakdown.map((m) => (
                                                <tr key={m.month} className="hover:bg-primary-50/20 transition-colors">
                                                    <td className="px-4 py-3 font-medium text-sage-800">Tháng {m.month}</td>
                                                    <td className="px-4 py-3 text-right font-mono text-sage-700">{fmtCurrency(m.roomRevenue)}</td>
                                                    <td className="px-4 py-3 text-right font-mono text-sage-700">{fmtCurrency(m.spaRevenue)}</td>
                                                    <td className="px-4 py-3 text-right font-mono text-sage-700">{fmtCurrency(m.foodRevenue)}</td>
                                                    <td className="px-4 py-3 text-right font-mono font-bold text-primary-900">{fmtCurrency(m.total)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Therapist Utilization (UC25) */}
                        {data.therapistUtilization && data.therapistUtilization.length > 0 && (
                            <div className="bg-white border border-primary-100 p-6 shadow-xs mb-8">
                                <h2 className="font-serif text-lg font-normal text-sage-950 mb-1">Hiệu Suất Kỹ Thuật Viên (UC25)</h2>
                                <p className="text-xs text-sage-400 font-light mb-4">Tỷ lệ sử dụng = số giờ trị liệu thực tế / tổng giờ ca làm việc</p>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs">
                                        <thead>
                                            <tr className="bg-primary-50/40 border-b border-primary-100">
                                                <th className="text-left px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Kỹ thuật viên</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Số buổi</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Giờ làm việc</th>
                                                <th className="text-right px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Hiệu suất</th>
                                                <th className="px-4 py-3 font-bold uppercase tracking-wider text-sage-400">Biểu đồ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-primary-50">
                                            {data.therapistUtilization.map((t, i) => (
                                                <tr key={i} className="hover:bg-primary-50/20 transition-colors">
                                                    <td className="px-4 py-3 font-medium text-sage-800">{t.therapistName}</td>
                                                    <td className="px-4 py-3 text-right font-mono text-sage-700">{t.sessionCount || 0}</td>
                                                    <td className="px-4 py-3 text-right font-mono text-sage-700">{t.totalHours || 0}h</td>
                                                    <td className="px-4 py-3 text-right font-mono font-bold text-primary-900">{fmtPct(t.utilizationRate)}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="h-2 bg-sage-100 w-full overflow-hidden min-w-[80px]">
                                                            <div
                                                                className="h-full bg-primary-500 transition-all duration-700"
                                                                style={{ width: `${Math.round((t.utilizationRate || 0) * 100)}%` }}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
