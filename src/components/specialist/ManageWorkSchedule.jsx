import { useEffect, useMemo, useState } from "react";

import axiosClient from "../../api/axiosClient";



const HOURS = Array.from({ length: 12 }, (_, i) => i + 7); // 7h -> 18h

const ROW_HEIGHT = 64;



const DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];



function parseTimeToMinutes(timeStr) {

    if (!timeStr) return 0;

    const [h, m] = timeStr.split(":").map(Number);

    return h * 60 + m;

}



function getStartOfWeek(dateStr) {

    const date = new Date(dateStr);

    const day = date.getDay(); // 0 = CN

    const diff = date.getDate() - day;

    const sunday = new Date(date.setDate(diff));

    sunday.setHours(0, 0, 0, 0);

    return sunday;

}



function formatDate(date) {

    return date.toISOString().slice(0, 10);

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

    const [workSchedules, setWorkSchedules] = useState([]);

    const [loading, setLoading] = useState(false);



    useEffect(() => {

        const loadSchedules = async () => {

            try {

                setLoading(true);

                const res = await axiosClient.get("/api/scheduling/work-me", {

                    params: { date: selectedDate },

                });

                setWorkSchedules(Array.isArray(res.data) ? res.data : []);

            } catch (error) {

                console.error("Lỗi tải lịch làm việc:", error);

                setWorkSchedules([]);

            } finally {

                setLoading(false);

            }

        };



        loadSchedules();

    }, [selectedDate]);



    const weekDates = useMemo(() => {

        const start = getStartOfWeek(selectedDate);

        return DAYS.map((_, idx) => addDays(start, idx));

    }, [selectedDate]);



    const eventsByDay = useMemo(() => {

        const grouped = {};

        weekDates.forEach((d) => (grouped[formatDate(d)] = []));

        workSchedules.forEach((item, index) => {

            const dateKey = item.workDate;

            if (!grouped[dateKey]) grouped[dateKey] = [];



            const startMin = parseTimeToMinutes(item.shiftStart);

            const endMin = parseTimeToMinutes(item.shiftEnd);

            const top = ((startMin - 7 * 60) / 60) * ROW_HEIGHT;

            const height = ((endMin - startMin) / 60) * ROW_HEIGHT;



            grouped[dateKey].push({

                ...item,

                top,

                height: Math.max(height, 48),

                color:

                    index % 3 === 0

                        ? "bg-blue-500"

                        : index % 3 === 1

                            ? "bg-emerald-500"

                            : "bg-purple-500",

            });

        });

        return grouped;

    }, [workSchedules, weekDates]);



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

                            {workSchedules.length} lịch làm việc

                        </div>

                    </div>



                    {loading ? (

                        <div className="p-10 text-center text-slate-500">Đang tải...</div>

                    ) : (

                        <div className="flex overflow-x-auto">

                            {/* cột giờ */}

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



                            {/* 7 cột ngày */}

                            <div className="grid min-w-[980px] flex-1 grid-cols-7">

                                {weekDates.map((dateObj, idx) => {

                                    const key = formatDate(dateObj);

                                    const dayEvents = eventsByDay[key] || [];



                                    return (

                                        <div key={key} className="border-r last:border-r-0">

                                            <div className="h-14 border-b bg-slate-50 px-3 py-2">

                                                <div className="text-xs text-slate-500">

                                                    {DAYS[idx]}

                                                </div>

                                                <div className="font-semibold text-slate-800">

                                                    {key}

                                                </div>

                                            </div>



                                            <div

                                                className="relative"

                                                style={{ height: HOURS.length * ROW_HEIGHT }}

                                            >

                                                {HOURS.map((hour) => (

                                                    <div

                                                        key={hour}

                                                        className="absolute left-0 right-0 border-b border-slate-200"

                                                        style={{ top:(hour - 7) * ROW_HEIGHT }}

                                                    />

                                                ))}



                                                {dayEvents.map((item) => (

                                                    <div

                                                        key={item.scheduleId}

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

                                                            Mã lịch: {item.scheduleId}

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