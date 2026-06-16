package fu.se.smms.repository;

import fu.se.smms.entity.RoomGuestDeclaration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomGuestDeclarationRepository extends JpaRepository<RoomGuestDeclaration, Long> {
}