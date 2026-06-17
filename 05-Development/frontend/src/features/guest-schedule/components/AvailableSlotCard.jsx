import React from "react";
import { Clock, CheckCircle2 } from "lucide-react";

/**
 * AvailableSlotCard
 *
 * Renders a single available time slot returned by the availability engine (UC12).
 * Guests only see slots the backend has confirmed as available.
 *
 * @param {object} props
 * @param {import("../types/schedule.types").AvailableSlot} props.slot
 * @param {boolean} props.isSelected
 * @param {function} props.onSelect
 */
export default function AvailableSlotCard({ slot, isSelected, onSelect }) {
    return (
        <div
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            onClick={() => onSelect(slot)}
            onKeyDown={(e) => e.key === "Enter" && onSelect(slot)}
            className={[
                "relative border transition-all duration-200 p-5 flex items-center justify-between gap-4 text-left outline-none cursor-pointer",
                isSelected
                    ? "border-primary-700 ring-2 ring-primary-700/10 bg-primary-50/20"
                    : "border-primary-100 bg-white hover:border-primary-400 hover:shadow-sm",
            ].join(" ")}
        >
            {/* Time range */}
            <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-sage-950 font-mono tracking-wide">
                    {slot.startTime} – {slot.endTime}
                </span>
                <span className="flex items-center gap-1 text-xs text-sage-500 font-light">
                    <Clock className="h-3 w-3 text-sage-400" />
                    {slot.duration} minutes
                </span>
            </div>

            {/* Available indicator / selected badge */}
            <div className="flex items-center gap-2 flex-shrink-0">
                {isSelected ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary-800 bg-primary-100/60 px-2.5 py-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Selected
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary-700">
                        <span className="h-2 w-2 rounded-full bg-primary-500 inline-block" />
                        Available
                    </span>
                )}
            </div>
        </div>
    );
}
