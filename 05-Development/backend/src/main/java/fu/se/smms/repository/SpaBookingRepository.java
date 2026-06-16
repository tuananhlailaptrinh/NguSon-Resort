package fu.se.smms.repository;

import fu.se.smms.entity.SpaBooking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface SpaBookingRepository extends JpaRepository<SpaBooking, Long> {

    @Query(value = """
    SELECT
        sb.spa_booking_id,
        sb.user_id,
        u.full_name,
        sb.spa_id,
        ss.service_name,
        sb.therapist_id,
        th.full_name,
        sb.treatment_room_id,
        tr.room_name,
        sb.start_datetime,
        sb.end_datetime,
        sb.status,
        sb.price_at_booking,
        sb.is_package_included
    FROM spa_booking sb
    LEFT JOIN [user] u ON sb.user_id = u.user_id
    LEFT JOIN spa_service ss ON sb.spa_id = ss.spa_id
    LEFT JOIN [user] th ON sb.therapist_id = th.user_id
    LEFT JOIN treatment_room tr ON sb.treatment_room_id = tr.treatment_room_id
    WHERE sb.therapist_id = :therapistId
    ORDER BY sb.start_datetime DESC
    """, nativeQuery = true)
    List<Object[]> findTherapistAppointmentsRaw(@Param("therapistId") Long therapistId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT sb FROM SpaBooking sb WHERE sb.therapist.userId = :therapistId AND sb.status IN (fu.se.smms.entity.SpaBookingStatus.CONFIRMED, fu.se.smms.entity.SpaBookingStatus.PENDING, fu.se.smms.entity.SpaBookingStatus.IN_PROGRESS) AND NOT (sb.endDateTime <= :start OR sb.startDateTime >= :end)")
    List<SpaBooking> findConflictingTherapistBookings(@Param("therapistId") Long therapistId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT sb FROM SpaBooking sb WHERE sb.treatmentRoom.treatmentRoomId = :roomId AND sb.status IN (fu.se.smms.entity.SpaBookingStatus.CONFIRMED, fu.se.smms.entity.SpaBookingStatus.PENDING, fu.se.smms.entity.SpaBookingStatus.IN_PROGRESS) AND NOT (sb.endDateTime <= :start OR sb.startDateTime >= :end)")
    List<SpaBooking> findConflictingRoomBookings(@Param("roomId") Long roomId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(sb) FROM SpaBooking sb WHERE sb.user.userId = :userId AND sb.roomBooking.bookingId = :roomBookingId AND sb.spaService.spaId = :spaId AND sb.isPackageIncluded = true AND sb.status != fu.se.smms.entity.SpaBookingStatus.CANCELLED")
    long countPackageBookings(@Param("userId") Long userId, @Param("roomBookingId") Long roomBookingId, @Param("spaId") Long spaId);

    @Query("SELECT sb FROM SpaBooking sb WHERE sb.status = fu.se.smms.entity.SpaBookingStatus.CONFIRMED AND sb.startDateTime BETWEEN :start AND :end")
    List<SpaBooking> findConfirmedBookingsStartingBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    List<SpaBooking> findByUser_UserIdOrderByStartDateTimeDesc(Long userId);
}
