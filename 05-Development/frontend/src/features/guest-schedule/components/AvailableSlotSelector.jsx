import React from "react";
import { Loader2, AlertCircle, ChevronLeft } from "lucide-react";
import AvailableSlotCard from "./AvailableSlotCard";
import ScheduleEmptyState from "./ScheduleEmptyState";

/**
 * AvailableSlotSelector
 *
 * Renders all available slots returned by the availability engine (UC12).
 * Guests only see pre-validated available slots — no conflict handling needed.
 *
 * @param {object} props
 * @param {import("../types/schedule.types").AvailableSlot[]} props.slots
 * @param {boolean} props.loading
 * @param {string|null} props.error
 * @param {import("../types/schedule.types").AvailableSlot|null} props.selectedSlot
 * @param {function} props.onSelectSlot
 * @param {function} props.onChooseAnotherDate
 * @param {function} props.onBack
 * @param {import("../types/schedule.types").IncludedService} props.service
 * @param {string} props.date - "YYYY-MM-DD"
 */
export default function AvailableSlotSelector({
    slots,
    loading,
    error,
    selectedSlot,
    onSelectSlot,
    onChooseAnotherDate,
    onBack,
    service,
    date,
}) {
    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
        });
    };

    return (
        <div className="space-y-6">
            {/* Back link */}
            <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 text-xs text-sage-500 hover:text-primary-800 transition-colors cursor-pointer"
            >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back to date selection
            </button>

            {/* Context summary */}
            <div className="p-4 bg-primary-50/30 border border-primary-100 space-y-1">
                <p className="text-xs text-sage-500 font-light">Available slots for</p>
                <p className="text-sm font-semibold text-sage-900">{service?.name}</p>
                <p className="text-xs text-sage-600 font-medium">{formatDate(date)}</p>
            </div>

            {/* Slot list */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-sage-500">
                    <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
                    <span className="text-sm font-light">Checking availability…</span>
                </div>
            ) : error ? (
                <div className="flex items-start gap-3 p-5 bg-red-50 border border-red-100 text-red-700 text-sm">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            ) : !slots || slots.length === 0 ? (
                <ScheduleEmptyState onChooseAnotherDate={onChooseAnotherDate} />
            ) : (
                <div className="space-y-3">
                    <p className="text-xs text-sage-500 font-light">
                        {slots.length} slot{slots.length !== 1 ? "s" : ""} available — select one to continue.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {slots.map((slot) => (
                            <AvailableSlotCard
                                key={slot.slotId}
                                slot={slot}
                                isSelected={selectedSlot?.slotId === slot.slotId}
                                onSelect={onSelectSlot}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
