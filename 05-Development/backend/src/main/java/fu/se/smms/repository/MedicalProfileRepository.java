package fu.se.smms.repository;

import fu.se.smms.entity.MedicalProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MedicalProfileRepository extends JpaRepository<MedicalProfile, Long> {
    Optional<MedicalProfile> findByUser_UserId(Integer userId);
    Optional<MedicalProfile> findByUserUserId(Integer userId);
    Optional<MedicalProfile> findByUserEmail(String email);
}
