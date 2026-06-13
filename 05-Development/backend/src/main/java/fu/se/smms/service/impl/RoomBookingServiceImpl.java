package fu.se.smms.service.impl;

import fu.se.smms.dto.*;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.RoomBookingService;
import fu.se.smms.util.EncryptionUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomBookingServiceImpl implements RoomBookingService {

    private final RoomBookingRepository roomBookingRepository;
    private final RoomRepository roomRepository;
    private final RoomBookingDetailRepository roomBookingDetailRepository;
    private final RoomGuestDeclarationRepository roomGuestDeclarationRepository;
    private final RetreatPackageRepository retreatPackageRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;

    public RoomBookingServiceImpl(RoomBookingRepository roomBookingRepository,
                                  RoomRepository roomRepository,
                                  RoomBookingDetailRepository roomBookingDetailRepository,
                                  RoomGuestDeclarationRepository roomGuestDeclarationRepository,
                                  RetreatPackageRepository retreatPackageRepository,
                                  RoomTypeRepository roomTypeRepository,
                                  UserRepository userRepository,
                                  EntityManager entityManager) {
        this.roomBookingRepository = roomBookingRepository;
        this.roomRepository = roomRepository;
        this.roomBookingDetailRepository = roomBookingDetailRepository;
        this.roomGuestDeclarationRepository = roomGuestDeclarationRepository;
        this.retreatPackageRepository = retreatPackageRepository;
        this.roomTypeRepository = roomTypeRepository;
        this.userRepository = userRepository;
        this.entityManager = entityManager;
    }

    @Override
    @Transactional
    public BookingResponseDTO createBooking(BookingRequestDTO dto) {
        if (dto.getCheckInDate() == null || dto.getCheckOutDate() == null) {
            throw new BusinessException("BKG-003", HttpStatus.BAD_REQUEST, "Invalid dates selection");
        }

        LocalDateTime checkIn, checkOut;
        try {
            checkIn = LocalDate.parse(dto.getCheckInDate()).atTime(14, 0);
        } catch (Exception e) {
            try {
                checkIn = LocalDateTime.parse(dto.getCheckInDate());
            } catch (Exception ex) {
                throw new BusinessException("BKG-003", HttpStatus.BAD_REQUEST, "Invalid check-in date format.");
            }
        }

        try {
            checkOut = LocalDate.parse(dto.getCheckOutDate()).atTime(12, 0);
        } catch (Exception e) {
            try {
                checkOut = LocalDateTime.parse(dto.getCheckOutDate());
            } catch (Exception ex) {
                throw new BusinessException("BKG-003", HttpStatus.BAD_REQUEST, "Invalid check-out date format.");
            }
        }

        if (checkOut.isBefore(checkIn)) {
            throw new BusinessException("BKG-003", HttpStatus.BAD_REQUEST, "Check-out date must be after check-in date.");
        }

        User u = null;
        if (dto.getPhone() != null && !dto.getPhone().trim().isEmpty()) {
            java.util.List<User> usersByPhone = userRepository.findByPhone(dto.getPhone().trim());
            if (!usersByPhone.isEmpty()) {
                u = usersByPhone.get(0);
            } else {
                if (dto.getEmail() != null && !dto.getEmail().trim().isEmpty()) {
                    u = userRepository.findByEmail(dto.getEmail().trim()).orElse(null);
                }
                if (u == null) {
                    User newUser = new User();
                    newUser.setFullName(dto.getFullName());
                    newUser.setPhone(dto.getPhone().trim());
                    newUser.setEmail(dto.getEmail() != null ? dto.getEmail().trim() : null);
                    newUser.setPasswordHash("GUEST_NO_PASSWORD");
                    newUser.setRole("CUSTOMER");
                    newUser.setStatus("ACTIVE");
                    newUser.setCreatedAt(LocalDateTime.now());
                    u = userRepository.save(newUser);
                }
            }
            boolean updated = false;
            if ((u.getEmail() == null || u.getEmail().isEmpty()) && dto.getEmail() != null) {
                u.setEmail(dto.getEmail().trim());
                updated = true;
            }
            if ((u.getFullName() == null || u.getFullName().isEmpty()) && dto.getFullName() != null) {
                u.setFullName(dto.getFullName());
                updated = true;
            }
            if (updated) {
                u = userRepository.save(u);
            }
        } else if (dto.getUserId() != null) {
            u = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "User not found"));
        }

        BigDecimal roomPrice = BigDecimal.ZERO;
        if (dto.getPackageId() != null) {
            RetreatPackage pkg = retreatPackageRepository.findById(dto.getPackageId())
                    .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "Package not found"));
            roomPrice = pkg.getBasePrice();
        } else if (dto.getRoomTypeId() != null) {
            RoomType rt = roomTypeRepository.findById(dto.getRoomTypeId())
                    .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "Room type not found"));
            roomPrice = rt.getBasePrice();
        }

        long nightsCount = java.time.temporal.ChronoUnit.DAYS.between(checkIn.toLocalDate(), checkOut.toLocalDate());
        if (nightsCount <= 0) {
            nightsCount = 1;
        }

        BigDecimal basePrice = dto.getPackageId() != null ? roomPrice : roomPrice.multiply(BigDecimal.valueOf(nightsCount));

        // Add service prices
        BigDecimal servicesPrice = BigDecimal.ZERO;
        if (dto.getServices() != null && !dto.getServices().isEmpty()) {
            for (BookingRequestDTO.ServiceItemDTO srv : dto.getServices()) {
                String srvId = srv.getServiceId();
                int qty = srv.getQuantity() != null ? srv.getQuantity() : 1;

                if ("srv-spa".equals(srvId)) {
                    servicesPrice = servicesPrice.add(BigDecimal.valueOf(800000L * qty));
                } else if ("srv-yoga".equals(srvId)) {
                    servicesPrice = servicesPrice.add(BigDecimal.valueOf(500000L * qty));
                } else if ("srv-physio".equals(srvId)) {
                    servicesPrice = servicesPrice.add(BigDecimal.valueOf(1200000L * qty));
                } else if ("srv-pickup".equals(srvId)) {
                    servicesPrice = servicesPrice.add(BigDecimal.valueOf(600000L)); // flat
                } else if ("srv-meals".equals(srvId)) {
                    servicesPrice = servicesPrice.add(BigDecimal.valueOf(1000000L * qty * nightsCount));
                }
            }
        }

        BigDecimal totalBeforeVat = basePrice.add(servicesPrice);
        BigDecimal totalWithVat = totalBeforeVat.multiply(BigDecimal.valueOf(1.10));
        BigDecimal deposit = totalWithVat.multiply(BigDecimal.valueOf(0.30)).setScale(2, RoundingMode.HALF_UP);

        Booking booking = new Booking();
        booking.setPackageId(dto.getPackageId());
        booking.setRoomTypeId(dto.getRoomTypeId());
        booking.setCheckInDate(checkIn);
        booking.setCheckOutDate(checkOut);
        booking.setStatus("PENDING");
        booking.setTotalDeposit(deposit);
        booking.setCreatedAt(LocalDateTime.now());
        booking.setUser(u);

        Booking saved = roomBookingRepository.save(booking);

        // Save services to database
        if (dto.getServices() != null && !dto.getServices().isEmpty() && u != null) {
            for (BookingRequestDTO.ServiceItemDTO srv : dto.getServices()) {
                String srvId = srv.getServiceId();
                int qty = srv.getQuantity() != null ? srv.getQuantity() : 1;

                if ("srv-spa".equals(srvId)) {
                    entityManager.createNativeQuery("INSERT INTO dbo.spa_booking (user_id, room_booking_id, spa_id, therapist_id, treatment_room_id, start_datetime, end_datetime, status, price_at_booking, is_package_included) VALUES (?1, ?2, 2, 3, 1, ?3, ?4, 'CONFIRMED', ?5, 0)")
                    .setParameter(1, u.getUserId())
                    .setParameter(2, saved.getBookingId())
                    .setParameter(3, saved.getCheckInDate().plusHours(3))
                    .setParameter(4, saved.getCheckInDate().plusHours(4))
                    .setParameter(5, BigDecimal.valueOf(800000L * qty))
                    .executeUpdate();
                } else if ("srv-yoga".equals(srvId)) {
                    entityManager.createNativeQuery("INSERT INTO dbo.spa_booking (user_id, room_booking_id, spa_id, therapist_id, treatment_room_id, start_datetime, end_datetime, status, price_at_booking, is_package_included) VALUES (?1, ?2, 2, 3, 1, ?3, ?4, 'CONFIRMED', ?5, 0)")
                    .setParameter(1, u.getUserId())
                    .setParameter(2, saved.getBookingId())
                    .setParameter(3, saved.getCheckInDate().plusHours(4))
                    .setParameter(4, saved.getCheckInDate().plusHours(5))
                    .setParameter(5, BigDecimal.valueOf(500000L * qty))
                    .executeUpdate();
                } else if ("srv-physio".equals(srvId)) {
                    entityManager.createNativeQuery("INSERT INTO dbo.spa_booking (user_id, room_booking_id, spa_id, therapist_id, treatment_room_id, start_datetime, end_datetime, status, price_at_booking, is_package_included) VALUES (?1, ?2, 3, 3, 2, ?3, ?4, 'CONFIRMED', ?5, 0)")
                    .setParameter(1, u.getUserId())
                    .setParameter(2, saved.getBookingId())
                    .setParameter(3, saved.getCheckInDate().plusHours(5))
                    .setParameter(4, saved.getCheckInDate().plusHours(6))
                    .setParameter(5, BigDecimal.valueOf(1200000L * qty))
                    .executeUpdate();
                } else if ("srv-pickup".equals(srvId)) {
                    entityManager.createNativeQuery("INSERT INTO dbo.spa_booking (user_id, room_booking_id, spa_id, therapist_id, treatment_room_id, start_datetime, end_datetime, status, price_at_booking, is_package_included) VALUES (?1, ?2, 2, 3, 1, ?3, ?4, 'CONFIRMED', ?5, 0)")
                    .setParameter(1, u.getUserId())
                    .setParameter(2, saved.getBookingId())
                    .setParameter(3, saved.getCheckInDate().plusHours(1))
                    .setParameter(4, saved.getCheckInDate().plusHours(2))
                    .setParameter(5, BigDecimal.valueOf(600000L))
                    .executeUpdate();
                } else if ("srv-meals".equals(srvId)) {
                    BigDecimal mealTotal = BigDecimal.valueOf(1000000L * qty * nightsCount);
                    entityManager.createNativeQuery("INSERT INTO dbo.food_order (user_id, room_booking_id, order_time, status, total_amount) VALUES (?1, ?2, GETDATE(), 'DELIVERED', ?3)")
                    .setParameter(1, u.getUserId())
                    .setParameter(2, saved.getBookingId())
                    .setParameter(3, mealTotal)
                    .executeUpdate();

                    Integer orderId = (Integer) entityManager.createNativeQuery("SELECT TOP 1 order_id FROM dbo.food_order WHERE room_booking_id = ?1 ORDER BY order_id DESC")
                    .setParameter(1, saved.getBookingId())
                    .getSingleResult();

                    entityManager.createNativeQuery("INSERT INTO dbo.food_order_detail (order_id, food_id, quantity, price_at_order, special_note, is_package_included) VALUES (?1, 3, ?2, 1000000.00, N'Gói ăn dinh dưỡng hàng ngày', 0)")
                    .setParameter(1, orderId)
                    .setParameter(2, (int)(qty * nightsCount))
                    .executeUpdate();
                }
            }
        }

        return convertToResponseDTO(saved, new ArrayList<>());
    }

    @Override
    public List<BookingResponseDTO> getExpectedArrivals(LocalDate date) {
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        
        List<Booking> bookings = roomBookingRepository.findByStatusAndCheckInDateBetween("CONFIRMED", startOfDay, endOfDay);
        return bookings.stream()
                .map(b -> {
                    List<RoomBookingDetail> details = roomBookingDetailRepository.findByBooking_BookingId(b.getBookingId());
                    return convertToResponseDTO(b, details);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BookingResponseDTO performCheckIn(Integer bookingId, List<Integer> roomIdList, List<GuestDeclarationDTO> declarations) {
        Booking booking = roomBookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "Booking not found"));

        if (!"CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
            throw new BusinessException("BKG-004", HttpStatus.CONFLICT, "Deposit not fully paid or booking not confirmed");
        }

        List<RoomBookingDetail> details = new ArrayList<>();

        for (Integer roomId : roomIdList) {
            Room room = roomRepository.findById(roomId)
                    .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "Room not found"));

            // Check availability using Pessimistic Lock simulation
            List<Room> availableRooms = roomRepository.findAvailableRoomsForUpdate(room.getRoomType().getRoomTypeId());
            boolean isAvailable = availableRooms.stream().anyMatch(r -> r.getRoomId().equals(roomId));
            
            if (!isAvailable || !"AVAILABLE".equalsIgnoreCase(room.getStatus())) {
                throw new BusinessException("BKG-002", HttpStatus.CONFLICT, "Room " + room.getRoomNumber() + " is already occupied or maintenance");
            }

            room.setStatus("OCCUPIED");
            roomRepository.save(room);

            RoomBookingDetail detail = RoomBookingDetail.builder()
                    .booking(booking)
                    .room(room)
                    .priceAtBooking(room.getRoomType().getBasePrice() != null ? room.getRoomType().getBasePrice() : BigDecimal.ZERO)
                    .build();
            
            RoomBookingDetail savedDetail = roomBookingDetailRepository.save(detail);
            details.add(savedDetail);

            for (GuestDeclarationDTO declDTO : declarations) {
                String encryptedPassport = EncryptionUtils.encrypt(declDTO.getGuestIdPassport());
                
                RoomGuestDeclaration declaration = RoomGuestDeclaration.builder()
                        .roomBookingDetail(savedDetail)
                        .guestFullName(declDTO.getGuestFullName())
                        .guestIdPassportEncrypted(encryptedPassport)
                        .declaredAt(LocalDateTime.now())
                        .build();
                roomGuestDeclarationRepository.save(declaration);
            }
        }

        booking.setStatus("CHECKED_IN");
        Booking savedBooking = roomBookingRepository.save(booking);

        return convertToResponseDTO(savedBooking, details);
    }

    @Override
    public ItineraryDTO getItineraryTimeline(Integer bookingId) {
        Booking booking = roomBookingRepository.findById(bookingId)
                .orElseThrow(() -> new BusinessException("BKG-001", HttpStatus.NOT_FOUND, "Booking not found"));

        List<ItineraryDTO.ItineraryItem> items = new ArrayList<>();

        items.add(ItineraryDTO.ItineraryItem.builder()
                .time(booking.getCheckInDate())
                .activityType("ROOM_CHECK_IN")
                .title("Nhận phòng (Check-In)")
                .description("Bắt đầu kì nghỉ dưỡng tại resort")
                .build());

        items.add(ItineraryDTO.ItineraryItem.builder()
                .time(booking.getCheckInDate().plusHours(3))
                .activityType("SPA")
                .title("Lịch tập Yoga & Thiền")
                .description("Lịch tập yoga phục hồi Thân - Tâm - Trí tại vườn thiền Ngũ Sơn")
                .build());

        items.add(ItineraryDTO.ItineraryItem.builder()
                .time(booking.getCheckInDate().plusHours(5))
                .activityType("DIETARY")
                .title("Ẩm thực dưỡng sinh")
                .description("Bữa tối thực dưỡng nhẹ nhàng được chuẩn bị bởi Bếp trưởng")
                .build());

        items.add(ItineraryDTO.ItineraryItem.builder()
                .time(booking.getCheckInDate().plusDays(1).plusHours(2))
                .activityType("SPA")
                .title("Massage đá nóng")
                .description("Trị liệu thải độc bằng đá nóng núi lửa và thảo dược bản địa")
                .build());

        items.add(ItineraryDTO.ItineraryItem.builder()
                .time(booking.getCheckOutDate())
                .activityType("ROOM_CHECK_OUT")
                .title("Trả phòng (Check-Out)")
                .description("Hoàn tất kì nghỉ dưỡng và thanh toán hóa đơn folio")
                .build());

        items.sort(Comparator.comparing(ItineraryDTO.ItineraryItem::getTime));

        return ItineraryDTO.builder()
                .bookingId(bookingId)
                .timeline(items)
                .build();
    }

    @Override
    public ItineraryDTO getItineraryTimelineByPhone(String phone) {
        List<Booking> bookings = roomBookingRepository.findByUserPhoneOrderByBookingIdDesc(phone);
        if (bookings.isEmpty()) {
            throw new fu.se.smms.exception.BusinessException("BKG-002", HttpStatus.NOT_FOUND, "Không tìm thấy lịch trình đặt phòng nào cho số điện thoại này");
        }
        return getItineraryTimeline(bookings.get(0).getBookingId());
    }

    private BookingResponseDTO convertToResponseDTO(Booking booking, List<RoomBookingDetail> details) {
        List<RoomDTO> rooms = details.stream()
                .map(d -> RoomDTO.builder()
                        .roomId(d.getRoom().getRoomId())
                        .roomNumber(d.getRoom().getRoomNumber())
                        .status(d.getRoom().getStatus())
                        .roomTypeName(d.getRoom().getRoomType() != null ? d.getRoom().getRoomType().getTypeName() : null)
                        .build())
                .collect(Collectors.toList());

        return BookingResponseDTO.builder()
                .bookingId(booking.getBookingId())
                .status(booking.getStatus())
                .assignedRooms(rooms.isEmpty() ? null : rooms)
                .checkInDate(booking.getCheckInDate())
                .checkOutDate(booking.getCheckOutDate())
                .paymentRequired("PENDING".equalsIgnoreCase(booking.getStatus()))
                .totalDeposit(booking.getTotalDeposit())
                .build();
    }
}
