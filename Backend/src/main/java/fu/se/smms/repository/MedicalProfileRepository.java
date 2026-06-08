package fu.se.smms.repository;

import fu.se.smms.entity.MedicalProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedicalProfileRepository extends JpaRepository<MedicalProfile, Long> {
}