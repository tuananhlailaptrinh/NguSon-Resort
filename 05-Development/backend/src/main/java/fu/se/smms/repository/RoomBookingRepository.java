package fu.se.smms.repository;

import fu.se.smms.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomBookingRepository extends JpaRepository<Booking, Integer> {

    /**
     * Fetch all bookings for a given user ordered by most recent first.
     * Uses JOIN FETCH to load details and room/roomType in a single query (avoid N+1).
     */
    @Query("SELECT DISTINCT b FROM Booking b " +
           "LEFT JOIN FETCH b.details d " +
           "LEFT JOIN FETCH d.room r " +
           "LEFT JOIN FETCH r.roomType rt " +
           "LEFT JOIN FETCH b.retreatPackage " +
           "WHERE b.user.userId = :userId " +
           "ORDER BY b.createdAt DESC")
    List<Booking> findAllByUserIdWithDetails(@Param("userId") Integer userId);

    @Query("SELECT b FROM Booking b WHERE b.user.userId = :userId AND b.status IN ('CONFIRMED', 'CHECKED_IN') ORDER BY b.checkInDate ASC")
    List<Booking> findActiveBookingsByUserId(@Param("userId") Integer userId);

    @Query(value = "SELECT r.room_number FROM booking b " +
            "JOIN room_booking_detail rbd ON b.id = rbd.booking_id " +
            "JOIN room r ON rbd.room_id = r.room_id " +
            "WHERE b.customer_id = :userId AND b.status IN ('CONFIRMED', 'CHECKED_IN')", nativeQuery = true)
    List<String> findActiveRoomNumbersByUserId(@Param("userId") Integer userId);

    @Query(value = "SELECT r.room_number FROM room_booking_detail rbd " +
            "JOIN room r ON rbd.room_id = r.room_id " +
            "WHERE rbd.booking_id = :bookingId", nativeQuery = true)
    List<String> findRoomNumbersByBookingId(@Param("bookingId") Integer bookingId);

    List<Booking> findByStatusAndCheckInDateBetween(String status, java.time.LocalDateTime start, java.time.LocalDateTime end);

    List<Booking> findByUserPhoneOrderByBookingIdDesc(String phone);
}
