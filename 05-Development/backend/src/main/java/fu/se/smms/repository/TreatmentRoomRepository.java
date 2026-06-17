package fu.se.smms.repository;

import fu.se.smms.entity.TreatmentRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TreatmentRoomRepository extends JpaRepository<TreatmentRoom, Integer> {
    List<TreatmentRoom> findByStatus(String status);
}