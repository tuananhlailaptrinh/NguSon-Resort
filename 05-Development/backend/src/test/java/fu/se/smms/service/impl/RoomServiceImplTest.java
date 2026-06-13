package fu.se.smms.service.impl;

import fu.se.smms.dto.RoomDTO;
import fu.se.smms.entity.Room;
import fu.se.smms.entity.RoomType;
import fu.se.smms.repository.RoomRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RoomServiceImplTest {

    private RoomRepository roomRepository;
    private RoomServiceImpl service;

    @BeforeEach
    void setUp() {
        roomRepository = mock(RoomRepository.class);
        service = new RoomServiceImpl(roomRepository);
    }

    @Test
    void updateRoomStatus_Success_M02_TC_004() {
        Integer roomId = 2;
        String newStatus = "MAINTENANCE";

        RoomType roomType = RoomType.builder()
                .roomTypeId(1)
                .typeName("Luxury Villa")
                .basePrice(BigDecimal.valueOf(1000))
                .capacity(2)
                .build();

        Room room = Room.builder()
                .roomId(roomId)
                .roomNumber("Villa-101")
                .status("AVAILABLE")
                .roomType(roomType)
                .build();

        when(roomRepository.findById(roomId)).thenReturn(Optional.of(room));
        when(roomRepository.save(any(Room.class))).thenAnswer(inv -> inv.getArgument(0));

        // Act
        RoomDTO response = service.updateRoomStatus(roomId, newStatus);

        // Assert
        assertNotNull(response);
        assertEquals(roomId, response.getRoomId());
        assertEquals("Villa-101", response.getRoomNumber());
        assertEquals(newStatus, response.getStatus());
        assertEquals(newStatus, room.getStatus());

        verify(roomRepository, times(1)).findById(roomId);
        verify(roomRepository, times(1)).save(room);
    }
}
