import { useState, useEffect, useCallback } from "react";
import { SCHEDULE_STEPS } from "../types/schedule.types";
import {
    getIncludedServices,
    getAvailableSlots,
    createIncludedAppointment,
} from "../services/guestScheduleApi";
import {
    validateServiceSelection,
    validateDateSelection,
    validateSlotSelection,
} from "../utils/scheduleValidation";

/**
 * UC11 - useScheduleIncludedService
 *
 * Manages all state and business logic for the guest session scheduling flow.
 * Components consume this hook and render pure UI based on returned values.
 *
 * @param {number} bookingId - The guest's booking ID
 * @param {object} [bookingContext] - Optional booking metadata (name, package, dates)
 */
export function useScheduleIncludedService(bookingId, bookingContext = {}) {
    // ── Current wizard step ─────────────────────────────────────────────────
    const [currentStep, setCurrentStep] = useState(SCHEDULE_STEPS.SELECT_SERVICE);

    // ── Included services list ──────────────────────────────────────────────
    const [includedServices, setIncludedServices] = useState([]);
    const [loadingServices, setLoadingServices] = useState(false);
    const [servicesError, setServicesError] = useState(null);

    // ── Step selections ─────────────────────────────────────────────────────
    const [selectedService, setSelectedService] = useState(null);
    const [selectedDate, setSelectedDate] = useState("");

    // ── Available slots ─────────────────────────────────────────────────────
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [slotsError, setSlotsError] = useState(null);

    // ── Selected slot ───────────────────────────────────────────────────────
    const [selectedSlot, setSelectedSlot] = useState(null);

    // ── Confirmation modal ──────────────────────────────────────────────────
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    // ── Scheduling submission ───────────────────────────────────────────────
    const [schedulingLoading, setSchedulingLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [successAppointment, setSuccessAppointment] = useState(null);

    // ── Load included services on mount ────────────────────────────────────
    useEffect(() => {
        if (!bookingId) return;

        setLoadingServices(true);
        setServicesError(null);

        getIncludedServices(bookingId)
            .then((res) => {
                setIncludedServices(res.data || []);
            })
            .catch((err) => {
                const msg =
                    err.response?.data?.message ||
                    err.response?.data ||
                    "Failed to load included services. Please try again.";
                setServicesError(msg);
            })
            .finally(() => setLoadingServices(false));
    }, [bookingId]);

    // ── Fetch available slots whenever service + date are both set ──────────
    useEffect(() => {
        if (!selectedService || !selectedDate) return;

        setLoadingSlots(true);
        setSlotsError(null);
        setAvailableSlots([]);
        setSelectedSlot(null);

        getAvailableSlots(selectedService.serviceId, bookingId, selectedDate)
            .then((res) => {
                setAvailableSlots(res.data || []);
            })
            .catch((err) => {
                const msg =
                    err.response?.data?.message ||
                    err.response?.data ||
                    "Failed to load available slots. Please try again.";
                setSlotsError(msg);
            })
            .finally(() => setLoadingSlots(false));
    }, [selectedService, selectedDate, bookingId]);

    // ── Handlers ────────────────────────────────────────────────────────────

    const handleSelectService = useCallback(
        (service) => {
            const check = validateServiceSelection(service);
            if (!check.valid) return;

            setSelectedService(service);
            setSelectedDate("");
            setAvailableSlots([]);
            setSelectedSlot(null);
            setErrorMessage(null);
            setCurrentStep(SCHEDULE_STEPS.SELECT_DATE);
        },
        []
    );

    const handleSelectDate = useCallback(
        (date) => {
            const check = validateDateSelection(
                date,
                bookingContext.checkInDate,
                bookingContext.checkOutDate
            );
            if (!check.valid) {
                setErrorMessage(check.message);
                return;
            }

            setSelectedDate(date);
            setSelectedSlot(null);
            setErrorMessage(null);
            setCurrentStep(SCHEDULE_STEPS.SELECT_SLOT);
        },
        [bookingContext.checkInDate, bookingContext.checkOutDate]
    );

    const handleSelectSlot = useCallback((slot) => {
        const check = validateSlotSelection(slot);
        if (!check.valid) return;

        setSelectedSlot(slot);
        setErrorMessage(null);
    }, []);

    const handleOpenConfirmModal = useCallback(() => {
        if (!selectedSlot) {
            setErrorMessage("Please select a time slot before confirming.");
            return;
        }
        setShowConfirmModal(true);
    }, [selectedSlot]);

    const handleCloseConfirmModal = useCallback(() => {
        setShowConfirmModal(false);
    }, []);

    const handleConfirmSchedule = useCallback(() => {
        if (!selectedService || !selectedDate || !selectedSlot) return;

        setSchedulingLoading(true);
        setErrorMessage(null);

        const payload = {
            bookingId,
            serviceId: selectedService.serviceId,
            date: selectedDate,
            slotId: selectedSlot.slotId,
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
        };

        createIncludedAppointment(payload)
            .then((res) => {
                setSuccessAppointment(res.data);
                setShowConfirmModal(false);
                setCurrentStep(SCHEDULE_STEPS.SUCCESS);
            })
            .catch((err) => {
                const msg =
                    err.response?.data?.message ||
                    err.response?.data ||
                    "Scheduling failed. Please try again.";
                setErrorMessage(msg);
                setShowConfirmModal(false);
            })
            .finally(() => setSchedulingLoading(false));
    }, [bookingId, selectedService, selectedDate, selectedSlot]);

    const handleReset = useCallback(() => {
        setCurrentStep(SCHEDULE_STEPS.SELECT_SERVICE);
        setSelectedService(null);
        setSelectedDate("");
        setAvailableSlots([]);
        setSelectedSlot(null);
        setShowConfirmModal(false);
        setErrorMessage(null);
        setSuccessAppointment(null);
    }, []);

    const handleGoBackToService = useCallback(() => {
        setCurrentStep(SCHEDULE_STEPS.SELECT_SERVICE);
        setSelectedService(null);
        setSelectedDate("");
        setAvailableSlots([]);
        setSelectedSlot(null);
        setErrorMessage(null);
    }, []);

    const handleGoBackToDate = useCallback(() => {
        setCurrentStep(SCHEDULE_STEPS.SELECT_DATE);
        setSelectedDate("");
        setAvailableSlots([]);
        setSelectedSlot(null);
        setErrorMessage(null);
    }, []);

    return {
        // State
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

        // Handlers
        handleSelectService,
        handleSelectDate,
        handleSelectSlot,
        handleOpenConfirmModal,
        handleCloseConfirmModal,
        handleConfirmSchedule,
        handleReset,
        handleGoBackToService,
        handleGoBackToDate,
    };
}
