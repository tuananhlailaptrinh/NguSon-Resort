import React from "react";
import { CalendarX } from "lucide-react";

/**
 * ScheduleEmptyState
 *
 * Shown when the availability engine returns no slots for the selected date.
 *
 * @param {object} props
 * @param {function} props.onChooseAnotherDate
 */
export default function ScheduleEmptyState({ onChooseAnotherDate }) {
    return (
        <div className="flex flex-col items-center justify-center py-14 gap-5 text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-50 text-primary-400">
                <CalendarX className="h-7 w-7" />
            </div>

            <div className="space-y-1.5 max-w-xs">
                <p className="text-sm font-semibold text-sage-800">
                    No available sessions on this date.
                </p>
                <p className="text-xs text-sage-500 font-light leading-relaxed">
                    All time slots for this day are fully booked. Please try a different date.
                </p>
            </div>

            <button
                type="button"
                onClick={onChooseAnotherDate}
                className="mt-1 px-6 py-2.5 border border-primary-700 text-primary-800 text-xs font-bold uppercase tracking-wider hover:bg-primary-50 transition-colors cursor-pointer"
            >
                Choose another date
            </button>
        </div>
    );
}
