package fu.se.smms.repository;

import fu.se.smms.entity.SpaBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
}