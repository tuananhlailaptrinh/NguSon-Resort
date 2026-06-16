import React from "react";
import { Calendar, ChevronLeft } from "lucide-react";
import { getMinSelectableDate, getMaxSelectableDate } from "../utils/scheduleValidation";

/**
 * ScheduleDatePicker
 *
 * A clean date input scoped to the guest's stay period.
 * Past dates and out-of-stay dates are disabled via min/max attributes.
 *
 * @param {object} props
 * @param {string} props.selectedDate          - "YYYY-MM-DD"
 * @param {function} props.onSelectDate
 * @param {string} [props.checkInDate]         - "YYYY-MM-DD"
 * @param {string} [props.checkOutDate]        - "YYYY-MM-DD"
 * @param {import("../types/schedule.types").IncludedService} props.service
 * @param {function} props.onBack
 */
export default function ScheduleDatePicker({
    selectedDate,
    onSelectDate,
    checkInDate,
    checkOutDate,
    service,
    onBack,
}) {
    const minDate = getMinSelectableDate(checkInDate);
    const maxDate = getMaxSelectableDate(checkOutDate);

    const hasStayPeriod = !!(checkInDate && checkOutDate);

    const formatDisplay = (dateStr) => {
        if (!dateStr) return null;
        return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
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
                Back to services
            </button>

            {/* Selected service summary */}
            <div className="flex items-center gap-3 p-4 bg-primary-50/30 border border-primary-100">
                <Calendar className="h-5 w-5 text-primary-600 flex-shrink-0" />
                <div>
                    <p className="text-xs text-sage-500 font-light">Scheduling for</p>
                    <p className="text-sm font-semibold text-sage-900">{service?.name}</p>
                </div>
            </div>

            {/* Date picker */}
            <div className="space-y-2">
                <label className="block text-resort-label uppercase text-sage-900">
                    Choose a date
                </label>
                {hasStayPeriod && (
                    <p className="text-xs text-sage-500 font-light">
                        Choose a date during your stay&nbsp;
                        <span className="font-medium text-sage-700">
                            {formatDisplay(checkInDate)} – {formatDisplay(checkOutDate)}
                        </span>
                    </p>
                )}
                {!hasStayPeriod && (
                    <p className="text-xs text-sage-500 font-light">
                        Select any future date for your session.
                    </p>
                )}

                <input
                    type="date"
                    value={selectedDate}
                    min={minDate}
                    max={maxDate}
                    onChange={(e) => onSelectDate(e.target.value)}
                    className="w-full px-4 py-3 bg-sage-50/50 border border-primary-200/50 text-resort-input text-sage-900 focus:outline-none focus:ring-1 focus:ring-primary-400 rounded-none cursor-pointer"
                    aria-label="Select session date"
                />
            </div>

            {/* Selected date display */}
            {selectedDate && (
                <div className="p-4 border border-primary-200 bg-primary-50/20 text-sm font-medium text-sage-900">
                    <span className="text-xs text-sage-500 block mb-0.5 uppercase tracking-wider font-normal">
                        Selected date
                    </span>
                    {formatDisplay(selectedDate)}
                </div>
            )}
        </div>
    );
}
