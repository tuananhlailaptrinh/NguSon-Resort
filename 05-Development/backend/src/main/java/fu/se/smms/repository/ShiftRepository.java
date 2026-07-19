package fu.se.smms.repository;

import fu.se.smms.entity.Shift;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShiftRepository extends JpaRepository<Shift, Integer> {
    List<Shift> findByWorkDateBetween(String startDate, String endDate);
    List<Shift> findByWorkDate(String workDate);
    Optional<Shift> findByNameAndWorkDateAndTime(String name, String workDate, String time);
}
