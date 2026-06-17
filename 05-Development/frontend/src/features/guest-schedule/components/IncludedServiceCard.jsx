import React from "react";
import { Clock, CheckCircle2, Ban } from "lucide-react";

/**
 * IncludedServiceCard
 *
 * Displays a single service included in the guest's package.
 * Disabled state when remainingSessions === 0.
 *
 * @param {object} props
 * @param {import("../types/schedule.types").IncludedService} props.service
 * @param {boolean} props.isSelected
 * @param {function} props.onSelect
 */
export default function IncludedServiceCard({ service, isSelected, onSelect }) {
    const isDisabled = service.remainingSessions <= 0;

    const handleClick = () => {
        if (!isDisabled) onSelect(service);
    };

    const categoryLabel = service.category || "Wellness";

    return (
        <div
            role="button"
            tabIndex={isDisabled ? -1 : 0}
            aria-disabled={isDisabled}
            aria-pressed={isSelected}
            onClick={handleClick}
            onKeyDown={(e) => e.key === "Enter" && handleClick()}
            className={[
                "relative border transition-all duration-250 p-6 flex flex-col gap-3 text-left outline-none",
                isDisabled
                    ? "border-primary-100 bg-sage-50/40 opacity-60 cursor-not-allowed"
                    : isSelected
                        ? "border-primary-700 ring-2 ring-primary-700/10 bg-primary-50/20 cursor-pointer"
                        : "border-primary-100 bg-white hover:border-primary-400 hover:shadow-sm cursor-pointer",
            ].join(" ")}
        >
            {/* Selected badge */}
            {isSelected && (
                <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary-800 bg-primary-100/60 px-2 py-0.5">
                    <CheckCircle2 className="h-3 w-3" />
                    Selected
                </span>
            )}

            {/* Category tag */}
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary-700 bg-primary-100/50 px-2 py-0.5 self-start">
                {categoryLabel}
            </span>

            {/* Service name */}
            <h3 className="font-sans text-base font-semibold text-sage-950 leading-snug">
                {service.name}
            </h3>

            {/* Description */}
            {service.description && (
                <p className="text-xs text-sage-500 font-light leading-relaxed">
                    {service.description}
                </p>
            )}

            {/* Footer row */}
            <div className="flex items-center justify-between pt-1 mt-auto border-t border-primary-50">
                <span className="flex items-center gap-1.5 text-xs text-sage-600 font-medium">
                    <Clock className="h-3.5 w-3.5 text-sage-400" />
                    {service.duration} minutes
                </span>

                {isDisabled ? (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-sage-400">
                        <Ban className="h-3.5 w-3.5" />
                        No remaining sessions
                    </span>
                ) : (
                    <span className="text-[11px] font-semibold text-primary-800">
                        {service.remainingSessions}
                        {service.totalSessions ? `/${service.totalSessions}` : ""} sessions remaining
                    </span>
                )}
            </div>
        </div>
    );
}
