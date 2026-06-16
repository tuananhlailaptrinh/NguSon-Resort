package fu.se.smms.repository;

import fu.se.smms.entity.SpaService;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpaServiceRepository extends JpaRepository<SpaService, Integer> {
    java.util.List<SpaService> findByStatus(String status);
}