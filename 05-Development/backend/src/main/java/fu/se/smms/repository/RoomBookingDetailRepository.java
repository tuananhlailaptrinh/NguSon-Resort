package fu.se.smms.repository;

import fu.se.smms.entity.RoomBookingDetail;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomBookingDetailRepository extends JpaRepository<RoomBookingDetail, Long> {
}