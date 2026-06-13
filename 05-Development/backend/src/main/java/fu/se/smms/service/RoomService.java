package fu.se.smms.service;

import fu.se.smms.dto.RoomDTO;
import java.util.List;

public interface RoomService {
    
    // UC09: Cập nhật trạng thái phòng/villa vật lý
    RoomDTO updateRoomStatus(Integer roomId, String status);
    
    // Lấy danh sách tất cả các phòng
    List<RoomDTO> getAllRooms();
}
