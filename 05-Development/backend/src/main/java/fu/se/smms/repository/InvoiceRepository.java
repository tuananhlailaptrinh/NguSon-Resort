package fu.se.smms.repository;

import fu.se.smms.entity.Invoice;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Invoice i WHERE i.roomBooking.bookingId = :roomBookingId")
    Optional<Invoice> findByRoomBookingIdForUpdate(@Param("roomBookingId") Long roomBookingId);
}
