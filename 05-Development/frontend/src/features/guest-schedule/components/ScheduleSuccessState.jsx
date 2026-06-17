import React from "react";
import { CheckCircle2, Calendar, Clock, Leaf } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * ScheduleSuccessState
 *
 * Shown after a session is successfully scheduled.
 * Displays appointment summary with clear next-action CTAs.
 *
 * @param {object} props
 * @param {import("../types/schedule.types").AppointmentResult} props.appointment
 * @param {function} props.onBackToBooking
 */
export default function ScheduleSuccessState({ appointment, onBackToBooking }) {
    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    return (
        <div className="bg-white border border-primary-100 shadow-sm relative overflow-hidden">
            {/* Top accent bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />

            <div className="p-8 sm:p-10 flex flex-col items-center text-center gap-6">
                {/* Icon */}
                <div className="flex items-center justify-center h-20 w-20 rounded-full bg-primary-50 text-primary-700">
                    <CheckCircle2 className="h-10 w-10" />
                </div>

                {/* Headline */}
                <div className="space-y-2">
                    <h2 className="font-sans text-2xl font-semibold text-sage-950">
                        Session Scheduled Successfully
                    </h2>
                    <p className="text-sm text-sage-500 font-light max-w-sm mx-auto leading-relaxed">
                        Your appointment has been confirmed. Our team will prepare everything for your arrival.
                    </p>
                </div>

                {/* Appointment card */}
                <div className="w-full max-w-sm border border-primary-100 bg-primary-50/20 text-left">
                    {/* Appointment ID header */}
                    <div className="flex items-center justify-between px-5 py-3 border-b border-primary-100 bg-primary-50/40">
                        <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-sage-400">
                            <Leaf className="h-3 w-3 text-primary-500" />
                            Appointment Details
                        </span>
                        {appointment?.appointmentId && (
                            <span className="font-mono text-[10px] font-bold text-primary-800">
                                #{appointment.appointmentId}
                            </span>
                        )}
                    </div>

                    <div className="px-5 py-4 space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                            <span className="text-sage-500 font-light text-xs">Service</span>
                            <span className="font-semibold text-sage-900 text-right">
                                {appointment?.serviceName}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-sage-500 font-light text-xs flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Date
                            </span>
                            <span className="font-medium text-sage-800 text-right text-xs">
                                {formatDate(appointment?.date)}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-sage-500 font-light text-xs flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Time
                            </span>
                            <span className="font-mono font-semibold text-sage-900">
                                {appointment?.startTime} – {appointment?.endTime}
                            </span>
                        </div>

                        {appointment?.bookingName && (
                            <div className="flex justify-between gap-4 pt-2 border-t border-primary-50">
                                <span className="text-sage-500 font-light text-xs">Booking</span>
                                <span className="font-medium text-sage-800 text-right text-xs">
                                    {appointment.bookingName}
                                </span>
                            </div>
                        )}

                        {appointment?.packageName && (
                            <div className="flex justify-between gap-4">
                                <span className="text-sage-500 font-light text-xs">Package</span>
                                <span className="font-medium text-primary-800 text-right text-xs">
                                    {appointment.packageName}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
                    <Link
                        to="/dat-lich"
                        className="flex-1 text-center py-3 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                        View My Schedule
                    </Link>
                    <button
                        type="button"
                        onClick={onBackToBooking}
                        className="flex-1 py-3 border border-primary-200 text-sage-700 hover:bg-primary-50 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                        Back to Booking
                    </button>
                </div>
            </div>
        </div>
    );
}
