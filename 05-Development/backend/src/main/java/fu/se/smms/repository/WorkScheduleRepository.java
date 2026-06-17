package fu.se.smms.repository;

import fu.se.smms.entity.WorkSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface WorkScheduleRepository extends JpaRepository<WorkSchedule, Integer> {
    List<WorkSchedule> findByWorkDate(LocalDate workDate);
    List<WorkSchedule> findByWorkDateAndStaffUserId(LocalDate workDate, Integer UserId);
}