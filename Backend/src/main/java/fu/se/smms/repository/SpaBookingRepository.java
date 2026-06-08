package fu.se.smms.repository;

import fu.se.smms.entity.SpaBooking;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpaBookingRepository extends JpaRepository<SpaBooking, Long> {
}