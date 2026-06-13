package fu.se.smms.service;

import fu.se.smms.dto.BookingRequestDTO;
import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.dto.ItineraryDTO;
import fu.se.smms.dto.GuestDeclarationDTO;
import java.time.LocalDate;
import java.util.List;

public interface RoomBookingService {
    
    // UC07: Đăng ký đặt phòng kèm gói trị liệu
    BookingResponseDTO createBooking(BookingRequestDTO dto);
    
    // UC08: Lấy danh sách dự kiến check-in trong ngày
    List<BookingResponseDTO> getExpectedArrivals(LocalDate date);
    
    // UC08: Thực hiện Check-in, gán phòng vật lý và khai báo tạm trú
    BookingResponseDTO performCheckIn(Integer bookingId, List<Integer> roomIdList, List<GuestDeclarationDTO> declarations);
    
    // UC10: Lấy toàn bộ lịch trình thời gian nghỉ dưỡng của khách
    ItineraryDTO getItineraryTimeline(Integer bookingId);

    ItineraryDTO getItineraryTimelineByPhone(String phone);
}
