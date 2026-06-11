import React, { useEffect } from "react";
import axios from "axios";
import {
    Users,
    Clock,
    ShieldCheck,
    Play,
    Check,
    CheckCircle2,
} from "lucide-react";

export default function ManageAppointments({
                                               spaAppointments,
                                               setSpaAppointments,
                                               therapistId,
                                           }) {
    useEffect(() => {
        console.log("props:", { spaAppointments, setSpaAppointments, therapistId });
        console.log("therapistId:", therapistId);
        if (!therapistId) return;

        axios
            .get(`http://localhost:8080/api/therapist/${therapistId}/appointments`)
            .then((res) => {
                console.log("appointments response:", res.data);
                setSpaAppointments(res.data);
            })
            .catch((err) => {
                console.error("Load appointments error:", err);
            });
    }, [therapistId, setSpaAppointments]);

    const handleUpdateSpaStatus = (bookingId, newStatus) => {
        axios
            .patch(`http://localhost:8080/api/therapist/booking/${bookingId}/status`, {
                status: newStatus === "In Progress" ? "IN_PROGRESS" : "COMPLETED",
            })
            .then((res) => {
                setSpaAppointments((prev) =>
                    prev.map((app) =>
                        app.bookingId === bookingId ? { ...app, status: res.data.status } : app
                    )
                );
            })
            .catch((err) => {
                console.error("Update status error:", err);
            });
    };

    return (
        <div className="space-y-6 animate-fade-in text-left">
            <div className="bg-white border border-sage-200/60 p-6">
                <h3 className="font-serif text-lg font-bold text-sage-950">
                    Danh Sách Ca Đặt Trị Liệu Spa Trong Ngày
                </h3>
                <p className="text-xs text-sage-500 mt-1">
                    Giám sát giờ giấc khách đến trị liệu, phân công kỹ thuật viên xoa bóp
                    bấm huyệt và thảo dược tắm.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {spaAppointments.map((app) => (
                    <div
                        key={app.bookingId ?? app.id}
                        className={`bg-white border shadow-xs p-6 flex flex-col justify-between min-h-[220px] h-auto transition-all ${
                            app.status === "IN_PROGRESS"
                                ? "border-amber-350 ring-2 ring-amber-50"
                                : app.status === "COMPLETED"
                                    ? "border-green-200 opacity-80 bg-sage-50/5"
                                    : "border-sage-200/60 hover:border-sage-800"
                        }`}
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
                                    className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                                        app.status === "CONFIRMED"
                                            ? "bg-blue-50 text-blue-800 border border-blue-150"
                                            : app.status === "IN_PROGRESS"
                                                ? "bg-amber-50 text-amber-800 border border-amber-150 animate-pulse"
                                                : "bg-green-50 text-green-800 border border-green-150"
                                    }`}
                                >
                  {app.status === "CONFIRMED"
                      ? "Chờ phục vụ"
                      : app.status === "IN_PROGRESS"
                          ? "Đang trị liệu"
                          : "Đã xong"}
                </span>
                            </div>

                            <h4 className="font-serif text-sm font-bold text-sage-950 mt-1.5">
                                {app.serviceName}
                            </h4>    <div className="space-y-1.5 text-xs text-sage-600 font-light pt-1">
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
  {app.startDateTime ? new Date(app.startDateTime).toLocaleString("vi-VN") : ""}
</span>
                            </p>
                            <p className="flex items-center">
                                <ShieldCheck className="h-3.5 w-3.5 mr-2 text-sage-500" />
                                KTV đảm nhận:{" "}
                                <span className="text-sage-700">{app.therapistName}</span>
                            </p>
                        </div>

                            {app.note && (
                                <div className="bg-amber-50/50 border-l-2 border-amber-500 text-amber-800 p-2.5 text-[10px] font-light leading-relaxed mt-2.5">
                                    Yêu cầu: {app.note}
                                </div>
                            )}
                        </div>

                        <div className="pt-4 border-t border-sage-100 flex justify-between items-center mt-4">
              <span className="text-[10px] text-sage-400 font-medium">
                Tác vụ KTV
              </span>

                            <div className="flex space-x-1">
                                {app.status === "CONFIRMED" && (
                                    <button
                                        onClick={() => handleUpdateSpaStatus(app.bookingId, "In Progress")}
                                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1"
                                    >
                                        <Play className="h-3 w-3 fill-white" />
                                        <span>Bắt đầu ca</span>
                                    </button>
                                )}

                                {app.status === "IN_PROGRESS" && (
                                    <button
                                        onClick={() => handleUpdateSpaStatus(app.bookingId, "Completed")}
                                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1"
                                    >
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Hoàn thành</span>
                                    </button>
                                )}

                                {app.status === "COMPLETED" && (
                                    <span className="text-[10px] font-bold text-green-650 uppercase flex items-center space-x-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Hoàn tất</span>
                  </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {spaAppointments.length === 0 && (
                    <p className="text-xs text-sage-400 italic text-center py-8 col-span-3">
                        Không có lịch hẹn đặt trị liệu nào hôm nay.
                    </p>
                )}
            </div>
        </div>
    );
}