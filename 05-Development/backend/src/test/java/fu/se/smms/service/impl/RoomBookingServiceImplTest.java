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
    private SpaBookingRepository spaBookingRepository;
    private FoodOrderRepository foodOrderRepository;
    private SpaServiceRepository spaServiceRepository;
    private FoodMenuRepository foodMenuRepository;
    private jakarta.persistence.EntityManager entityManager;
    private ItineraryServiceImpl itineraryService;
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
        spaBookingRepository = mock(SpaBookingRepository.class);
        foodOrderRepository = mock(FoodOrderRepository.class);
        spaServiceRepository = mock(SpaServiceRepository.class);
        foodMenuRepository = mock(FoodMenuRepository.class);
        entityManager = mock(jakarta.persistence.EntityManager.class);
        itineraryService = mock(ItineraryServiceImpl.class);

        service = new RoomBookingServiceImpl(
                roomBookingRepository,
                roomRepository,
                roomBookingDetailRepository,
                roomGuestDeclarationRepository,
                retreatPackageRepository,
                roomTypeRepository,
                userRepository,
                spaBookingRepository,
                foodOrderRepository,
                spaServiceRepository,
                foodMenuRepository,
                entityManager,
                itineraryService
        );
    }

    @Test
    void performCheckIn_Success_M02_TC_003() {
        // Preconditions
        Integer bookingId = 10;
        Integer roomId = 2;

        User user = new User();
        user.setUserId(1);

        Booking booking = new Booking();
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
        
        when(roomBookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));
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
        
        ItineraryDTO dummyDto = new ItineraryDTO();
        dummyDto.setBookingId(bookingId);
        
        ItineraryDTO.TimelineEvent checkInItem = new ItineraryDTO.TimelineEvent();
        checkInItem.setStartTime(LocalDateTime.of(2026, 6, 12, 14, 0));
        checkInItem.setType("ROOM_CHECK_IN");
        checkInItem.setTitle("Nhận phòng (Check-In)");
        
        ItineraryDTO.TimelineEvent spaItem = new ItineraryDTO.TimelineEvent();
        spaItem.setStartTime(LocalDateTime.of(2026, 6, 13, 10, 0));
        spaItem.setType("SPA");
        
        ItineraryDTO.TimelineEvent dietaryItem = new ItineraryDTO.TimelineEvent();
        dietaryItem.setStartTime(LocalDateTime.of(2026, 6, 14, 12, 0));
        dietaryItem.setType("DIETARY");
        
        ItineraryDTO.TimelineEvent checkOutItem = new ItineraryDTO.TimelineEvent();
        checkOutItem.setStartTime(LocalDateTime.of(2026, 6, 17, 12, 0));
        checkOutItem.setType("ROOM_CHECK_OUT");
        
        dummyDto.setTimeline(Arrays.asList(checkInItem, spaItem, dietaryItem, checkOutItem));
        when(itineraryService.getTimeline(bookingId)).thenReturn(dummyDto);

        // Act
        ItineraryDTO itinerary = service.getItineraryTimeline(bookingId);

        // Assert
        assertNotNull(itinerary);
        assertEquals(bookingId, itinerary.getBookingId());
        assertNotNull(itinerary.getTimeline());
        assertTrue(itinerary.getTimeline().size() >= 4);

        LocalDateTime lastTime = LocalDateTime.MIN;
        boolean hasCheckIn = false;
        boolean hasCheckOut = false;
        boolean hasSpa = false;
        boolean hasDietary = false;

        for (ItineraryDTO.TimelineEvent item : itinerary.getTimeline()) {
            assertTrue(item.getStartTime().isAfter(lastTime) || item.getStartTime().isEqual(lastTime), "Timeline items are not in chronological order!");
            lastTime = item.getStartTime();

            if ("ROOM_CHECK_IN".equals(item.getType())) hasCheckIn = true;
            if ("ROOM_CHECK_OUT".equals(item.getType())) hasCheckOut = true;
            if ("SPA".equals(item.getType())) hasSpa = true;
            if ("DIETARY".equals(item.getType())) hasDietary = true;
        }

        assertTrue(hasCheckIn);
        assertTrue(hasCheckOut);
        assertTrue(hasSpa);
        assertTrue(hasDietary);
    }
}
