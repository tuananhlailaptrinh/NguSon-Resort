package fu.se.smms.service.impl;

import fu.se.smms.dto.BookingResponseDTO;
import fu.se.smms.dto.GuestDeclarationDTO;
import fu.se.smms.dto.ItineraryDTO;
import fu.se.smms.entity.*;
import fu.se.smms.repository.*;
import fu.se.smms.util.EncryptionUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RoomBookingServiceImplTest {

    private RoomBookingRepository roomBookingRepository;
    private RoomRepository roomRepository;
    private RoomBookingDetailRepository roomBookingDetailRepository;
    private RoomGuestDeclarationRepository roomGuestDeclarationRepository;
    private RetreatPackageRepository retreatPackageRepository;
    private RoomTypeRepository roomTypeRepository;
    private UserRepository userRepository;
    private jakarta.persistence.EntityManager entityManager;
    private RoomBookingServiceImpl service;

    @BeforeEach
    void setUp() {
        roomBookingRepository = mock(RoomBookingRepository.class);
        roomRepository = mock(RoomRepository.class);
        roomBookingDetailRepository = mock(RoomBookingDetailRepository.class);
        roomGuestDeclarationRepository = mock(RoomGuestDeclarationRepository.class);
        retreatPackageRepository = mock(RetreatPackageRepository.class);
        roomTypeRepository = mock(RoomTypeRepository.class);
        userRepository = mock(UserRepository.class);
        entityManager = mock(jakarta.persistence.EntityManager.class);

        service = new RoomBookingServiceImpl(
                roomBookingRepository,
                roomRepository,
                roomBookingDetailRepository,
                roomGuestDeclarationRepository,
                retreatPackageRepository,
                roomTypeRepository,
                userRepository,
                entityManager
        );
    }

    @Test
    void performCheckIn_Success_M02_TC_003() {
        // Preconditions
        Integer bookingId = 10;
        Integer roomId = 2;

        User user = new User();
        user.setUserId(1);

        RoomBooking booking = new RoomBooking();
        booking.setBookingId(bookingId);
        booking.setUser(user);
        booking.setStatus("CONFIRMED");
        booking.setCheckInDate(LocalDateTime.now());
        booking.setCheckOutDate(LocalDateTime.now().plusDays(5));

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

        // Guest Declaration
        GuestDeclarationDTO declDTO = GuestDeclarationDTO.builder()
                .guestFullName("Trần Khách Hàng")
                .guestIdPassport("B1234567")
                .build();

        // Mock behaviors
        when(roomBookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(roomRepository.findById(roomId)).thenReturn(Optional.of(room));
        // Mock pessimistic lock call
        when(roomRepository.findAvailableRoomsForUpdate(roomType.getRoomTypeId())).thenReturn(Collections.singletonList(room));
        
        when(roomBookingRepository.save(any(RoomBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(roomRepository.save(any(Room.class))).thenAnswer(inv -> inv.getArgument(0));
        when(roomBookingDetailRepository.save(any(RoomBookingDetail.class))).thenAnswer(inv -> {
            RoomBookingDetail detail = inv.getArgument(0);
            detail.setDetailId(100);
            return detail;
        });

        // Act
        BookingResponseDTO response = service.performCheckIn(bookingId, Collections.singletonList(roomId), Collections.singletonList(declDTO));

        // Assert
        assertNotNull(response);
        assertEquals("CHECKED_IN", response.getStatus());
        assertEquals("CHECKED_IN", booking.getStatus());
        assertEquals("OCCUPIED", room.getStatus());

        // Verify save calls
        verify(roomBookingRepository, atLeastOnce()).save(booking);
        verify(roomRepository, atLeastOnce()).save(room);

        // Capture saved declaration to verify encryption
        ArgumentCaptor<RoomGuestDeclaration> declCaptor = ArgumentCaptor.forClass(RoomGuestDeclaration.class);
        verify(roomGuestDeclarationRepository, times(1)).save(declCaptor.capture());
        RoomGuestDeclaration savedDecl = declCaptor.getValue();
        
        assertNotNull(savedDecl);
        assertEquals("Trần Khách Hàng", savedDecl.getGuestFullName());
        assertNotEquals("B1234567", savedDecl.getGuestIdPassportEncrypted()); // Must be encrypted!
        assertEquals("B1234567", EncryptionUtils.decrypt(savedDecl.getGuestIdPassportEncrypted())); // Can decrypt back
    }

    @Test
    void getItineraryTimeline_Success_M02_TC_005() {
        Integer bookingId = 10;
        RoomBooking booking = new RoomBooking();
        booking.setBookingId(bookingId);
        booking.setCheckInDate(LocalDateTime.of(2026, 6, 12, 14, 0));
        booking.setCheckOutDate(LocalDateTime.of(2026, 6, 17, 12, 0));
        booking.setStatus("CONFIRMED");

        when(roomBookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));

        // Act
        ItineraryDTO itinerary = service.getItineraryTimeline(bookingId);

        // Assert
        assertNotNull(itinerary);
        assertEquals(bookingId, itinerary.getBookingId());
        assertNotNull(itinerary.getTimeline());
        assertTrue(itinerary.getTimeline().size() >= 2);

        // Check chronological order and specific activities
        LocalDateTime lastTime = LocalDateTime.MIN;
        boolean hasCheckIn = false;
        boolean hasCheckOut = false;
        boolean hasSpa = false;
        boolean hasDietary = false;

        for (ItineraryDTO.ItineraryItem item : itinerary.getTimeline()) {
            assertTrue(item.getTime().isAfter(lastTime) || item.getTime().isEqual(lastTime), "Timeline items are not in chronological order!");
            lastTime = item.getTime();

            if ("ROOM_CHECK_IN".equals(item.getActivityType())) hasCheckIn = true;
            if ("ROOM_CHECK_OUT".equals(item.getActivityType())) hasCheckOut = true;
            if ("SPA".equals(item.getActivityType())) hasSpa = true;
            if ("DIETARY".equals(item.getActivityType())) hasDietary = true;
        }

        assertTrue(hasCheckIn);
        assertTrue(hasCheckOut);
        assertTrue(hasSpa);
        assertTrue(hasDietary);
    }
}
