package fu.se.smms.service.impl;

import fu.se.smms.dto.*;
import fu.se.smms.entity.*;
import fu.se.smms.exception.BusinessException;
import fu.se.smms.repository.*;
import fu.se.smms.service.RoomBookingService;
import fu.se.smms.service.impl.ItineraryServiceImpl;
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
    private final SpaBookingRepository spaBookingRepository;
    private final FoodOrderRepository foodOrderRepository;
    private final SpaServiceRepository spaServiceRepository;
    private final FoodMenuRepository foodMenuRepository;
    private final EntityManager entityManager;
    private final ItineraryServiceImpl itineraryService;

    public RoomBookingServiceImpl(RoomBookingRepository roomBookingRepository,
                                  RoomRepository roomRepository,
                                  RoomBookingDetailRepository roomBookingDetailRepository,
                                  RoomGuestDeclarationRepository roomGuestDeclarationRepository,
                                  RetreatPackageRepository retreatPackageRepository,
                                  RoomTypeRepository roomTypeRepository,
                                  UserRepository userRepository,
                                  SpaBookingRepository spaBookingRepository,
                                  FoodOrderRepository foodOrderRepository,
                                  SpaServiceRepository spaServiceRepository,
                                  FoodMenuRepository foodMenuRepository,
                                  EntityManager entityManager,
                                  ItineraryServiceImpl itineraryService) {
        this.roomBookingRepository = roomBookingRepository;
        this.roomRepository = roomRepository;
        this.roomBookingDetailRepository = roomBookingDetailRepository;
        this.roomGuestDeclarationRepository = roomGuestDeclarationRepository;
        this.retreatPackageRepository = retreatPackageRepository;
        this.roomTypeRepository = roomTypeRepository;
        this.userRepository = userRepository;
        this.spaBookingRepository = spaBookingRepository;
        this.foodOrderRepository = foodOrderRepository;
        this.spaServiceRepository = spaServiceRepository;
        this.foodMenuRepository = foodMenuRepository;
        this.entityManager = entityManager;
        this.itineraryService = itineraryService;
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

                if (srvId.startsWith("srv-")) {
                    // Try to find matching spa service or food menu
                    if ("srv-meals".equals(srvId)) {
                        // For demonstration, fetch first food menu item if available
                        FoodMenu fm = foodMenuRepository.findAll().stream().findFirst().orElse(null);
                        BigDecimal price = (fm != null) ? fm.getPrice() : BigDecimal.valueOf(1000000L);
                        servicesPrice = servicesPrice.add(price.multiply(BigDecimal.valueOf(qty * nightsCount)));
                    } else {
                        // Try to find a spa service that matches category or name
                        String category = srvId.substring(4).toUpperCase(); // e.g., SPA, YOGA, PHYSIO
                        SpaService ss = spaServiceRepository.findAll().stream()
                                .filter(s -> s.getCategory() != null && s.getCategory().equalsIgnoreCase(category))
                                .findFirst()
                                .orElse(null);
                        
                        BigDecimal price;
                        if (ss != null) {
                            price = ss.getPrice();
                        } else {
                            // Fallback to legacy hardcoded prices if not found in DB
                            if ("srv-spa".equals(srvId)) price = BigDecimal.valueOf(800000L);
                            else if ("srv-yoga".equals(srvId)) price = BigDecimal.valueOf(500000L);
                            else if ("srv-physio".equals(srvId)) price = BigDecimal.valueOf(1200000L);
                            else if ("srv-pickup".equals(srvId)) price = BigDecimal.valueOf(600000L);
                            else price = BigDecimal.ZERO;
                        }
                        servicesPrice = servicesPrice.add(price.multiply(BigDecimal.valueOf(qty)));
                    }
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

                if ("srv-meals".equals(srvId)) {
                    FoodMenu fm = foodMenuRepository.findAll().stream().findFirst().orElse(null);
                    BigDecimal price = (fm != null) ? fm.getPrice() : BigDecimal.valueOf(1000000L);
                    
                    FoodOrder order = FoodOrder.builder()
                            .user(u)
                            .booking(saved)
                            .orderTime(LocalDateTime.now())
                            .status("DELIVERED")
                            .totalAmount(price.multiply(BigDecimal.valueOf(qty * nightsCount)))
                            .build();
                    foodOrderRepository.save(order);
                } else if (srvId.startsWith("srv-")) {
                    String category = srvId.substring(4).toUpperCase();
                    SpaService ss = spaServiceRepository.findAll().stream()
                            .filter(s -> s.getCategory() != null && s.getCategory().equalsIgnoreCase(category))
                            .findFirst()
                            .orElse(null);
                    
                    if (ss == null && !"srv-pickup".equals(srvId)) {
                        // Fallback: use first active service if no category match
                        ss = spaServiceRepository.findByStatus("ACTIVE").stream().findFirst().orElse(null);
                    }

                    if (ss != null) {
                        SpaBooking sb = new SpaBooking();
                        sb.setUser(u);
                        sb.setBooking(saved);
                        sb.setSpaService(ss);
                        sb.setStartDatetime(saved.getCheckInDate().plusHours(3)); // Default mock time
                        sb.setEndDatetime(saved.getCheckInDate().plusHours(4));
                        sb.setStatus(SpaBookingStatus.CONFIRMED);
                        sb.setPriceAtBooking(ss.getPrice().multiply(BigDecimal.valueOf(qty)));
                        sb.setIsPackageIncluded(false);
                        spaBookingRepository.save(sb);
                    }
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
        return itineraryService.getTimeline(bookingId);
    }
 
    @Override
    public ItineraryDTO getItineraryTimelineByPhone(String phone) {
        List<Booking> bookings = roomBookingRepository.findByUserPhoneOrderByBookingIdDesc(phone);
        if (bookings.isEmpty()) {
            throw new fu.se.smms.exception.BusinessException("BKG-002", HttpStatus.NOT_FOUND, "Không tìm thấy lịch trình đặt phòng nào cho số điện thoại này");
        }
        return itineraryService.getTimeline(bookings.get(0).getBookingId());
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
