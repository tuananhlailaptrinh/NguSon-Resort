package fu.se.smms.controller;

import fu.se.smms.dto.RoomDTO;
import fu.se.smms.service.RoomService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public ResponseEntity<List<RoomDTO>> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<RoomDTO> updateRoomStatus(
            @PathVariable Integer id,
            @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(roomService.updateRoomStatus(id, request.getStatus()));
    }

    public static class StatusUpdateRequest {
        private String status;

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}
