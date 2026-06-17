package fu.se.smms.repository;

import fu.se.smms.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RoomBookingRepository extends JpaRepository<Booking, Integer> {

    /**
     * Fetch all bookings for a given user ordered by most recent first.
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

    List<Booking> findByUser_UserId(Integer userId);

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

    /**
     * TC-003: Check if a room already has an overlapping confirmed/checked-in booking.
     * Used by BookingServiceImpl to enforce BR-09 (no double-booking).
     */
    @Query(value = """
            SELECT COUNT(b.id)
            FROM dbo.booking b
            INNER JOIN dbo.room_booking_detail rbd ON rbd.booking_id = b.id
            WHERE rbd.room_id = :roomId
              AND b.status IN ('CONFIRMED','CHECKED_IN','PENDING_DEPOSIT','PENDING')
              AND b.check_in_date  < :checkOut
              AND b.check_out_date > :checkIn
            """, nativeQuery = true)
    int countOverlappingBookings(@Param("roomId") Integer roomId,
                                 @Param("checkIn") LocalDateTime checkIn,
                                 @Param("checkOut") LocalDateTime checkOut);

    /**
     * UC08: Arrivals Dashboard — Fetch CONFIRMED bookings with check-in date today.
     * Also fetches PENDING_DEPOSIT and CHECKED_IN bookings for a broader arrivals view.
     */
    @Query("SELECT DISTINCT b FROM Booking b " +
           "LEFT JOIN FETCH b.details d " +
           "LEFT JOIN FETCH d.room r " +
           "LEFT JOIN FETCH r.roomType rt " +
           "LEFT JOIN FETCH b.retreatPackage " +
           "LEFT JOIN FETCH b.user " +
           "WHERE b.status IN ('CONFIRMED', 'PENDING_DEPOSIT', 'CHECKED_IN', 'PENDING') " +
           "ORDER BY b.checkInDate ASC")
    List<Booking> findAllActiveBookings();

    /**
     * UC10: Fetch a single booking with all eagerly loaded details for itinerary view.
     */
    @Query("SELECT b FROM Booking b " +
           "LEFT JOIN FETCH b.details d " +
           "LEFT JOIN FETCH d.room r " +
           "LEFT JOIN FETCH r.roomType rt " +
           "LEFT JOIN FETCH b.retreatPackage " +
           "LEFT JOIN FETCH b.user " +
           "WHERE b.bookingId = :bookingId")
    Optional<Booking> findByIdWithFullDetails(@Param("bookingId") Integer bookingId);

    /**
     * Fetch F&B orders and their aggregated dishes associated with a booking for the timeline.
     */
    @Query(value = """
            SELECT 
                o.order_id,
                o.order_time,
                o.status,
                o.total_amount,
                (
                    SELECT STRING_AGG(CAST(m.dish_name + ' (x' + CAST(d.quantity AS VARCHAR) + ')' AS NVARCHAR(MAX)), ', ')
                    FROM dbo.food_order_detail d
                    INNER JOIN dbo.food_menu m ON m.food_id = d.food_id
                    WHERE d.order_id = o.order_id
                ) AS description
            FROM dbo.food_order o
            WHERE o.booking_id = :bookingId
            ORDER BY o.order_time ASC
            """, nativeQuery = true)
    List<Object[]> findFoodOrdersForTimeline(@Param("bookingId") Integer bookingId);
}
