package fu.se.smms.repository;

import fu.se.smms.entity.ShiftPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShiftPreferenceRepository extends JpaRepository<ShiftPreference, Integer> {
    Optional<ShiftPreference> findByEmployeeName(String employeeName);
}
