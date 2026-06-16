import React, { useEffect, useState } from "react";
import { getTherapistSchedule, updateSpaBookingStatus } from "../../api/spaApi";
import {
    Users,
    Clock,
    ShieldCheck,
    Play,
    Check,
    CheckCircle2,
    XCircle,
} from "lucide-react";

export default function ManageAppointments({
                                               spaAppointments,
                                               setSpaAppointments,
                                               therapistId,
                                           }) {
    const [openMenuId, setOpenMenuId] = useState(null);
    const [profiles, setProfiles] = useState({});
    useEffect(() => {
            getTherapistSchedule()
            .then((res) => {
                // Map spaBookingId from DTO to bookingId expected by the UI
                const mapped = res.data.map(app => ({
                    ...app,
                    bookingId: app.spaBookingId
                }));
                setSpaAppointments(mapped);
            })
            .catch((err) => {
                console.error("Load appointments error:", err);
            });
    }, [therapistId, setSpaAppointments]);

    const handleUpdateSpaStatus = (bookingId, status) => {
        updateSpaBookingStatus(bookingId, status)
            .then((res) => {
                setSpaAppointments((prev) =>
                    prev.map((app) =>
                        app.bookingId === bookingId ? { ...app, status: res.data.status } : app
                    )
                );
            })
            .catch((err) => {
                console.error("Update status error:", err.response?.data || err.message);
            });
    };

    const statusMap = {
        PENDING: {
            label: "Chờ phục vụ",
            card: "border-sage-200/60 hover:border-sage-800",
            badge: "bg-blue-50 text-blue-800 border border-blue-150",
        },
        CONFIRMED: {
            label: "Đã đặt lịch",
            card: "border-amber-350 ring-2 ring-amber-50",
            badge: "bg-amber-50 text-amber-800 border border-amber-150",
        },
        IN_PROGRESS: {
            label: "Đang tiến hành",
            card: "border-blue-300 ring-2 ring-blue-50",
            badge: "bg-blue-50 text-blue-800 border border-blue-150 animate-pulse",
        },
        COMPLETED: {
            label: "Đã hoàn thành",
            card: "border-green-200 opacity-80 bg-sage-50/5",
            badge: "bg-green-50 text-green-800 border border-green-150",
        },
        CANCELLED: {
            label: "Đã huỷ",
            card: "border-red-200 opacity-80",
            badge: "bg-red-50 text-red-800 border border-red-150",
        },
        NOSHOW: {
            label: "Khách không đến",
            card: "border-red-200 opacity-80",
            badge: "bg-red-50 text-red-800 border border-red-150",
        },
    };

    return (
        <div className="space-y-6 animate-fade-in text-left">
            <div className="bg-white border border-sage-200/60 p-6">
                <h3 className="font-serif text-lg font-bold text-sage-950">
                    Danh Sách Ca Đặt Trị Liệu Spa Trong Ngày
                </h3>
                <p className="text-xs text-sage-500 mt-1">
                    Giám sát giờ giấc khách đến trị liệu, phân công kỹ thuật viên.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {spaAppointments.map((app) => {
                    const current = statusMap[app.status] || statusMap.PENDING;

                    return (
                        <div
                            key={app.bookingId ?? app.id}
                            className={`bg-white border shadow-xs p-6 flex flex-col justify-between min-h-[220px] h-auto transition-all ${current.card}`}
                        >
                            <div className="space-y-2">
                                <div className="flex justify-between items-start border-b border-sage-100 pb-2.5">
                                    <div>
                    <span className="text-[9px] font-mono text-sage-400 font-bold block">
                      SPA-{app.bookingId}
                    </span>
                                        <span className="text-xs font-bold text-sage-800 font-mono block mt-1">
                      PHÒNG {app.roomName}
                    </span>
                                    </div>

                                    <span
                                        className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider ${current.badge}`}
                                    >
                    {current.label}
                  </span>
                                </div>

                                <h4 className="font-serif text-sm font-bold text-sage-950 mt-1.5">
                                    {app.serviceName}
                                </h4>

                                <div className="space-y-1.5 text-xs text-sage-600 font-light pt-1">
                                    <p className="flex items-center">
                                        <Users className="h-3.5 w-3.5 mr-2 text-sage-500" />
                                        Khách:{" "}
                                        <strong className="text-sage-850 font-semibold">
                                            {app.guestName}
                                        </strong>
                                    </p>

                                    <p className="flex items-center">
                                        <Clock className="h-3.5 w-3.5 mr-2 text-sage-500" />
                                        Giờ hẹn:{" "}
                                        <span className="font-mono text-sage-800">
                      {app.startDateTime
                          ? new Date(app.startDateTime).toLocaleString("vi-VN")
                          : ""}
                    </span>

                                    </p>

                                    <p className="flex items-center">
                                        <ShieldCheck className="h-3.5 w-3.5 mr-2 text-sage-500" />
                                        KTV đảm nhận:{" "}
                                        <span className="text-sage-700">{app.therapistName}</span>
                                    </p>
                                </div>

                                {app.physicalCondition && (
                                    <div className="bg-amber-50/50 border-l-2 border-amber-500 text-amber-800 p-2.5 text-[10px] font-light leading-relaxed mt-2.5">
                                        Lịch sử sức khỏe: {app.physicalCondition}
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-sage-100 flex justify-between items-center mt-4">
                <span className="text-[10px] text-sage-400 font-medium">
                  Tác vụ KTV
                </span>

                                <div className="relative">
                                    {app.status === "PENDING" && (
                                        <button
                                            onClick={() => handleUpdateSpaStatus(app.bookingId, "CONFIRMED")}
                                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1"
                                        >
                                            <Play className="h-3 w-3 fill-white" />
                                            <span>Xác nhận lịch</span>
                                        </button>
                                    )}

                                    {app.status === "CONFIRMED" && (
                                        <button
                                            onClick={() => handleUpdateSpaStatus(app.bookingId, "IN_PROGRESS")}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1"
                                        >
                                            <Play className="h-3 w-3 fill-white" />
                                            <span>Bắt đầu trị liệu</span>
                                        </button>
                                    )}

                                    {app.status === "IN_PROGRESS" && (
                                        <>
                                            <button
                                                onClick={() =>
                                                    setOpenMenuId(
                                                        openMenuId === app.bookingId ? null : app.bookingId
                                                    )
                                                }
                                                className="px-4 py-2 bg-sage-900 hover:bg-sage-800 text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                <span>Cập nhật trạng thái</span>
                                            </button>

                                            {openMenuId === app.bookingId && (
                                                <div className="absolute right-0 mt-2 w-44 bg-white border border-sage-200 shadow-lg z-20">
                                                    <button
                                                        onClick={() => {
                                                            handleUpdateSpaStatus(app.bookingId, "COMPLETED");
                                                            setOpenMenuId(null);
                                                        }}
                                                        className="w-full text-left px-4 py-2 text-xs hover:bg-green-50 flex items-center gap-2"
                                                    >
                                                        <Check className="h-3.5 w-3.5 text-green-600" />
                                                        Hoàn thành
                                                    </button>

                                                    <button
                                                        onClick={() => {
                                                            handleUpdateSpaStatus(app.bookingId, "NOSHOW");
                                                            setOpenMenuId(null);
                                                        }}
                                                        className="w-full text-left px-4 py-2 text-xs hover:bg-red-50 flex items-center gap-2"
                                                    >
                                                        <XCircle className="h-3.5 w-3.5 text-red-600" />
                                                        Không đến
                                                    </button>

                                                    <button
                                                        onClick={() => {
                                                            handleUpdateSpaStatus(app.bookingId, "CANCELLED");
                                                            setOpenMenuId(null);
                                                        }}
                                                        className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 flex items-center gap-2"
                                                    >
                                                        <XCircle className="h-3.5 w-3.5 text-slate-600" />
                                                        Huỷ
                                                    </button>
                                                </div>
                                            )}
                                        </>
                                    )}

                                    {app.status === "COMPLETED" && (
                                        <span className="text-[10px] font-bold text-green-700 uppercase flex items-center space-x-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Hoàn tất</span>
                    </span>
                                    )}

                                    {app.status === "CANCELLED" && (
                                        <span className="text-[10px] font-bold text-red-700 uppercase flex items-center space-x-1">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Đã huỷ</span>
                    </span>
                                    )}

                                    {app.status === "NOSHOW" && (
                                        <span className="text-[10px] font-bold text-red-700 uppercase flex items-center space-x-1">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Khách không đến</span>
                    </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {spaAppointments.length === 0 && (
                    <p className="text-xs text-sage-400 italic text-center py-8 col-span-3">
                        Không có lịch hẹn đặt trị liệu nào hôm nay.
                    </p>
                )}
            </div>
        </div>
    );
}