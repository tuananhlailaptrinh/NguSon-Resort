package fu.se.smms.repository;

import fu.se.smms.entity.PackageSpaLimit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PackageSpaLimitRepository extends JpaRepository<PackageSpaLimit, Long> {
    Optional<PackageSpaLimit> findByPackageRef_PackageIdAndSpaService_ServiceId(Integer packageId, Integer serviceId);
}