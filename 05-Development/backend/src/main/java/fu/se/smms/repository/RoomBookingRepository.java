package fu.se.smms.repository;

import fu.se.smms.entity.RoomBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RoomBookingRepository extends JpaRepository<RoomBooking, Integer> {
    
    @Query("SELECT rb FROM RoomBooking rb WHERE rb.status = :status AND rb.checkInDate >= :start AND rb.checkInDate <= :end")
    List<RoomBooking> findByStatusAndCheckInDateBetween(
            @Param("status") String status,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("SELECT rb FROM RoomBooking rb WHERE rb.user.phone = :phone ORDER BY rb.bookingId DESC")
    List<RoomBooking> findByUserPhoneOrderByBookingIdDesc(@Param("phone") String phone);
}

