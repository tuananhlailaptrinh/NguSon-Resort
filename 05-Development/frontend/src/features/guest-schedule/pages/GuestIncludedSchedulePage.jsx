import React from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Leaf, User, Mail, Phone } from "lucide-react";
import { SCHEDULE_STEPS } from "../types/schedule.types";
import { useScheduleIncludedService } from "../hooks/useScheduleIncludedService";
import IncludedServiceSelector from "../components/IncludedServiceSelector";
import ScheduleDatePicker from "../components/ScheduleDatePicker";
import AvailableSlotSelector from "../components/AvailableSlotSelector";
import ScheduleConfirmationModal from "../components/ScheduleConfirmationModal";
import ScheduleSuccessState from "../components/ScheduleSuccessState";

/**
 * GuestIncludedSchedulePage
 *
 * Layout-only orchestrator for UC11.
 * All business logic lives in useScheduleIncludedService().
 * All UI rendering is delegated to focused child components.
 *
 * Route: /guest/bookings/:bookingId/schedule
 *
 * bookingContext can be passed via router location.state or URL params.
 * Guest profile info is read from localStorage (set at login/register).
 */
export default function GuestIncludedSchedulePage() {
    const { bookingId: bookingIdParam } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    // Booking context may come from router state (e.g. from My Bookings page)
    const bookingContext = location.state?.bookingContext || {};
    const resolvedBookingId = Number(bookingIdParam) || bookingContext.bookingId;

    // Guest profile — populated from localStorage set during register/login
    const guestName = localStorage.getItem("userName") || "";
    const guestEmail = localStorage.getItem("userEmail") || "";
    const guestPhone = localStorage.getItem("userPhone") || "";

    const {
        currentStep,
        includedServices,
        loadingServices,
        servicesError,
        selectedService,
        selectedDate,
        availableSlots,
        loadingSlots,
        slotsError,
        selectedSlot,
        showConfirmModal,
        schedulingLoading,
        errorMessage,
        successAppointment,
        handleSelectService,
        handleSelectDate,
        handleSelectSlot,
        handleOpenConfirmModal,
        handleCloseConfirmModal,
        handleConfirmSchedule,
        handleGoBackToService,
        handleGoBackToDate,
        handleReset,
    } = useScheduleIncludedService(resolvedBookingId, bookingContext);

    const handleBackToBooking = () => {
        if (location.state?.returnPath) {
            navigate(location.state.returnPath);
        } else {
            navigate("/dat-lich");
        }
    };

    // Step labels for the progress indicator
    const steps = [
        { key: SCHEDULE_STEPS.SELECT_SERVICE, label: "Service" },
        { key: SCHEDULE_STEPS.SELECT_DATE, label: "Date" },
        { key: SCHEDULE_STEPS.SELECT_SLOT, label: "Time Slot" },
        { key: SCHEDULE_STEPS.SUCCESS, label: "Confirmed" },
    ];

    const stepIndex = steps.findIndex((s) => s.key === currentStep);
    const displayIndex = currentStep === SCHEDULE_STEPS.SUCCESS ? 3 : Math.max(stepIndex, 0);

    const hasGuestInfo = guestName || guestEmail || guestPhone;

    return (
        <div className="bg-[#fafbfa] min-h-screen pt-28 pb-20">
            <div className="max-w-2xl mx-auto px-4 sm:px-6">

                {/* Page header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 text-primary-600 mb-4">
                        <Leaf className="h-5 w-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary-700">
                            Wellness Package
                        </span>
                    </div>
                    <h1 className="font-sans text-2xl sm:text-3xl font-semibold text-sage-950 mb-2">
                        Schedule Your Session
                    </h1>
                    <p className="text-sm text-sage-500 font-light max-w-md mx-auto leading-relaxed">
                        {bookingContext.packageName
                            ? `${bookingContext.packageName} — included sessions`
                            : "Book a session included in your wellness package."}
                    </p>
                </div>

                {/* Guest info strip — shown when user is logged in */}
                {hasGuestInfo && currentStep !== SCHEDULE_STEPS.SUCCESS && (
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5 mb-8 bg-primary-50/40 border border-primary-100 text-xs text-sage-600">
                        {guestName && (
                            <span className="flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5 text-primary-500 flex-shrink-0" />
                                <span className="font-medium text-sage-800">{guestName}</span>
                            </span>
                        )}
                        {guestEmail && (
                            <span className="flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5 text-primary-500 flex-shrink-0" />
                                <span>{guestEmail}</span>
                            </span>
                        )}
                        {guestPhone && (
                            <span className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-primary-500 flex-shrink-0" />
                                <span>{guestPhone}</span>
                            </span>
                        )}
                    </div>
                )}

                {/* Progress stepper */}
                {currentStep !== SCHEDULE_STEPS.SUCCESS && (
                    <div className="flex items-center justify-center mb-10 gap-0">
                        {steps.slice(0, 3).map((step, i) => {
                            const isCompleted = i < displayIndex;
                            const isCurrent = i === displayIndex;
                            return (
                                <React.Fragment key={step.key}>
                                    <div className="flex flex-col items-center gap-1.5">
                                        <div
                                            className={[
                                                "h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all",
                                                isCompleted
                                                    ? "bg-primary-700 text-white"
                                                    : isCurrent
                                                        ? "bg-primary-800 text-white ring-2 ring-primary-300"
                                                        : "bg-primary-100 text-sage-500",
                                            ].join(" ")}
                                        >
                                            {isCompleted ? "✓" : i + 1}
                                        </div>
                                        <span
                                            className={[
                                                "text-[10px] font-medium uppercase tracking-wider",
                                                isCurrent ? "text-primary-800" : "text-sage-400",
                                            ].join(" ")}
                                        >
                                            {step.label}
                                        </span>
                                    </div>
                                    {i < 2 && (
                                        <div
                                            className={[
                                                "h-px w-12 sm:w-16 mb-4 mx-1 transition-all",
                                                i < displayIndex ? "bg-primary-600" : "bg-primary-100",
                                            ].join(" ")}
                                        />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                )}

                {/* Global error banner */}
                {errorMessage && currentStep !== SCHEDULE_STEPS.SUCCESS && (
                    <div className="flex items-start gap-3 p-4 mb-6 bg-red-50 border border-red-100 text-red-700 text-sm">
                        <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                {/* Main content panel */}
                <div className="bg-white border border-primary-100 shadow-sm p-6 sm:p-8">

                    {/* STEP: SUCCESS */}
                    {currentStep === SCHEDULE_STEPS.SUCCESS && (
                        <ScheduleSuccessState
                            appointment={successAppointment}
                            onBackToBooking={handleBackToBooking}
                        />
                    )}

                    {/* STEP: SELECT SERVICE */}
                    {currentStep === SCHEDULE_STEPS.SELECT_SERVICE && (
                        <>
                            <div className="border-b border-primary-50 pb-4 mb-6">
                                <h2 className="text-resort-section text-sage-950 text-xl">
                                    Select a Service
                                </h2>
                                <p className="text-resort-desc mt-1">
                                    Choose a session included in your package.
                                </p>
                            </div>
                            <IncludedServiceSelector
                                services={includedServices}
                                loading={loadingServices}
                                error={servicesError}
                                selectedService={selectedService}
                                onSelectService={handleSelectService}
                            />
                        </>
                    )}

                    {/* STEP: SELECT DATE */}
                    {currentStep === SCHEDULE_STEPS.SELECT_DATE && (
                        <>
                            <div className="border-b border-primary-50 pb-4 mb-6">
                                <h2 className="text-resort-section text-sage-950 text-xl">
                                    Choose a Date
                                </h2>
                                <p className="text-resort-desc mt-1">
                                    Pick a date within your stay period.
                                </p>
                            </div>
                            <ScheduleDatePicker
                                selectedDate={selectedDate}
                                onSelectDate={handleSelectDate}
                                checkInDate={bookingContext.checkInDate}
                                checkOutDate={bookingContext.checkOutDate}
                                service={selectedService}
                                onBack={handleGoBackToService}
                            />
                        </>
                    )}

                    {/* STEP: SELECT SLOT */}
                    {currentStep === SCHEDULE_STEPS.SELECT_SLOT && (
                        <>
                            <div className="border-b border-primary-50 pb-4 mb-6">
                                <h2 className="text-resort-section text-sage-950 text-xl">
                                    Select a Time Slot
                                </h2>
                                <p className="text-resort-desc mt-1">
                                    All slots shown are confirmed available.
                                </p>
                            </div>
                            <AvailableSlotSelector
                                slots={availableSlots}
                                loading={loadingSlots}
                                error={slotsError}
                                selectedSlot={selectedSlot}
                                onSelectSlot={handleSelectSlot}
                                onChooseAnotherDate={handleGoBackToDate}
                                onBack={handleGoBackToDate}
                                service={selectedService}
                                date={selectedDate}
                            />

                            {/* Confirm CTA */}
                            {selectedSlot && (
                                <div className="mt-6 pt-5 border-t border-primary-50 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleOpenConfirmModal}
                                        className="px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white text-resort-button tracking-widest uppercase transition-all duration-300 cursor-pointer"
                                    >
                                        Review &amp; Confirm
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Confirmation modal — rendered outside panel for correct z-index */}
            <ScheduleConfirmationModal
                isOpen={showConfirmModal}
                onConfirm={handleConfirmSchedule}
                onCancel={handleCloseConfirmModal}
                loading={schedulingLoading}
                service={selectedService}
                date={selectedDate}
                slot={selectedSlot}
                bookingContext={bookingContext}
                guestName={guestName}
                guestEmail={guestEmail}
                guestPhone={guestPhone}
            />
        </div>
    );
}
