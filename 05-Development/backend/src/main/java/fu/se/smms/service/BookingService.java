package fu.se.smms.service;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.entity.Booking;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public interface BookingService {
    BookingResponseDTO createBooking(BookingRequestDTO request, String userEmail);

    /**
     * Create a new room booking, checking for date-range conflicts first.
     */
    Booking createBooking(Integer userId, Integer packageId, Integer roomId,
                          LocalDateTime checkIn, LocalDateTime checkOut);

    /**
     * Confirm a booking payment by verifying the deposit meets the minimum threshold.
     */
    boolean confirmPayment(Integer bookingId, BigDecimal depositPaid, BigDecimal totalAmount);
}
