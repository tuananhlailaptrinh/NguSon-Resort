package fu.se.smms.service;

public interface EmailService {
    /**
     * Sends an HTML OTP email to the specified recipient.
     * @param toEmail recipient's email address
     * @param otpCode the 6-digit OTP code to include in the email
     */
    void sendOtpEmail(String toEmail, String otpCode);

    /**
     * Sends an HTML OTP email to the specified recipient with customized registration/recovery copy.
     * @param toEmail recipient's email address
     * @param otpCode the 6-digit OTP code to include in the email
     * @param isForgotPassword true if for password reset, false if for registration/activation
     */
    void sendOtpEmail(String toEmail, String otpCode, boolean isForgotPassword);

    /**
     * Sends an HTML email reminder for an upcoming spa session.
     * @param toEmail recipient's email address
     * @param guestName name of the guest
     * @param serviceName name of the booked spa service
     * @param startDatetime the scheduled start date and time
     */
    void sendSpaReminderEmail(String toEmail, String guestName, String serviceName, java.time.LocalDateTime startDatetime);

    /**
     * Sends an HTML email confirmation for a successfully scheduled spa session.
     * @param toEmail recipient's email address
     * @param guestName name of the guest
     * @param serviceName name of the booked spa service
     * @param startDatetime the scheduled start date and time
     * @param therapistName name of the assigned spa therapist
     * @param roomName name of the treatment room
     * @param isPackageIncluded true if the session is included in a retreat package (price is zero)
     * @param price the price of the booking if not included in package
     */
    void sendSpaBookingConfirmationEmail(String toEmail, String guestName, String serviceName, java.time.LocalDateTime startDatetime, String therapistName, String roomName, boolean isPackageIncluded, java.math.BigDecimal price);

    /**
     * Sends an HTML email confirmation for a successfully deposited room booking.
     * @param toEmail recipient's email address
     * @param guestName name of the guest
     * @param bookingId ID of the room booking
     * @param checkInDate scheduled check-in date/time
     * @param checkOutDate scheduled check-out date/time
     * @param roomDetails details of the booked room(s)
     * @param totalAmount total final invoice amount
     * @param depositAmount deposit paid
     * @param amountDue remaining balance due at check-in/checkout
     */
    void sendRoomBookingConfirmationEmail(
        String toEmail,
        String guestName,
        Integer bookingId,
        java.time.LocalDateTime checkInDate,
        java.time.LocalDateTime checkOutDate,
        String roomDetails,
        java.math.BigDecimal totalAmount,
        java.math.BigDecimal depositAmount,
        java.math.BigDecimal amountDue
    );

    /**
     * Sends an HTML invoice (receipt) email after a payment is completed successfully.
     * Used when an invoice transitions to PAID (full check-out payment) so the guest
     * automatically receives their itemized invoice by email.
     *
     * @param toEmail recipient's email address
     * @param invoice the fully-populated invoice details to render in the email
     */
    void sendInvoiceEmail(String toEmail, fu.se.smms.dto.InvoiceDTO invoice);

    /**
     * Sends an HTML shift roster notification email to an employee.
     *
     * @param toEmail recipient's email address
     * @param employeeName name of the employee
     * @param date shift date (YYYY-MM-DD)
     * @param shiftTime shift name/hours
     * @param role employee's role
     * @param department employee's department
     */
    void sendShiftRosterNotificationEmail(String toEmail, String employeeName, String date, String shiftTime, String role, String department);

    /**
     * Sends a consolidated HTML weekly shift roster email to an employee.
     *
     * @param toEmail recipient's email address
     * @param employeeName name of the employee
     * @param startDate publication start date
     * @param endDate publication end date
     * @param shifts list of shifts scheduled for this employee
     */
    void sendWeeklyShiftRosterEmail(String toEmail, String employeeName, String startDate, String endDate, java.util.List<fu.se.smms.entity.Shift> shifts);

    /**
     * Sends an HTML shift swap confirmation/update email to employee.
     *
     * @param toEmail recipient's email address
     * @param senderName name of the swap requester
     * @param receiverName name of the target colleague
     * @param date shift date
     * @param shiftTime shift name/hours
     * @param status swap status (Approved, Rejected)
     */
    void sendSwapNotificationEmail(String toEmail, String senderName, String receiverName, String date, String shiftTime, String status);

    /**
     * Sends an HTML refund confirmation email to guest after receptionist/admin approves refund.
     */
    void sendRefundConfirmationEmail(String toEmail, String guestName, Integer invoiceId, Integer bookingId, java.math.BigDecimal refundAmount);
}
