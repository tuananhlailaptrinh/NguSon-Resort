import React from "react";
import { X, Calendar, Clock, Leaf, Loader2, User, Mail, Phone } from "lucide-react";

/**
 * ScheduleConfirmationModal
 *
 * Final confirmation before creating the appointment.
 * Displays a full summary so the guest can verify before committing.
 * Shows guest profile info (name, email, phone) populated from localStorage.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {function} props.onConfirm
 * @param {function} props.onCancel
 * @param {boolean} props.loading
 * @param {import("../types/schedule.types").IncludedService} props.service
 * @param {string} props.date           - "YYYY-MM-DD"
 * @param {import("../types/schedule.types").AvailableSlot} props.slot
 * @param {import("../types/schedule.types").BookingContext} [props.bookingContext]
 * @param {string} [props.guestName]
 * @param {string} [props.guestEmail]
 * @param {string} [props.guestPhone]
 */
export default function ScheduleConfirmationModal({
    isOpen,
    onConfirm,
    onCancel,
    loading,
    service,
    date,
    slot,
    bookingContext,
    guestName,
    guestEmail,
    guestPhone,
}) {
    if (!isOpen) return null;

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
        /* Backdrop */
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
        >
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-sage-950/40 backdrop-blur-sm"
                onClick={onCancel}
                aria-hidden="true"
            />

            {/* Modal panel */}
            <div className="relative w-full max-w-md bg-white border border-primary-100 shadow-xl overflow-hidden">
                {/* Top accent */}
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-400 via-primary-600 to-primary-400" />

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-primary-50">
                    <div className="flex items-center gap-2">
                        <Leaf className="h-4 w-4 text-primary-600" />
                        <h2
                            id="confirm-modal-title"
                            className="font-sans text-base font-semibold text-sage-950"
                        >
                            Confirm Your Session
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="text-sage-400 hover:text-sage-700 transition-colors cursor-pointer disabled:opacity-40"
                        aria-label="Cancel"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Summary */}
                <div className="px-6 py-5 space-y-3 text-sm">
                    <p className="text-xs text-sage-500 font-light leading-relaxed mb-4">
                        Please review your appointment details before confirming.
                    </p>

                    {/* Guest profile info */}
                    {(guestName || guestEmail || guestPhone) && (
                        <div className="space-y-2 pb-3 border-b border-primary-50">
                            {guestName && (
                                <div className="flex justify-between gap-4">
                                    <span className="text-sage-500 text-xs font-light flex items-center gap-1">
                                        <User className="h-3 w-3" />
                                        Guest
                                    </span>
                                    <span className="font-semibold text-sage-900 text-xs text-right">
                                        {guestName}
                                    </span>
                                </div>
                            )}
                            {guestEmail && (
                                <div className="flex justify-between gap-4">
                                    <span className="text-sage-500 text-xs font-light flex items-center gap-1">
                                        <Mail className="h-3 w-3" />
                                        Email
                                    </span>
                                    <span className="text-sage-700 text-xs text-right">{guestEmail}</span>
                                </div>
                            )}
                            {guestPhone && (
                                <div className="flex justify-between gap-4">
                                    <span className="text-sage-500 text-xs font-light flex items-center gap-1">
                                        <Phone className="h-3 w-3" />
                                        Phone
                                    </span>
                                    <span className="text-sage-700 text-xs text-right">{guestPhone}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {bookingContext?.bookingName && (
                        <div className="flex justify-between gap-4">
                            <span className="text-sage-500 text-xs font-light">Booking</span>
                            <span className="font-medium text-sage-800 text-xs text-right">
                                {bookingContext.bookingName}
                            </span>
                        </div>
                    )}

                    {bookingContext?.packageName && (
                        <div className="flex justify-between gap-4">
                            <span className="text-sage-500 text-xs font-light">Package</span>
                            <span className="font-medium text-primary-800 text-xs text-right">
                                {bookingContext.packageName}
                            </span>
                        </div>
                    )}

                    <div className="flex justify-between gap-4 pt-2 border-t border-primary-50">
                        <span className="text-sage-500 text-xs font-light">Service</span>
                        <span className="font-semibold text-sage-900 text-right text-xs">
                            {service?.name}
                        </span>
                    </div>

                    {service?.duration && (
                        <div className="flex justify-between gap-4">
                            <span className="text-sage-500 text-xs font-light flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Duration
                            </span>
                            <span className="text-sage-700 text-xs">{service.duration} minutes</span>
                        </div>
                    )}

                    <div className="flex justify-between gap-4">
                        <span className="text-sage-500 text-xs font-light flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Date
                        </span>
                        <span className="font-medium text-sage-800 text-xs text-right">
                            {formatDate(date)}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className="text-sage-500 text-xs font-light flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Time
                        </span>
                        <span className="font-mono font-semibold text-sage-950 text-sm">
                            {slot?.startTime} – {slot?.endTime}
                        </span>
                    </div>

                    {/* Package inclusion note */}
                    <div className="mt-3 p-3 bg-primary-50/40 border border-primary-100/60 text-[11px] text-primary-800 font-medium">
                        ✓ This session is included in your wellness package — no extra charge.
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 px-6 pb-6 pt-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 py-3 border border-primary-200 text-sage-700 hover:bg-primary-50 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 py-3 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-70 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Confirming…
                            </>
                        ) : (
                            "Confirm"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
