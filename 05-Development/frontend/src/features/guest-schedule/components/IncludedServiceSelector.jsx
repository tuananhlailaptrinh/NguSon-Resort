import React from "react";
import { Loader2, AlertCircle, Leaf } from "lucide-react";
import IncludedServiceCard from "./IncludedServiceCard";

/**
 * IncludedServiceSelector
 *
 * Renders the full list of services included in the guest's package.
 * Handles loading, error, and empty states.
 *
 * @param {object} props
 * @param {import("../types/schedule.types").IncludedService[]} props.services
 * @param {boolean} props.loading
 * @param {string|null} props.error
 * @param {import("../types/schedule.types").IncludedService|null} props.selectedService
 * @param {function} props.onSelectService
 */
export default function IncludedServiceSelector({
    services,
    loading,
    error,
    selectedService,
    onSelectService,
}) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-sage-500">
                <Loader2 className="h-7 w-7 animate-spin text-primary-600" />
                <span className="text-sm font-light">Loading your included services…</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-start gap-3 p-5 bg-red-50 border border-red-100 text-red-700 text-sm">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
            </div>
        );
    }

    if (!services || services.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-sage-400">
                <Leaf className="h-8 w-8 text-primary-300" />
                <p className="text-sm font-light text-center max-w-xs">
                    No services are included in your current package.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <p className="text-xs text-sage-500 font-light leading-relaxed">
                Select one of the sessions included in your wellness package to proceed.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((service) => (
                    <IncludedServiceCard
                        key={service.serviceId}
                        service={service}
                        isSelected={selectedService?.serviceId === service.serviceId}
                        onSelect={onSelectService}
                    />
                ))}
            </div>
        </div>
    );
}
