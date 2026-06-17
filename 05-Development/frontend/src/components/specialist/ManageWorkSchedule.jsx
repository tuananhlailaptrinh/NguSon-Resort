import { useEffect, useMemo, useState } from "react";
import axiosClient from "../../services/axiosClient";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 7); // 7h -> 18h
const ROW_HEIGHT = 64;
const DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function formatDate(date) {
    return date.toISOString().slice(0, 10);
}

function getStartOfWeek(dateStr) {
    const date = new Date(dateStr);
    const day = date.getDay();
    const diff = date.getDate() - day;
    const sunday = new Date(date.setDate(diff));
    sunday.setHours(0, 0, 0, 0);
    return sunday;
}

function addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
}

export default function ManageWorkSchedule() {
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().slice(0, 10)
    );
    const [calendarEvents, setCalendarEvents] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadEvents = async () => {
            try {
                setLoading(true);
                const res = await axiosClient.get("/google-calendar/events", {
                    params: { date: selectedDate },
                });
                setCalendarEvents(Array.isArray(res.data) ? res.data : []);
            } catch (error) {
                console.error("Lỗi tải calendar events:", error);
                setCalendarEvents([]);
            } finally {
                setLoading(false);
            }
        };

        loadEvents();
    }, [selectedDate]);

    const weekDates = useMemo(() => {
        const start = getStartOfWeek(selectedDate);
        return DAYS.map((_, idx) => addDays(start, idx));
    }, [selectedDate]);

    const eventsByDay = useMemo(() => {
        const grouped = {};
        weekDates.forEach((d) => (grouped[formatDate(d)] = []));

        calendarEvents.forEach((item, index) => {
            const startDate = new Date(item.start);
            const endDate = new Date(item.end);
            const dateKey = formatDate(startDate);

            if (!grouped[dateKey]) grouped[dateKey] = [];

            const startMin = startDate.getHours() * 60 + startDate.getMinutes();
            const endMin = endDate.getHours() * 60 + endDate.getMinutes();

            const top = ((startMin - 7 * 60) / 60) * ROW_HEIGHT;
            const height = ((endMin - startMin) / 60) * ROW_HEIGHT;

            grouped[dateKey].push({
                ...item,
                top,
                height: Math.max(height, 48),
                staffName: item.summary,
                shiftStart: item.start.slice(11, 16),
                shiftEnd: item.end.slice(11, 16),
                color:
                    index % 3 === 0
                        ? "bg-blue-500"
                        : index % 3 === 1
                            ? "bg-emerald-500"
                            : "bg-purple-500",
            });
        });

        return grouped;
    }, [calendarEvents, weekDates]);

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-6">
            <div className="mx-auto max-w-7xl">
                <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">
                            Spa: Lịch làm việc của nhân viên
                        </h1>
                        <p className="text-slate-500 mt-1">Giao diện lịch theo tuần</p>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 shadow-sm">
                        <label className="font-medium text-slate-700">Chọn ngày:</label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-400"
                        />
                    </div>
                </div>

                <div className="overflow-hidden rounded-3xl border bg-white shadow-sm">
                    <div className="border-b bg-slate-100 px-4 py-3 flex items-center justify-between">
                        <div className="font-semibold text-slate-700">
                            Tuần: {formatDate(weekDates[0])} → {formatDate(weekDates[6])}
                        </div>
                        <div className="text-sm text-slate-500">
                            {calendarEvents.length} lịch Google Calendar
                        </div>
                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-slate-500">Đang tải...</div>
                    ) : (
                        <div className="flex overflow-x-auto">
                            <div className="w-20 shrink-0 border-r bg-slate-50">
                                <div className="h-14 border-b"></div>
                                {HOURS.map((hour) => (
                                    <div
                                        key={hour}
                                        className="h-16 border-b pr-2 text-right text-xs text-slate-500"
                                        style={{ height: ROW_HEIGHT }}
                                    >
                                        {String(hour).padStart(2, "0")}:00
                                    </div>
                                ))}
                            </div>

                            <div className="grid min-w-[980px] flex-1 grid-cols-7">
                                {weekDates.map((dateObj, idx) => {
                                    const key = formatDate(dateObj);
                                    const dayEvents = eventsByDay[key] || [];

                                    return (
                                        <div key={key} className="border-r last:border-r-0">
                                            <div className="h-14 border-b bg-slate-50 px-3 py-2">
                                                <div className="text-xs text-slate-500">{DAYS[idx]}</div>
                                                <div className="font-semibold text-slate-800">{key}</div>
                                            </div>  <div
                                            className="relative"
                                            style={{ height: HOURS.length * ROW_HEIGHT }}
                                        >
                                            {HOURS.map((hour) => (
                                                <div
                                                    key={hour}
                                                    className="absolute left-0 right-0 border-b border-slate-200"
                                                    style={{ top: (hour - 7) * ROW_HEIGHT }}
                                                />
                                            ))}

                                            {dayEvents.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className={`absolute left-2 right-2 rounded-2xl px-3 py-2 text-white shadow-md ${item.color}`}
                                                    style={{
                                                        top: item.top + 2,
                                                        height: item.height - 4,
                                                    }}
                                                >
                                                    <div className="font-semibold leading-tight">
                                                        {item.staffName}
                                                    </div>
                                                    <div className="text-xs opacity-90 mt-1">
                                                        {item.shiftStart} - {item.shiftEnd}
                                                    </div>
                                                    <div className="text-[11px] opacity-80 mt-1">
                                                        ID: {item.id}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}