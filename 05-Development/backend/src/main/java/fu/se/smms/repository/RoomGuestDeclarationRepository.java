package fu.se.smms.repository;

import fu.se.smms.entity.RoomGuestDeclaration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RoomGuestDeclarationRepository extends JpaRepository<RoomGuestDeclaration, Integer> {
    List<RoomGuestDeclaration> findByRoomBookingDetail_DetailId(Integer detailId);
}
