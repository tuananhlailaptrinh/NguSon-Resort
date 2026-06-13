package fu.se.smms.service.impl;

import fu.se.smms.dto.RoomDTO;
import fu.se.smms.entity.Room;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.RoomRepository;
import fu.se.smms.service.RoomService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomServiceImpl implements RoomService {

    private final RoomRepository roomRepository;

    public RoomServiceImpl(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Override
    @Transactional
    public RoomDTO updateRoomStatus(Integer roomId, String status) {
        if (status == null || (!status.equals("AVAILABLE") && !status.equals("OCCUPIED") && !status.equals("MAINTENANCE") && !status.equals("DIRTY"))) {
            throw new BusinessException("BKG-003", HttpStatus.BAD_REQUEST, "Invalid room status");
        }

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "Room not found"));

        room.setStatus(status);
        Room savedRoom = roomRepository.save(room);

        return convertToDTO(savedRoom);
    }

    @Override
    public List<RoomDTO> getAllRooms() {
        return roomRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private RoomDTO convertToDTO(Room room) {
        return RoomDTO.builder()
                .roomId(room.getRoomId())
                .roomNumber(room.getRoomNumber())
                .status(room.getStatus())
                .roomTypeName(room.getRoomType() != null ? room.getRoomType().getTypeName() : null)
                .build();
    }
}
