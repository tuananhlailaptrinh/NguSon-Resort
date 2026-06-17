package fu.se.smms.repository;

import fu.se.smms.entity.RoomBookingDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoomBookingDetailRepository extends JpaRepository<RoomBookingDetail, Integer> {
    List<RoomBookingDetail> findByBooking_BookingId(Integer bookingId);
}
