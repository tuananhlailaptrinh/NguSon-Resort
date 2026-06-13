package fu.se.smms.repository;

import fu.se.smms.entity.RoomBookingDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RoomBookingDetailRepository extends JpaRepository<RoomBookingDetail, Integer> {
    List<RoomBookingDetail> findByRoomBooking_BookingId(Integer bookingId);
}
