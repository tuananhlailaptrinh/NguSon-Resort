package fu.se.smms.util;

import fu.se.smms.entity.RoomBooking;
import fu.se.smms.exception.BusinessException;
import org.springframework.http.HttpStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BookingTimelineValidator {

    /**
     * Ràng buộc BR-30: Kiểm tra xem thời gian của hoạt động phát sinh (Spa, F&B, v.v.)
     * có nằm hoàn toàn trong thời gian lưu trú (từ Check-In đến Check-Out) của Booking hay không.
     *
     * @param booking Đối tượng Booking lưu trú
     * @param actionTime Thời gian thực hiện hoạt động
     * @throws BusinessException nếu thời gian hoạt động nằm ngoài thời gian lưu trú
     */
    public static void validate(RoomBooking booking, LocalDateTime actionTime) {
        if (booking == null || actionTime == null) {
            return;
        }
        LocalDate checkIn = booking.getCheckInDate().toLocalDate();
        LocalDate checkOut = booking.getCheckOutDate().toLocalDate();
        LocalDate actionDate = actionTime.toLocalDate();
        if (actionDate.isBefore(checkIn) || actionDate.isAfter(checkOut)) {
            throw new BusinessException(
                    "BOOK-005",
                    HttpStatus.BAD_REQUEST,
                    "Thời gian lịch trình (" + actionTime + ") phải nằm trong khoảng thời gian lưu trú (từ " + checkIn + " đến " + checkOut + ")."
            );
        }
    }
}
